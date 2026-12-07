import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { StarDisplay } from "@/components/StarRating";
import { CheckCircle2, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/reviews")({
  head: () => ({
    meta: [
      { title: "Avaliações — Admin TudoTop&LarTech" },
      {
        name: "description",
        content: "Gerencie avaliações e comentários dos produtos da TudoTop&LarTech.",
      },
      { property: "og:title", content: "Avaliações — Admin TudoTop&LarTech" },
      {
        property: "og:description",
        content: "Gerencie avaliações e comentários dos produtos da TudoTop&LarTech.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ReviewsAdmin,
});

interface AdminReviewRow {
  id: string;
  product_id: string;
  author_name: string;
  rating: number;
  comment: string;
  verified_purchase: boolean;
  created_at: string;
  products: { name: string } | null;
}

function ReviewsAdmin() {
  const [reviews, setReviews] = useState<AdminReviewRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const { data, error } = await supabase
        .from("product_reviews")
        .select("id,product_id,author_name,rating,comment,verified_purchase,created_at,products(name)")
        .order("created_at", { ascending: false });
      if (error) toast.error(error.message);
      setReviews((data as unknown as AdminReviewRow[]) ?? []);
      setLoading(false);
    })();
  }, []);

  const removeReview = async (review: AdminReviewRow) => {
    if (!confirm(`Apagar o comentário de ${review.author_name}? Essa ação não pode ser desfeita.`)) {
      return;
    }
    setDeletingId(review.id);
    const { error } = await supabase.from("product_reviews").delete().eq("id", review.id);
    setDeletingId(null);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Comentário apagado");
    setReviews((prev) => prev.filter((r) => r.id !== review.id));
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Avaliações dos produtos</h1>
        <p className="text-sm text-muted-foreground">
          {reviews.length} avaliação(ões) publicada(s) na loja
        </p>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </div>
      ) : reviews.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          Nenhuma avaliação publicada ainda.
        </div>
      ) : (
        <div className="space-y-3">
          {reviews.map((review) => (
            <article key={review.id} className="card-elevated rounded-xl p-4 space-y-2.5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold">{review.author_name}</span>
                    {review.verified_purchase ? (
                      <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full border bg-primary/15 text-primary border-primary/30">
                        <CheckCircle2 className="h-3 w-3" />
                        Compra verificada
                      </span>
                    ) : (
                      <span className="text-[11px] px-2 py-0.5 rounded-full border bg-muted text-muted-foreground border-border">
                        Sem pedido vinculado
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <StarDisplay rating={review.rating} size="sm" />
                    <span>{review.rating}/5</span>
                    <span>·</span>
                    <Link
                      to="/produto/$id"
                      params={{ id: review.product_id }}
                      className="text-foreground/90 hover:text-primary underline-offset-2 hover:underline"
                    >
                      {review.products?.name ?? "Produto"}
                    </Link>
                    <span>·</span>
                    <span>{new Date(review.created_at).toLocaleString("pt-BR")}</span>
                  </div>
                </div>
                <Button
                  variant="destructive"
                  size="sm"
                  disabled={deletingId === review.id}
                  onClick={() => removeReview(review)}
                >
                  {deletingId === review.id ? (
                    <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                  ) : (
                    <Trash2 className="h-4 w-4 mr-1" />
                  )}
                  Apagar
                </Button>
              </div>
              <p className="text-sm text-foreground/90 whitespace-pre-line">{review.comment}</p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}