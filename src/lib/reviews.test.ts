import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { formatAverageRating, formatSoldCount, validateReviewInput } from "./reviews";

describe("reviews helpers", () => {
  it("aceita notas inteiras de 0 a 5 estrelas e rejeita fora da faixa", () => {
    assert.equal(
      validateReviewInput({ authorName: "Ana Paula", rating: 0, comment: "Não serviu para mim" }).ok,
      true,
    );
    assert.equal(
      validateReviewInput({ authorName: "Ana Paula", rating: 5, comment: "Excelente produto!" }).ok,
      true,
    );
    assert.equal(
      validateReviewInput({ authorName: "Ana Paula", rating: -1, comment: "Teste" }).ok,
      false,
    );
    assert.equal(
      validateReviewInput({ authorName: "Ana Paula", rating: 6, comment: "Teste" }).ok,
      false,
    );
    assert.equal(
      validateReviewInput({ authorName: "Ana Paula", rating: 3.5, comment: "Teste" }).ok,
      false,
    );
  });

  it("valida nome, comentário e número de pedido opcional", () => {
    assert.equal(validateReviewInput({ authorName: "A", rating: 4, comment: "Bom" }).ok, false);
    assert.equal(validateReviewInput({ authorName: "Carlos", rating: 4, comment: " " }).ok, false);

    const withOrder = validateReviewInput({
      authorName: "Carlos",
      rating: 5,
      comment: "Chegou rápido",
      orderNumber: "1009",
    });
    assert.deepEqual(withOrder, {
      ok: true,
      authorName: "Carlos",
      rating: 5,
      comment: "Chegou rápido",
      orderNumber: 1009,
    });

    assert.equal(
      validateReviewInput({
        authorName: "Carlos",
        rating: 5,
        comment: "Bom",
        orderNumber: "-10",
      }).ok,
      false,
    );
  });

  it("formata quantidade vendida e média em português", () => {
    assert.equal(formatSoldCount(0), "0 vendidos");
    assert.equal(formatSoldCount(1), "1 vendido");
    assert.equal(formatSoldCount(7), "7 vendidos");
    assert.equal(formatAverageRating(null), "—");
    assert.equal(formatAverageRating(4.5), "4,5");
  });
});