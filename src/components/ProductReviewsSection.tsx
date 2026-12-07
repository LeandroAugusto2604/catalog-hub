import { useState, type FormEvent } from "react";
import { CheckCircle2, Loader2, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { StarDisplay, StarPicker } from "@/components/StarRating";
import {
  formatAverageRating,
  validateReviewInput,
  type ProductReview,
  type ProductStats,
} from "@/lib/reviews";
import { toast } from "sonner";

interface Props {
  productId: string;
  reviews: ProductReview[];
  stats: ProductStats;
  onChanged: () => Promise<void> | void;
}

export function ProductReviewsSection({ productId, reviews, stats, onChanged }: Props) {
  const { isAdmin } = useAuth();
  const [authorName, setAuthorName] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [orderNumber, setOrderNumber] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const check = validateReviewInput({ authorName, rating, comment, orderNumber });
    if (!check.ok) {
      setErrorMsg(check.error);
      return;
    }

    setSubmitting(true);
    const { error } = await supabase.rpc("submit_product_review", {
      _product_id: productId,
      _author_name: check.authorName,
      _rating: check.rating,
      _comment: check.comment,
      ...(check.orderNumber !== null ? { _order_number: check.orderNumber } : {}),
    });
    setSubmitting(false);

    if (error) {
      setErrorMsg(error.message || "Não foi possível publicar sua avaliação.");
      toast.error(error.message || "Não foi possível publicar sua avaliação.");
      return;
    }

    setAuthorName("");
    setRating(5);
    setComment("");
    setOrderNumber("");
    toast.success("Avaliação publicada! Obrigado pelo seu comentário.");
    await onChanged();
  };

  const handleDelete = async (reviewId: string) => {
    if (!confirm("Remover esta avaliação?")) return;
    const { error } = await supabase.from("product_reviews").delete().eq("id", reviewId);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Avaliação removida");
    await onChanged();
  };

  return (
    <section id="avaliacoes" className="mt-8 card-elevated rounded-2xl p-5 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border">
        <div>
          <h2 className="text-xl font-semibold">Avaliações do produto</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Veja o que os compradores acharam e deixe a sua opinião.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-4xl font-bold text-primary">
            {formatAverageRating(stats.average_rating)}
          </span>
          <div>
            <StarDisplay rating={stats.average_rating ?? 0} size="md" />
            <p className="text-xs text-muted-foreground mt-0.5">
              {stats.review_count === 0
                ? "Nenhuma avaliação ainda"
                : stats.review_count === 1
                  ? "1 avaliação"
                  : `${stats.review_count} avaliações`}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,360px)_1fr]">
        <form onSubmit={handleSubmit} className="space-y-4">
          <h3 className="text-base font-semibold">Deixe sua avaliação</h3>

          <div className="space-y-2">
            <Label>Sua nota (0 a 5 estrelas)</Label>
            <StarPicker value={rating} onChange={setRating} />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="review-name">Seu nome</Label>
            <Input
              id="review-name"
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              placeholder="Ex.: Maria Silva"
              maxLength={120}
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="review-order">Número do pedido (opcional)</Label>
            <Input
              id="review-order"
              inputMode="numeric"
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value.replace(/\D/g, ""))}
              placeholder="Ex.: 1009 — marca como Compra verificada"
              maxLength={8}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="review-comment">Comentário</Label>
            <Textarea
              id="review-comment"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Conte o que você achou do produto..."
              rows={4}
              maxLength={1000}
              required
            />
          </div>

          {errorMsg && <p className="text-sm text-destructive">{errorMsg}</p>}

          <Button type="submit" disabled={submitting} className="btn-glow border-0 w-full h-11">
            {submitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            Publicar avaliação
          </Button>
        </form>

        <div className="space-y-3">
          {reviews.length === 0 ? (
            <div className="rounded-xl border border-border bg-muted/30 p-6 text-center text-sm text-muted-foreground">
              Ainda não há comentários para este produto. Seja o primeiro a avaliar!
            </div>
          ) : (
            reviews.map((review) => (
              <article
                key={review.id}
                className="rounded-xl border border-border bg-muted/20 p-4 space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium text-sm">{review.author_name}</span>
                      {review.verified_purchase && (
                        <span className="inline-flex items-center gap-1 text-[11px] text-primary">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Compra verificada
                        </span>
                      )}
                    </div>
                    <div className="mt-1 flex items-center gap-2">
                      <StarDisplay rating={review.rating} size="sm" />
                      <span className="text-xs text-muted-foreground">
                        {review.rating}/5 ·{" "}
                        {new Date(review.created_at).toLocaleDateString("pt-BR")}
                      </span>
                    </div>
                  </div>
                  {isAdmin && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label="Remover avaliação"
                      className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      onClick={() => handleDelete(review.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
                <p className="text-sm text-foreground/90 whitespace-pre-line">{review.comment}</p>
              </article>
            ))
          )}
        </div>
      </div>
    </section>
  );
}