-- Role checks: not callable signed out, and only about yourself
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT (auth.uid() IS NULL OR _user_id = auth.uid()) AND EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$function$;

CREATE OR REPLACE FUNCTION public.has_role_in_family(_user_id uuid, _role app_role, _family_id uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT (auth.uid() IS NULL OR _user_id = auth.uid()) AND EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
      AND family_id = _family_id
      AND blocked = false
  )
$function$;

REVOKE EXECUTE ON FUNCTION public.has_role(uuid, app_role) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.has_role_in_family(uuid, app_role, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, app_role) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.has_role_in_family(uuid, app_role, uuid) TO authenticated, service_role;

-- user_roles: parents manage only parent/child roles in their own family, never admin
DROP POLICY IF EXISTS "Parents can update family roles" ON public.user_roles;
CREATE POLICY "Parents can update family roles" ON public.user_roles
  FOR UPDATE TO authenticated
  USING (
    public.has_role_in_family((select auth.uid()), 'parent'::public.app_role, family_id)
    AND user_id <> (select auth.uid())
    AND role <> 'admin'::public.app_role
  )
  WITH CHECK (
    public.has_role_in_family((select auth.uid()), 'parent'::public.app_role, family_id)
    AND user_id <> (select auth.uid())
    AND role IN ('parent'::public.app_role, 'child'::public.app_role)
  );

DROP POLICY IF EXISTS "Parents can delete family roles" ON public.user_roles;
CREATE POLICY "Parents can delete family roles" ON public.user_roles
  FOR DELETE TO authenticated
  USING (
    public.has_role((select auth.uid()), 'parent'::public.app_role)
    AND public.user_belongs_to_family((select auth.uid()), family_id)
    AND user_id <> (select auth.uid())
  );

REVOKE UPDATE ON public.user_roles FROM anon, authenticated;
GRANT UPDATE (role, child_id, blocked) ON public.user_roles TO authenticated;

-- Removed members cannot rejoin: rotate the invite code when a member is removed
CREATE OR REPLACE FUNCTION public.rotate_invite_code_on_member_removal()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF OLD.family_id IS NOT NULL THEN
    UPDATE public.families
      SET invite_code = encode(extensions.gen_random_bytes(8), 'hex')
      WHERE id = OLD.family_id;
  END IF;
  RETURN OLD;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.rotate_invite_code_on_member_removal() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS rotate_invite_code_on_member_removal_trigger ON public.user_roles;
CREATE TRIGGER rotate_invite_code_on_member_removal_trigger
  AFTER DELETE ON public.user_roles
  FOR EACH ROW EXECUTE FUNCTION public.rotate_invite_code_on_member_removal();

-- Blocked parents cannot rename the family
CREATE OR REPLACE FUNCTION public.create_family_with_role(_family_name text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  _user_id uuid;
  _family_id uuid;
  _existing uuid;
BEGIN
  _user_id := auth.uid();

  IF _user_id IS NULL THEN
    RAISE EXCEPTION 'User must be authenticated';
  END IF;

  IF _family_name IS NULL OR trim(_family_name) = '' THEN
    RAISE EXCEPTION 'Family name is required';
  END IF;

  SELECT ur.family_id INTO _existing
  FROM public.user_roles ur
  WHERE ur.user_id = _user_id
    AND ur.role = 'parent'
    AND ur.blocked = false
    AND ur.family_id IS NOT NULL
  ORDER BY ur.created_at
  LIMIT 1;

  IF _existing IS NOT NULL THEN
    UPDATE public.families SET name = trim(_family_name) WHERE id = _existing;
    RETURN _existing;
  END IF;

  INSERT INTO public.families (name)
  VALUES (trim(_family_name))
  RETURNING id INTO _family_id;

  INSERT INTO public.user_roles (user_id, role, family_id)
  VALUES (_user_id, 'parent', _family_id);

  RETURN _family_id;
END;
$function$;

-- Blocked accounts cannot update a child's activity time
CREATE OR REPLACE FUNCTION public.update_child_last_seen(_child_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  _user_id uuid;
  _allowed boolean;
BEGIN
  _user_id := auth.uid();
  IF _user_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  SELECT EXISTS (
    SELECT 1 FROM public.user_roles ur
    WHERE ur.user_id = _user_id
      AND ur.blocked = false
      AND (
        ur.child_id = _child_id
        OR EXISTS (
          SELECT 1 FROM public.children c
          WHERE c.id = _child_id AND public.user_belongs_to_family(_user_id, c.family_id)
        )
      )
  ) INTO _allowed;

  IF NOT _allowed THEN
    RAISE EXCEPTION 'Not allowed';
  END IF;

  UPDATE public.children SET last_seen_at = now() WHERE id = _child_id;
END;
$function$;

-- Families are created only through create_family_with_role
DROP POLICY IF EXISTS "Authenticated users can create families" ON public.families;
REVOKE INSERT ON public.families FROM anon, authenticated;

-- Children: a child account sees only its own profile; parents see the whole family
DROP POLICY IF EXISTS "Family members can view children" ON public.children;
CREATE POLICY "Parents and the child itself can view children" ON public.children
  FOR SELECT TO authenticated
  USING (
    public.has_role_in_family((select auth.uid()), 'parent'::public.app_role, family_id)
    OR id IN (
      SELECT ur.child_id FROM public.user_roles ur
      WHERE ur.user_id = (select auth.uid()) AND ur.blocked = false AND ur.child_id IS NOT NULL
    )
  );

-- Activities: only parents may delete
DROP POLICY IF EXISTS "Family members can delete activities" ON public.activities;
CREATE POLICY "Parents can delete activities" ON public.activities
  FOR DELETE TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.children c
    WHERE c.id = activities.child_id
      AND public.has_role_in_family((select auth.uid()), 'parent'::public.app_role, c.family_id)
  ));

-- Homework: only parents can send to the child's inbox; nobody can name another sender
CREATE OR REPLACE FUNCTION public.enforce_homework_sender()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  _uid uuid := auth.uid();
  _family_id uuid;
  _becomes_pending boolean;
  _sender_changed boolean;
BEGIN
  IF _uid IS NULL THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'INSERT' THEN
    _becomes_pending := NEW.planning_status = 'pending';
    _sender_changed := NEW.created_by IS NOT NULL;
  ELSE
    _becomes_pending := NEW.planning_status = 'pending' AND OLD.planning_status IS DISTINCT FROM 'pending';
    _sender_changed := NEW.created_by IS DISTINCT FROM OLD.created_by AND NEW.created_by IS NOT NULL;
  END IF;

  IF _sender_changed AND NEW.created_by <> _uid THEN
    RAISE EXCEPTION 'invalid_homework_sender';
  END IF;

  IF _becomes_pending THEN
    SELECT c.family_id INTO _family_id FROM public.children c WHERE c.id = NEW.child_id;
    IF NOT EXISTS (
      SELECT 1 FROM public.user_roles ur
      WHERE ur.user_id = _uid AND ur.role = 'parent' AND ur.family_id = _family_id AND ur.blocked = false
    ) THEN
      RAISE EXCEPTION 'only_parents_can_send_homework';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.enforce_homework_sender() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS enforce_homework_sender_trigger ON public.homework;
CREATE TRIGGER enforce_homework_sender_trigger
  BEFORE INSERT OR UPDATE ON public.homework
  FOR EACH ROW EXECUTE FUNCTION public.enforce_homework_sender();