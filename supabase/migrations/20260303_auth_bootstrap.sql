-- Bootstrap workspace for existing and new users

CREATE OR REPLACE FUNCTION public.bootstrap_current_user()
RETURNS UUID AS $$
DECLARE
  current_user_id UUID := auth.uid();
  current_email TEXT;
  current_name TEXT;
  existing_org_id UUID;
  generated_slug TEXT;
BEGIN
  IF current_user_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  SELECT org_id INTO existing_org_id
  FROM public.team_members
  WHERE user_id = current_user_id
  LIMIT 1;

  IF existing_org_id IS NOT NULL THEN
    RETURN existing_org_id;
  END IF;

  SELECT email, COALESCE(raw_user_meta_data->>'name', split_part(email, '@', 1))
  INTO current_email, current_name
  FROM auth.users
  WHERE id = current_user_id;

  IF current_email IS NULL THEN
    RAISE EXCEPTION 'Auth user not found';
  END IF;

  generated_slug := regexp_replace(lower(current_name), '[^a-z0-9]+', '-', 'g');
  generated_slug := trim(both '-' from generated_slug) || '-' || right(replace(current_user_id::text, '-', ''), 8);

  INSERT INTO public.organizations (name, slug, plan, trial_ends_at)
  VALUES (
    'Workspace ' || current_name,
    generated_slug,
    'free',
    NOW() + INTERVAL '14 days'
  )
  RETURNING id INTO existing_org_id;

  INSERT INTO public.team_members (org_id, user_id, email, name, role, accepted_at)
  VALUES (existing_org_id, current_user_id, current_email, current_name, 'owner', NOW());

  INSERT INTO public.onboarding_state (org_id, completed, current_step)
  VALUES (existing_org_id, FALSE, 0)
  ON CONFLICT (org_id) DO NOTHING;

  RETURN existing_org_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, auth;

GRANT EXECUTE ON FUNCTION public.bootstrap_current_user() TO authenticated;

CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS TRIGGER AS $$
BEGIN
  PERFORM set_config('request.jwt.claim.sub', NEW.id::text, true);
  PERFORM public.bootstrap_current_user();
  RETURN NEW;
EXCEPTION
  WHEN OTHERS THEN
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, auth;

DROP TRIGGER IF EXISTS trg_on_auth_user_created ON auth.users;
CREATE TRIGGER trg_on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_auth_user();

CREATE OR REPLACE FUNCTION public.is_superadmin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM auth.users
    WHERE id = auth.uid() AND email = 'gabriel.baltar21@hotmail.com'
  );
$$ LANGUAGE sql SECURITY DEFINER;
