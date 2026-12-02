-- Saved looks and saved sizes for signed-in users. Each user sees and changes only their own rows (RLS on
-- auth.uid()). A saved look is a snapshot of catalog products the Results page already showed, so it never adds
-- a product the catalog didn't return. Size caps keep one account from filling the database.

CREATE TABLE IF NOT EXISTS public.saved_looks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 120),
  aesthetic text CHECK (aesthetic IS NULL OR char_length(aesthetic) <= 80),
  tier text NOT NULL CHECK (tier IN ('budget', 'midRange', 'luxury', 'vintage', 'mix')),
  board text CHECK (board IS NULL OR char_length(board) BETWEEN 1 AND 60),
  pieces jsonb NOT NULL CHECK (jsonb_typeof(pieces) = 'array' AND jsonb_array_length(pieces) BETWEEN 1 AND 12 AND pg_column_size(pieces) < 32768),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS saved_looks_user_created ON public.saved_looks (user_id, created_at DESC);
ALTER TABLE public.saved_looks ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.saved_looks FROM anon;
GRANT SELECT, INSERT, DELETE ON public.saved_looks TO authenticated;
GRANT ALL ON public.saved_looks TO service_role;

DROP POLICY IF EXISTS "Read own saved looks" ON public.saved_looks;
CREATE POLICY "Read own saved looks" ON public.saved_looks FOR SELECT TO authenticated USING (user_id = auth.uid());
DROP POLICY IF EXISTS "Save own looks" ON public.saved_looks;
CREATE POLICY "Save own looks" ON public.saved_looks FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
DROP POLICY IF EXISTS "Delete own saved looks" ON public.saved_looks;
CREATE POLICY "Delete own saved looks" ON public.saved_looks FOR DELETE TO authenticated USING (user_id = auth.uid());

-- At most 200 saved looks per account.
CREATE OR REPLACE FUNCTION public.cap_saved_looks()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF (SELECT count(*) FROM public.saved_looks WHERE user_id = NEW.user_id) >= 200 THEN
    RAISE EXCEPTION 'saved look limit reached' USING ERRCODE = 'check_violation';
  END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.cap_saved_looks() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS cap_saved_looks ON public.saved_looks;
CREATE TRIGGER cap_saved_looks BEFORE INSERT ON public.saved_looks FOR EACH ROW EXECUTE FUNCTION public.cap_saved_looks();

CREATE TABLE IF NOT EXISTS public.user_sizes (
  user_id uuid PRIMARY KEY DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  sizes jsonb NOT NULL CHECK (jsonb_typeof(sizes) = 'object' AND pg_column_size(sizes) < 4096),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.user_sizes ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.user_sizes FROM anon;
GRANT SELECT, INSERT, UPDATE ON public.user_sizes TO authenticated;
GRANT ALL ON public.user_sizes TO service_role;

DROP POLICY IF EXISTS "Read own sizes" ON public.user_sizes;
CREATE POLICY "Read own sizes" ON public.user_sizes FOR SELECT TO authenticated USING (user_id = auth.uid());
DROP POLICY IF EXISTS "Add own sizes" ON public.user_sizes;
CREATE POLICY "Add own sizes" ON public.user_sizes FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
DROP POLICY IF EXISTS "Change own sizes" ON public.user_sizes;
CREATE POLICY "Change own sizes" ON public.user_sizes FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
