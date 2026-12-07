REVOKE SELECT ON public.product_reviews FROM PUBLIC, anon, authenticated;
REVOKE SELECT (order_id) ON public.product_reviews FROM PUBLIC, anon, authenticated;
GRANT SELECT (id, product_id, author_name, rating, comment, verified_purchase, created_at)
ON public.product_reviews TO anon, authenticated;
