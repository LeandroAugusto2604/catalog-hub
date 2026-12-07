DROP POLICY "anyone reads product_reviews" ON public.product_reviews;
CREATE POLICY "public reads active product reviews"
ON public.product_reviews FOR SELECT TO anon
USING (product_id IN (SELECT p.id FROM public.products p WHERE p.active = true));
CREATE POLICY "customers read active reviews and admins read all"
ON public.product_reviews FOR SELECT TO authenticated
USING (product_id IN (SELECT p.id FROM public.products p WHERE p.active = true)
  OR (SELECT public.has_role((SELECT auth.uid()), 'admin')));

DROP POLICY "Public read product images" ON storage.objects;
CREATE POLICY "Admins list product images"
ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'product-images'
  AND (SELECT public.has_role((SELECT auth.uid()), 'admin')));
