CREATE TABLE public.product_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  author_name text NOT NULL,
  rating smallint NOT NULL CHECK (rating >= 0 AND rating <= 5),
  comment text NOT NULL,
  order_id uuid REFERENCES public.orders(id) ON DELETE SET NULL,
  verified_purchase boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX product_reviews_product_id_created_at_idx
  ON public.product_reviews (product_id, created_at DESC);

CREATE UNIQUE INDEX product_reviews_order_product_uniq
  ON public.product_reviews (order_id, product_id)
  WHERE order_id IS NOT NULL;

GRANT SELECT (id, product_id, author_name, rating, comment, verified_purchase, created_at)
  ON public.product_reviews TO anon, authenticated;
GRANT DELETE ON public.product_reviews TO authenticated;
GRANT ALL ON public.product_reviews TO service_role;

ALTER TABLE public.product_reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "anyone reads product_reviews"
  ON public.product_reviews
  FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "admins delete product_reviews"
  ON public.product_reviews
  FOR DELETE
  TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin')));

CREATE OR REPLACE FUNCTION public.get_product_stats(_product_id uuid DEFAULT NULL)
RETURNS TABLE(
  product_id uuid,
  sold_count bigint,
  review_count bigint,
  average_rating numeric
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    p.id AS product_id,
    COALESCE(s.sold_count, 0)::bigint AS sold_count,
    COALESCE(r.review_count, 0)::bigint AS review_count,
    r.average_rating
  FROM public.products p
  LEFT JOIN (
    SELECT oi.product_id, SUM(oi.quantity)::bigint AS sold_count
    FROM public.order_items oi
    JOIN public.orders o ON o.id = oi.order_id
    WHERE o.status = 'pago'
      AND oi.product_id IS NOT NULL
      AND (_product_id IS NULL OR oi.product_id = _product_id)
    GROUP BY oi.product_id
  ) s ON s.product_id = p.id
  LEFT JOIN (
    SELECT pr.product_id, COUNT(*)::bigint AS review_count, ROUND(AVG(pr.rating)::numeric, 1) AS average_rating
    FROM public.product_reviews pr
    WHERE (_product_id IS NULL OR pr.product_id = _product_id)
    GROUP BY pr.product_id
  ) r ON r.product_id = p.id
  WHERE p.active = true
    AND (_product_id IS NULL OR p.id = _product_id);
$$;

REVOKE ALL ON FUNCTION public.get_product_stats(uuid) FROM public;
GRANT EXECUTE ON FUNCTION public.get_product_stats(uuid) TO anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION public.submit_product_review(
  _product_id uuid,
  _author_name text,
  _rating smallint,
  _comment text,
  _order_number integer DEFAULT NULL
)
RETURNS TABLE(
  id uuid,
  product_id uuid,
  author_name text,
  rating smallint,
  comment text,
  verified_purchase boolean,
  created_at timestamptz
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_name text := btrim(coalesce(_author_name, ''));
  v_comment text := btrim(coalesce(_comment, ''));
  v_order_id uuid := NULL;
  v_verified boolean := false;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.products p WHERE p.id = _product_id AND p.active = true) THEN
    RAISE EXCEPTION 'Produto não encontrado.';
  END IF;

  IF char_length(v_name) < 2 OR char_length(v_name) > 120 THEN
    RAISE EXCEPTION 'Informe seu nome (entre 2 e 120 caracteres).';
  END IF;

  IF _rating IS NULL OR _rating < 0 OR _rating > 5 THEN
    RAISE EXCEPTION 'Escolha uma nota de 0 a 5 estrelas.';
  END IF;

  IF char_length(v_comment) < 2 OR char_length(v_comment) > 1000 THEN
    RAISE EXCEPTION 'Escreva um comentário (entre 2 e 1000 caracteres).';
  END IF;

  IF _order_number IS NOT NULL THEN
    SELECT o.id
      INTO v_order_id
    FROM public.orders o
    JOIN public.order_items oi ON oi.order_id = o.id
    WHERE o.order_number = _order_number
      AND o.status = 'pago'
      AND oi.product_id = _product_id
    LIMIT 1;

    IF v_order_id IS NULL THEN
      RAISE EXCEPTION 'Não encontramos um pedido pago desse produto com esse número.';
    END IF;

    IF EXISTS (
      SELECT 1 FROM public.product_reviews pr
      WHERE pr.order_id = v_order_id AND pr.product_id = _product_id
    ) THEN
      RAISE EXCEPTION 'Esse pedido já enviou uma avaliação para este produto.';
    END IF;

    v_verified := true;
  END IF;

  RETURN QUERY
  INSERT INTO public.product_reviews (product_id, author_name, rating, comment, order_id, verified_purchase)
  VALUES (_product_id, v_name, _rating, v_comment, v_order_id, v_verified)
  RETURNING
    product_reviews.id,
    product_reviews.product_id,
    product_reviews.author_name,
    product_reviews.rating,
    product_reviews.comment,
    product_reviews.verified_purchase,
    product_reviews.created_at;
END;
$$;

REVOKE ALL ON FUNCTION public.submit_product_review(uuid, text, smallint, text, integer) FROM public;
GRANT EXECUTE ON FUNCTION public.submit_product_review(uuid, text, smallint, text, integer) TO anon, authenticated, service_role;