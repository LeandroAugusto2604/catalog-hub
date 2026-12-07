import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Search, Sparkles } from "lucide-react";
import logoUrl from "@/assets/logo-tudotop.png";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ShareButton } from "@/components/ShareButton";
import { CartSheet } from "@/components/CartSheet";
import { ProductCard, type ProductCardData } from "@/components/ProductCard";
import type { ProductStats } from "@/lib/reviews";
import { Skeleton } from "@/components/ui/skeleton";
import { Toaster } from "sonner";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "TudoTop&LarTech — Monte seu carrinho" },
      {
        name: "description",
        content:
          "Loja TudoTop&LarTech com carrinho, compra online pelo Pix ou cartão, WhatsApp e e-mail. Selecione, finalize e receba.",
      },
      { property: "og:title", content: "TudoTop&LarTech" },
      { property: "og:description", content: "Vitrine de produtos com carrinho online." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

interface Category {
  id: string;
  name: string;
  slug: string;
}
interface Product extends ProductCardData {
  category_id: string | null;
  sort_order: number;
}

function Index() {
  const [cartOpen, setCartOpen] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [statsByProduct, setStatsByProduct] = useState<Record<string, ProductStats>>({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [activeCat, setActiveCat] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const [cats, prods, statsRes] = await Promise.all([
        supabase.from("categories").select("*").order("name"),
        supabase
          .from("products")
          .select("id,name,description,price,price_tiers,image_url,image_urls,video_url,video_urls,category_id,sort_order")
          .eq("active", true)
          .order("sort_order", { ascending: true })
          .order("created_at", { ascending: false }),
        supabase.rpc("get_product_stats"),
      ]);
      setCategories(cats.data ?? []);
      setProducts((prods.data as Product[]) ?? []);
      const map: Record<string, ProductStats> = {};
      for (const row of statsRes.data ?? []) {
        map[row.product_id] = {
          product_id: row.product_id,
          sold_count: Number(row.sold_count ?? 0),
          review_count: Number(row.review_count ?? 0),
          average_rating: row.average_rating !== null ? Number(row.average_rating) : null,
        };
      }
      setStatsByProduct(map);
      setLoading(false);
    })();
  }, []);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return products.filter((p) => {
      if (activeCat && p.category_id !== activeCat) return false;
      if (q && !p.name.toLowerCase().includes(q) && !(p.description ?? "").toLowerCase().includes(q))
        return false;
      return true;
    });
  }, [products, search, activeCat]);

  return (
    <div className="min-h-screen">
      <Toaster theme="dark" position="top-center" richColors />
      <SiteHeader onOpenCart={() => setCartOpen(true)} />
      <CartSheet open={cartOpen} onOpenChange={setCartOpen} />

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ background: "var(--gradient-radial-glow)" }}
        />
        <div className="container mx-auto px-4 py-16 sm:py-24 relative">
          <div className="max-w-2xl">
            <img
              src={logoUrl}
              alt="TudoTop&LarTech"
              className="h-14 sm:h-20 w-auto mb-6 drop-shadow-[0_0_28px_rgba(248,93,0,0.3)]"
            />
            <div className="inline-flex items-center gap-2 text-xs text-primary mb-4 px-3 py-1 rounded-full border border-primary/30 bg-primary/5">
              <Sparkles className="h-3 w-3" />
              TudoTop&LarTech · Carrinho em segundos
            </div>
            <h1 className="text-4xl sm:text-6xl font-bold tracking-tight leading-[1.05]">
              Encontre, selecione e<br />
              <span className="bg-clip-text text-transparent bg-[image:var(--gradient-primary)]">
                finalize sua compra.
              </span>
            </h1>
            <p className="mt-5 text-muted-foreground text-base sm:text-lg max-w-lg">
              Navegue pela loja, monte seu pedido e envie em poucos cliques.
              Respondemos no seu WhatsApp e e-mail.
            </p>
            <ShareButton
              className="mt-6 w-56"
              title="TudoTop&LarTech"
              text="Olha a loja TudoTop&LarTech:"
            />
          </div>

          {/* Busca */}
          <div className="mt-8 max-w-xl relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar produtos..."
              className="pl-10 h-12 bg-card border-border"
            />
          </div>
        </div>
      </section>

      {/* Categorias */}
      <section className="container mx-auto px-4 py-6">
        <div className="flex gap-2 overflow-x-auto pb-2 -mx-1 px-1">
          <Button
            size="sm"
            variant={activeCat === null ? "default" : "outline"}
            className={activeCat === null ? "btn-glow border-0" : ""}
            onClick={() => setActiveCat(null)}
          >
            Todos
          </Button>
          {categories.map((c) => (
            <Button
              key={c.id}
              size="sm"
              variant={activeCat === c.id ? "default" : "outline"}
              className={activeCat === c.id ? "btn-glow border-0" : "shrink-0"}
              onClick={() => setActiveCat(c.id)}
            >
              {c.name}
            </Button>
          ))}
        </div>
      </section>

      {/* Grid de produtos */}
      <section className="container mx-auto px-4 pb-16">
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="aspect-[3/4] rounded-2xl" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-24 text-muted-foreground">
            Nenhum produto encontrado.
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filtered.map((p) => (
              <ProductCard key={p.id} product={p} stats={statsByProduct[p.id]} />
            ))}
          </div>
        )}
      </section>

      <SiteFooter />
    </div>
  );
}
