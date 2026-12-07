import { test } from "node:test";
import assert from "node:assert/strict";
import { MAX_VIDEOS, normalizeVideos } from "./videos.ts";

test("aceita até 2 vídeos na lista", () => {
  const two = ["https://cdn.test/a.mp4", "https://cdn.test/b.mp4"];
  assert.deepEqual(normalizeVideos(two, null), two);
});

test("corta o terceiro vídeo", () => {
  const three = ["https://cdn.test/a.mp4", "https://cdn.test/b.mp4", "https://cdn.test/c.mp4"];
  assert.deepEqual(normalizeVideos(three, null), three.slice(0, MAX_VIDEOS));
  assert.equal(MAX_VIDEOS, 2);
});

test("usa o campo antigo quando a lista está vazia", () => {
  assert.deepEqual(normalizeVideos([], "https://cdn.test/old.mp4"), ["https://cdn.test/old.mp4"]);
  assert.deepEqual(normalizeVideos(null, "https://cdn.test/old.mp4"), ["https://cdn.test/old.mp4"]);
});

test("lista nova tem prioridade sobre o campo antigo", () => {
  assert.deepEqual(normalizeVideos(["https://cdn.test/a.mp4"], "https://cdn.test/old.mp4"), [
    "https://cdn.test/a.mp4",
  ]);
});

test("ignora endereços vazios e itens fora do formato de texto", () => {
  assert.deepEqual(normalizeVideos(["", "   ", 42, "https://cdn.test/a.mp4"], null), [
    "https://cdn.test/a.mp4",
  ]);
  assert.deepEqual(normalizeVideos([], "   "), []);
  assert.deepEqual(normalizeVideos(null, null), []);
});
