export interface ProductStats {
  product_id: string;
  sold_count: number;
  review_count: number;
  average_rating: number | null;
}

export interface ProductReview {
  id: string;
  product_id: string;
  author_name: string;
  rating: number;
  comment: string;
  verified_purchase: boolean;
  created_at: string;
}

export function formatSoldCount(sold: number): string {
  const count = Math.max(0, Math.floor(Number.isFinite(sold) ? sold : 0));
  return count === 1 ? "1 vendido" : `${count} vendidos`;
}

export function formatAverageRating(avg: number | null): string {
  if (avg === null || !Number.isFinite(avg)) return "—";
  return avg.toFixed(1).replace(".", ",");
}

export interface ReviewInput {
  authorName: string;
  rating: number;
  comment: string;
  orderNumber?: string;
}

export type ReviewValidation =
  | { ok: true; authorName: string; rating: number; comment: string; orderNumber: number | null }
  | { ok: false; error: string };

export function validateReviewInput(input: ReviewInput): ReviewValidation {
  const authorName = input.authorName.trim();
  const comment = input.comment.trim();
  const rating = input.rating;

  if (authorName.length < 2 || authorName.length > 120) {
    return { ok: false, error: "Informe seu nome (mínimo 2 caracteres)." };
  }
  if (!Number.isInteger(rating) || rating < 0 || rating > 5) {
    return { ok: false, error: "Escolha uma nota de 0 a 5 estrelas." };
  }
  if (comment.length < 2 || comment.length > 1000) {
    return { ok: false, error: "Escreva seu comentário sobre o produto." };
  }

  const rawOrder = (input.orderNumber ?? "").trim();
  if (!rawOrder) {
    return { ok: true, authorName, rating, comment, orderNumber: null };
  }
  if (!/^\d+$/.test(rawOrder)) {
    return { ok: false, error: "O número do pedido deve conter apenas números." };
  }
  const parsed = Number(rawOrder);
  if (!Number.isSafeInteger(parsed) || parsed <= 0 || parsed > 99999999) {
    return { ok: false, error: "Informe um número de pedido válido." };
  }
  return { ok: true, authorName, rating, comment, orderNumber: parsed };
}