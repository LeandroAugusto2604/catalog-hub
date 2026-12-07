import { createFileRoute, Link } from "@tanstack/react-router";
import { normalizeTiers, unitPriceFor } from "@/lib/pricing";
import { normalizeVideos } from "@/lib/videos";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Play, Plus, Minus, X, ChevronLeft, ChevronRight, ShoppingBag } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ShareButton } from "@/components/ShareButton";
import { CartSheet } from "@/components/CartSheet";
import { useCart, formatBRL } from "@/lib/cart";
import { ShippingCalculator } from "@/components/ShippingCalculator";
import { StarDisplay } from "@/components/StarRating";
import { ProductReviewsSection } from "@/components/ProductReviewsSection";
import {
  formatAverageRating,
  formatSoldCount,
  type ProductReview,
  type ProductStats,
} from "@/lib/reviews";
import { Toaster, toast } from "sonner";

export const Route = createFileRoute("/produto/$id")({
  head: () => ({
    meta: [
      { title: "Produto — TudoTop&LarTech" },
      {
        name: "description",
        content:
          "Veja fotos e vídeo do produto em detalhes e adicione ao seu carrinho em poucos cliques.",
      },
      { property: "og:title", content: "Produto — TudoTop&LarTech" },
      {
        property: "og:description",
        content: "Fotos, vídeo e detalhes do produto. Monte seu carrinho online.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProductPage,
});

interface Product {
  id: string;
  name: string;
  description: string | null;
  price: number;
  price_tiers?: unknown;
  image_url: string | null;
  image_urls: string[] | null;
  video_url: string | null;
  video_urls: string[] | null;
}

type Media = { type: "image" | "video"; url: string };

function ProductPage() {
  const { id } = Route.useParams();
  const add = useCart((s) => s.add);
  const [cartOpen, setCartOpen] = useState(false);
  const [product, setProduct] = useState<Product | null>(null);
  const [stats, setStats] = useState<ProductStats>({
    product_id: id,
    sold_count: 0,
    review_count: 0,
    average_rating: null,
  });
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState(0);
  const [qty, setQty] = useState(1);
  const [zoom, setZoom] = useState(false);
  const [lens, setLens] = useState<{ x: number; y: number } | null>(null);
  const [lightbox, setLightbox] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);

  const loadReviewsAndStats = useCallback(async (productId: string) => {
    const [statsRes, reviewsRes] = await Promise.all([
      supabase.rpc("get_product_stats", { _product_id: productId }),
      supabase
        .from("product_reviews")
        .select("id,product_id,author_name,rating,comment,verified_purchase,created_at")
        .eq("product_id", productId)
        .order("created_at", { ascending: false }),
    ]);
    const row = Array.isArray(statsRes.data) ? statsRes.data[0] : null;
    setStats(
      row
        ? {
            product_id: row.product_id,
            sold_count: Number(row.sold_count ?? 0),
            review_count: Number(row.review_count ?? 0),
            average_rating: row.average_rating !== null ? Number(row.average_rating) : null,
          }
        : { product_id: productId, sold_count: 0, review_count: 0, average_rating: null },
    );
    setReviews((reviewsRes.data as ProductReview[]) ?? []);
  }, []);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const { data } = await supabase
        .from("products")
        .select("id,name,description,price,price_tiers,image_url,image_urls,video_url,video_urls")
        .eq("id", id)
        .eq("active", true)
        .maybeSingle();
      setProduct((data as Product) ?? null);
      setActive(0);
      if (data) {
        await loadReviewsAndStats(id);
      }
      setLoading(false);
    })();
  }, [id, loadReviewsAndStats]);

  const media: Media[] = useMemo(() => {
    if (!product) return [];
    const imgs =
      product.image_urls && product.image_urls.length > 0
        ? product.image_urls
        : product.image_url
          ? [product.image_url]
          : [];
    const videos = normalizeVideos(product.video_urls, product.video_url);
    return [
      ...imgs.slice(0, 1).map((url) => ({ type: "image" as const, url })),
      ...videos.map((url) => ({ type: "video" as const, url })),
      ...imgs.slice(1).map((url) => ({ type: "image" as const, url })),
    ];

  }, [product]);

  const current = media[active];

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(false);
      if (e.key === "ArrowRight") setActive((i) => (i + 1) % Math.max(media.length, 1));
      if (e.key === "ArrowLeft")
        setActive((i) => (i - 1 + Math.max(media.length, 1)) % Math.max(media.length, 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightbox, media.length]);

  if (loading) {
    return (
      <div className="min-h-screen">
        <SiteHeader onOpenCart={() => setCartOpen(true)} />
        <div className="container mx-auto px-4 py-8 grid lg:grid-cols-[88px_1fr_320px] gap-6">
          <Skeleton className="hidden lg:block h-96 rounded-xl" />
          <Skeleton className="aspect-square rounded-2xl" />
          <Skeleton className="h-72 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen">
        <SiteHeader onOpenCart={() => setCartOpen(true)} />
        <div className="container mx-auto px-4 py-24 text-center">
          <h1 className="text-2xl font-semibold">Produto não encontrado</h1>
          <Link to="/" className="inline-block mt-6">
            <Button className="btn-glow border-0">Voltar à loja</Button>
          </Link>
        </div>
      </div>
    );
  }

  const cover = media.find((m) => m.type === "image")?.url ?? null;

  return (
    <div className="min-h-screen">
      <Toaster theme="dark" position="top-center" richColors />
      <SiteHeader onOpenCart={() => setCartOpen(true)} />
      <CartSheet open={cartOpen} onOpenChange={setCartOpen} />

      <div className="container mx-auto px-4 py-6">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar à loja
        </Link>
      </div>

      <main className="container mx-auto px-4 pb-16">
        <div className="card-elevated rounded-2xl p-4 sm:p-6 grid gap-6 lg:grid-cols-[76px_minmax(0,1fr)_320px]">
          {/* Miniaturas verticais */}
          <div className="flex lg:flex-col gap-2 order-2 lg:order-1 overflow-x-auto lg:overflow-visible">
            {media.map((m, i) => (
              <button
                key={m.url + i}
                type="button"
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                onClick={() => setActive(i)}
                aria-label={
                  m.type === "video"
                    ? `Vídeo ${media.slice(0, i).filter((x) => x.type === "video").length + 1} do produto`
                    : `Foto ${i + 1}`
                }
                className={`h-16 w-16 shrink-0 rounded-lg overflow-hidden border-2 transition ${
                  i === active
                    ? "border-primary"
                    : "border-border opacity-70 hover:opacity-100 hover:border-primary/50"
                }`}
              >
                {m.type === "video" ? (
                  <span className="w-full h-full flex items-center justify-center bg-black/70 text-white">
                    <Play className="h-4 w-4" />
                  </span>
                ) : (
                  <img src={m.url} alt="" className="w-full h-full object-cover" />
                )}
              </button>
            ))}
          </div>

          {/* Palco */}
          <div className="order-1 lg:order-2 relative">
            <div
              ref={stageRef}
              className="relative aspect-square w-full max-w-[420px] lg:max-w-[460px] mx-auto rounded-xl overflow-hidden bg-muted"
              onMouseEnter={() => current?.type === "image" && setZoom(true)}
              onMouseLeave={() => {
                setZoom(false);
                setLens(null);
              }}
              onMouseMove={(e) => {
                if (current?.type !== "image") return;
                const r = e.currentTarget.getBoundingClientRect();
                setLens({
                  x: ((e.clientX - r.left) / r.width) * 100,
                  y: ((e.clientY - r.top) / r.height) * 100,
                });
              }}
            >
              {current?.type === "video" ? (
                <video
                  src={current.url}
                  controls
                  playsInline
                  preload="metadata"
                  className="w-full h-full object-contain bg-black"
                />
              ) : current ? (
                <img
                  src={current.url}
                  alt={product.name}
                  onClick={() => setLightbox(true)}
                  className="w-full h-full object-contain cursor-zoom-in"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-muted-foreground text-sm">
                  Sem imagem
                </div>
              )}

              {current?.type === "image" && lens && (
                <div
                  className="hidden lg:block absolute w-32 h-32 -ml-16 -mt-16 rounded-full border-2 border-primary/70 pointer-events-none"
                  style={{
                    left: `${lens.x}%`,
                    top: `${lens.y}%`,
                    boxShadow: "var(--shadow-glow)",
                    background: "color-mix(in oklab, var(--primary) 12%, transparent)",
                  }}
                />
              )}
            </div>

            {/* Pré-visualização ampliada ao passar o mouse */}
            {zoom && current?.type === "image" && lens && (
              <div
                className="hidden lg:block absolute left-[calc(100%+1rem)] top-0 w-[420px] h-[420px] rounded-xl border border-border overflow-hidden z-30 bg-background"
                style={{ boxShadow: "var(--shadow-elevated)" }}
              >
                <div
                  className="w-full h-full"
                  style={{
                    backgroundImage: `url(${current.url})`,
                    backgroundRepeat: "no-repeat",
                    backgroundSize: "250%",
                    backgroundPosition: `${lens.x}% ${lens.y}%`,
                  }}
                />
              </div>
            )}
            <p className="mt-3 text-xs text-muted-foreground hidden lg:block">
              Passe o mouse para ampliar · clique para ver em tela cheia
            </p>
          </div>

          {/* Informações */}
          <aside className="order-3 lg:sticky lg:top-24 self-start w-full">
            <h1 className="text-2xl font-semibold leading-tight">{product.name}</h1>
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-muted-foreground">
              <a
                href="#avaliacoes"
                className="inline-flex items-center gap-1.5 hover:text-foreground transition"
              >
                <StarDisplay rating={stats.average_rating ?? 0} size="sm" />
                {stats.review_count > 0 ? (
                  <span>
                    <strong className="text-foreground">{formatAverageRating(stats.average_rating)}</strong>{" "}
                    ({stats.review_count} {stats.review_count === 1 ? "avaliação" : "avaliações"})
                  </span>
                ) : (
                  <span>Avaliar produto</span>
                )}
              </a>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 text-foreground/90 font-medium">
                <ShoppingBag className="h-3.5 w-3.5 text-primary" />
                {formatSoldCount(stats.sold_count)}
              </span>
            </div>
            {(() => {
              const tiers = normalizeTiers(product.price_tiers);
              const unit = unitPriceFor(Number(product.price), tiers, qty);
              const base = Number(product.price);
              return (
                <>
                  <p className="mt-4 text-3xl font-bold text-primary">
                    {formatBRL(unit)}
                    {unit < base && (
                      <span className="ml-2 text-base font-normal text-muted-foreground line-through">
                        {formatBRL(base)}
                      </span>
                    )}
                  </p>
                  {tiers.length > 0 && (
                    <div className="mt-3 rounded-lg border border-primary/30 bg-primary/5 p-3 text-sm space-y-1">
                      <p className="font-semibold text-primary">
                        Leve mais, pague menos! Há desconto levando mais de 1 unidade ou acima de 5.
                      </p>
                      {tiers.map((t) => (
                        <p key={t.min_qty} className="text-muted-foreground">
                          A partir de {t.min_qty} un.:{" "}
                          <span className="font-semibold text-foreground">{formatBRL(t.price)}</span> cada
                        </p>
                      ))}
                    </div>
                  )}
                  <div className="mt-4 flex items-center gap-3">
                    <span className="text-sm text-muted-foreground">Quantidade</span>
                    <div className="flex items-center rounded-lg border border-border">
                      <button
                        type="button"
                        aria-label="Diminuir"
                        className="h-10 w-10 flex items-center justify-center hover:text-primary"
                        onClick={() => setQty((q) => Math.max(1, q - 1))}
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <input
                        type="number"
                        min={1}
                        value={qty}
                        onChange={(e) => setQty(Math.max(1, Math.floor(Number(e.target.value) || 1)))}
                        className="h-10 w-14 bg-transparent text-center outline-none"
                      />
                      <button
                        type="button"
                        aria-label="Aumentar"
                        className="h-10 w-10 flex items-center justify-center hover:text-primary"
                        onClick={() => setQty((q) => q + 1)}
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  {qty > 1 && (
                    <p className="mt-2 text-sm text-muted-foreground">
                      Total: <span className="font-semibold text-foreground">{formatBRL(unit * qty)}</span>
                    </p>
                  )}
                </>
              );
            })()}
            <Button
              className="btn-glow border-0 w-full mt-5 h-11"
              onClick={() => {
                add(
                  {
                    id: product.id,
                    name: product.name,
                    price: Number(product.price),
                    image_url: cover,
                    price_tiers: normalizeTiers(product.price_tiers),
                  },
                  qty,
                );
                toast.success(`${qty} un. adicionada(s) ao carrinho`);
              }}
            >
              <Plus className="h-4 w-4 mr-2" />
              Adicionar ao carrinho
            </Button>
            <Button
              variant="outline"
              className="w-full mt-2 h-11"
              onClick={() => setCartOpen(true)}
            >
              Ver meu carrinho
            </Button>

            <ShareButton
              className="mt-2"
              title={product.name}
              text={`Olha o ${product.name} na TudoTop&LarTech:`}
            />

            <div className="mt-5 pt-5 border-t border-border">
              <ShippingCalculator items={[{ product_id: product.id, quantity: 1 }]} />
            </div>

            {product.description && (
              <div className="mt-6 pt-6 border-t border-border">
                <h2 className="text-sm font-semibold mb-2">Descrição</h2>
                <p className="text-sm text-muted-foreground whitespace-pre-line">
                  {product.description}
                </p>
              </div>
            )}
          </aside>
        </div>

        <ProductReviewsSection
          productId={product.id}
          reviews={reviews}
          stats={stats}
          onChanged={() => loadReviewsAndStats(product.id)}
        />
      </main>

      {/* Tela cheia */}
      {lightbox && current && (
        <div
          className="fixed inset-0 z-50 bg-background/95 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLightbox(false)}
        >
          <button
            type="button"
            aria-label="Fechar"
            className="absolute top-4 right-4 h-10 w-10 rounded-full border border-border flex items-center justify-center hover:border-primary"
            onClick={() => setLightbox(false)}
          >
            <X className="h-5 w-5" />
          </button>
          {media.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Anterior"
                className="absolute left-4 h-11 w-11 rounded-full border border-border flex items-center justify-center hover:border-primary bg-background/60"
                onClick={(e) => {
                  e.stopPropagation();
                  setActive((i) => (i - 1 + media.length) % media.length);
                }}
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                aria-label="Próxima"
                className="absolute right-4 h-11 w-11 rounded-full border border-border flex items-center justify-center hover:border-primary bg-background/60"
                onClick={(e) => {
                  e.stopPropagation();
                  setActive((i) => (i + 1) % media.length);
                }}
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}
          <div className="max-w-3xl max-h-[72vh]" onClick={(e) => e.stopPropagation()}>
            {current.type === "video" ? (
              <video src={current.url} controls playsInline className="max-h-[72vh] rounded-xl" />
            ) : (
              <img
                src={current.url}
                alt={product.name}
                className="max-h-[72vh] w-auto rounded-xl object-contain"
              />
            )}
          </div>
        </div>
      )}

      <SiteFooter />
    </div>
  );
}
