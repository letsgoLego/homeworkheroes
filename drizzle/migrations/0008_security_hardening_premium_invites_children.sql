-- 1. Families: clients may only write the name; paid-status columns and invite_code are server-only
REVOKE INSERT, UPDATE ON public.families FROM anon, authenticated;
GRANT INSERT (name), UPDATE (name) ON public.families TO authenticated;

-- 2. Children: only parents of the family may add child profiles
DROP POLICY IF EXISTS "Family members can create children" ON public.children;
CREATE POLICY "Parents can create children" ON public.children
  FOR INSERT TO authenticated
  WITH CHECK (public.has_role_in_family((select auth.uid()), 'parent'::public.app_role, family_id));

-- 3. Homework: enforce the free plan limit (3 active per child) in the database
CREATE OR REPLACE FUNCTION public.enforce_free_homework_limit()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  _family_id uuid;
  _premium boolean;
BEGIN
  -- Server-side jobs (no signed-in user) are not limited
  IF auth.uid() IS NULL THEN
    RETURN NEW;
  END IF;

  -- Lock the child row so two simultaneous inserts cannot both pass the count
  SELECT c.family_id INTO _family_id FROM public.children c WHERE c.id = NEW.child_id FOR UPDATE;
  IF _family_id IS NULL THEN
    RETURN NEW;
  END IF;

  SELECT (
    f.subscription_override = 'gifted'
    OR (f.subscription_override = 'trial' AND f.trial_ends_at > now())
    OR f.subscription_status = 'active'
    OR (f.subscription_status = 'canceled' AND f.subscription_end > now())
  ) INTO _premium
  FROM public.families f WHERE f.id = _family_id;

  IF coalesce(_premium, false) THEN
    RETURN NEW;
  END IF;

  IF (SELECT count(*) FROM public.homework h WHERE h.child_id = NEW.child_id AND h.completed = false) >= 3 THEN
    RAISE EXCEPTION 'free_homework_limit' USING HINT = 'Max 3 active homework per child on the free plan';
  END IF;

  RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.enforce_free_homework_limit() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS enforce_free_homework_limit_trigger ON public.homework;
CREATE TRIGGER enforce_free_homework_limit_trigger
  BEFORE INSERT ON public.homework
  FOR EACH ROW EXECUTE FUNCTION public.enforce_free_homework_limit();

-- 4. Invite codes: 64 bits of randomness instead of 32, and rotate the existing short codes
ALTER TABLE public.families ALTER COLUMN invite_code SET DEFAULT encode(extensions.gen_random_bytes(8), 'hex');
UPDATE public.families SET invite_code = encode(extensions.gen_random_bytes(8), 'hex')
  WHERE invite_code IS NULL OR length(invite_code) < 16;

CREATE OR REPLACE FUNCTION public.lookup_family_by_invite_code(code text)
 RETURNS TABLE(id uuid, name text)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF code IS NULL OR code !~ '^[a-f0-9]{16}$' THEN
    RETURN;
  END IF;

  RETURN QUERY
  SELECT f.id, f.name
  FROM public.families f
  WHERE f.invite_code = code
  LIMIT 1;
END;
$function$;

CREATE OR REPLACE FUNCTION public.join_family_with_invite_code(_code text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  _user_id uuid;
  _family_id uuid;
  _existing_role_id uuid;
BEGIN
  _user_id := auth.uid();
  IF _user_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  IF _code IS NULL OR _code !~ '^[a-f0-9]{16}$' THEN
    RAISE EXCEPTION 'Invalid invite code';
  END IF;

  SELECT id INTO _family_id
  FROM public.families
  WHERE invite_code = _code
  LIMIT 1;

  IF _family_id IS NULL THEN
    RAISE EXCEPTION 'Family not found';
  END IF;

  SELECT id INTO _existing_role_id
  FROM public.user_roles
  WHERE user_id = _user_id AND family_id = _family_id
  LIMIT 1;

  IF _existing_role_id IS NOT NULL THEN
    RETURN _family_id;
  END IF;

  IF (SELECT count(*) FROM public.user_roles WHERE family_id = _family_id) >= 6 THEN
    RAISE EXCEPTION 'Family member limit reached';
  END IF;

  INSERT INTO public.user_roles (user_id, role, family_id)
  VALUES (_user_id, 'parent'::app_role, _family_id);

  RETURN _family_id;
END;
$function$;

-- 5. Stripe customer is tied to the account id, never looked up by email
CREATE TABLE public.stripe_customers (
  user_id uuid PRIMARY KEY,
  stripe_customer_id text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.stripe_customers TO service_role;
ALTER TABLE public.stripe_customers ENABLE ROW LEVEL SECURITY;