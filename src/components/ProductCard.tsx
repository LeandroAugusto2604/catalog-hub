import { useState } from "react";
import { normalizeTiers } from "@/lib/pricing";
import { normalizeVideos } from "@/lib/videos";
import { Link } from "@tanstack/react-router";
import { Plus, Play, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart, formatBRL } from "@/lib/cart";
import { ShareButton } from "@/components/ShareButton";
import { formatAverageRating, formatSoldCount, type ProductStats } from "@/lib/reviews";
import { toast } from "sonner";

export interface ProductCardData {
  id: string;
  name: string;
  description: string | null;
  price: number;
  price_tiers?: unknown;
  image_url: string | null;
  image_urls?: string[] | null;
  video_url?: string | null;
  video_urls?: string[] | null;
}

export function ProductCard({
  product,
  stats,
}: {
  product: ProductCardData;
  stats?: ProductStats | undefined;
}) {
  const add = useCart((s) => s.add);

  const images =
    product.image_urls && product.image_urls.length > 0
      ? product.image_urls
      : product.image_url
        ? [product.image_url]
        : [];

  const videos = normalizeVideos(product.video_urls, product.video_url);

  const media: { type: "image" | "video"; url: string }[] = [
    ...images.slice(0, 1).map((url) => ({ type: "image" as const, url })),
    ...videos.map((url) => ({ type: "video" as const, url })),
    ...images.slice(1).map((url) => ({ type: "image" as const, url })),
  ];


  const [active, setActive] = useState(0);
  const current = media[active];
  const cover = images[0];

  return (
    <div className="card-elevated rounded-2xl overflow-hidden flex flex-col group relative">
        <div className="absolute right-2 top-2 z-10">
          <ShareButton
            compact
            path={`/produto/${product.id}`}
            title={product.name}
            text={`Olha o ${product.name} na TudoTop&LarTech:`}
          />
        </div>
        <Link
          to="/produto/$id"
          params={{ id: product.id }}
          className="block aspect-square bg-muted relative overflow-hidden cursor-pointer"
          aria-label={`Ver ${product.name}`}
        >
          {current?.type === "video" ? (
            <span
              className="block w-full h-full"
              onClick={(e) => e.stopPropagation()}
            >
              <video
                src={current.url}
                controls
                playsInline
                preload="metadata"
                className="w-full h-full object-cover bg-black"
              />
            </span>
          ) : current ? (
            <img
              src={current.url}
              alt={product.name}
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-muted-foreground text-sm">
              Sem imagem
            </div>
          )}
          {media.length > 1 && current?.type !== "video" && (
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1.5">
              {media.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    e.preventDefault();
                    setActive(i);
                  }}
                  aria-label={`Foto ${i + 1}`}
                  className={`h-1.5 rounded-full transition-all ${
                    i === active ? "w-5 bg-white" : "w-1.5 bg-white/60 hover:bg-white/80"
                  }`}
                />
              ))}
            </div>
          )}
        </Link>
      {media.length > 1 && (
        <div className="px-3 pt-3 flex gap-1.5 overflow-x-auto">
          {media.map((m, i) => (
            <button
              key={m.url + i}
              type="button"
              onClick={() => setActive(i)}
              className={`h-12 w-12 rounded-md overflow-hidden flex-shrink-0 border-2 transition ${
                i === active ? "border-primary" : "border-transparent opacity-70 hover:opacity-100"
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
      )}
      <div className="p-4 flex flex-col gap-2 flex-1">
        <h3 className="font-medium leading-tight line-clamp-2">
          <Link
            to="/produto/$id"
            params={{ id: product.id }}
            className="hover:text-primary transition-colors"
          >
            {product.name}
          </Link>
        </h3>
        {stats && (stats.review_count > 0 || stats.sold_count > 0) && (
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted-foreground">
            {stats.review_count > 0 && (
              <span className="inline-flex items-center gap-1 text-foreground/90">
                <Star className="h-3.5 w-3.5 text-primary fill-primary" />
                {formatAverageRating(stats.average_rating)} ({stats.review_count})
              </span>
            )}
            {stats.review_count > 0 && stats.sold_count > 0 && <span aria-hidden="true">·</span>}
            {stats.sold_count > 0 && <span>{formatSoldCount(stats.sold_count)}</span>}
          </div>
        )}
        {product.description && (
          <p className="text-sm text-muted-foreground line-clamp-2">{product.description}</p>
        )}
        <div className="mt-auto pt-3 flex items-center justify-between gap-2">
          <span className="flex flex-col">
            <span className="text-lg font-semibold text-primary">
              {formatBRL(Number(product.price))}
            </span>
            {normalizeTiers(product.price_tiers).length > 0 && (
              <span className="text-[11px] text-muted-foreground">
                Desconto levando mais de 1 ou acima de 5 un.
              </span>
            )}
          </span>
          <Button
            size="sm"
            className="btn-glow border-0"
            onClick={() => {
              add({
                id: product.id,
                name: product.name,
                price: Number(product.price),
                image_url: cover ?? null,
                price_tiers: normalizeTiers(product.price_tiers),
              });
              toast.success("Adicionado ao carrinho");
            }}
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
