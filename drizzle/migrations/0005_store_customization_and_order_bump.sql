ALTER TABLE public.settings
  ADD COLUMN IF NOT EXISTS theme_primary text NOT NULL DEFAULT '#f26b1d',
  ADD COLUMN IF NOT EXISTS theme_accent text NOT NULL DEFAULT '#f5c518',
  ADD COLUMN IF NOT EXISTS bump_enabled boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS bump_product_id uuid,
  ADD COLUMN IF NOT EXISTS bump_title text NOT NULL DEFAULT 'Leve junto e aproveite!',
  ADD COLUMN IF NOT EXISTS bump_text text NOT NULL DEFAULT 'Adicione este produto ao seu pedido com um clique.';
ALTER TABLE public.settings ADD CONSTRAINT settings_theme_colors_hex CHECK (theme_primary ~ '^#[0-9a-fA-F]{6}$' AND theme_accent ~ '^#[0-9a-fA-F]{6}$');
CREATE POLICY "admins manage product photos" ON storage.objects FOR ALL TO authenticated
  USING (bucket_id = 'product-photos' AND public.has_role(auth.uid(), 'admin'))
  WITH CHECK (bucket_id = 'product-photos' AND public.has_role(auth.uid(), 'admin'));