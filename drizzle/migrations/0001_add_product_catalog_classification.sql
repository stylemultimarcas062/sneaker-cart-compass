ALTER TABLE public.products
  ADD COLUMN category text NOT NULL DEFAULT 'tenis',
  ADD COLUMN category_group text NOT NULL DEFAULT 'casuais',
  ADD COLUMN model text NOT NULL DEFAULT '';

UPDATE public.products
SET model = CASE
  WHEN lower(name) LIKE '%court vision%' THEN 'court-vision'
  WHEN lower(name) LIKE '%air force%' THEN 'air-force'
  WHEN lower(name) LIKE '%dunk%' THEN 'dunk'
  WHEN lower(name) LIKE '%tommy%' THEN 'tommy'
  WHEN lower(name) LIKE '%mcqueen%' THEN 'mcqueen'
  WHEN lower(name) LIKE '%adidas%' THEN 'adidas'
  WHEN lower(name) LIKE '%puma%' THEN 'puma'
  WHEN lower(name) LIKE '%air jordan%' THEN 'air-jordan'
  WHEN lower(name) LIKE '%gucci%' THEN 'gucci'
  WHEN lower(name) LIKE '%air max tn%' THEN 'air-max-tn'
  WHEN lower(name) LIKE '%12 mola%' THEN '12-molas'
  WHEN lower(name) LIKE '%air max dn%' THEN 'air-max-dn'
  WHEN lower(name) LIKE '%air max 95%' THEN 'air-max-95'
  WHEN lower(name) LIKE '%nocta%' THEN 'nocta'
  WHEN lower(name) LIKE '%air max 90%' THEN 'air-max-90'
  WHEN lower(name) LIKE '%asics%' THEN 'asics'
  ELSE model
END
WHERE category = 'tenis';

CREATE TABLE public.newsletter_subscribers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.newsletter_subscribers TO authenticated;
GRANT ALL ON public.newsletter_subscribers TO service_role;
ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "admin reads newsletter subscribers"
ON public.newsletter_subscribers FOR SELECT TO authenticated
USING (public.has_role(auth.uid(), 'admin'::public.app_role));