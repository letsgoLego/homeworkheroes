CREATE OR REPLACE FUNCTION public.enforce_free_homework_limit()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  _family_id uuid;
  _premium boolean;
BEGIN
  -- Server-side jobs (no signed-in user) are not limited
  IF auth.uid() IS NULL THEN
    RETURN NEW;
  END IF;

  -- An update only counts when it makes the homework active for this child:
  -- reopening a finished one, or moving an active one to another child.
  IF TG_OP = 'UPDATE' THEN
    IF NEW.completed THEN
      RETURN NEW;
    END IF;
    IF OLD.completed = false AND NEW.child_id = OLD.child_id THEN
      RETURN NEW;
    END IF;
  END IF;

  -- Lock the child row so two simultaneous writes cannot both pass the count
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

  IF (SELECT count(*) FROM public.homework h
      WHERE h.child_id = NEW.child_id AND h.completed = false AND h.id <> NEW.id) >= 3 THEN
    RAISE EXCEPTION 'free_homework_limit' USING HINT = 'Max 3 active homework per child on the free plan';
  END IF;

  RETURN NEW;
END;
$function$;

DROP TRIGGER IF EXISTS enforce_free_homework_limit_update_trigger ON public.homework;
CREATE TRIGGER enforce_free_homework_limit_update_trigger
  BEFORE UPDATE OF completed, child_id ON public.homework
  FOR EACH ROW EXECUTE FUNCTION public.enforce_free_homework_limit();