import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { createClient } from "@supabase/supabase-js";

// Run with Bun's .env loading; this suite exercises real anonymous access.
const url = process.env["VITE_SUPABASE_URL"];
const key = process.env["VITE_SUPABASE_PUBLISHABLE_KEY"] ?? process.env["VITE_SUPABASE_ANON_KEY"];
if (!url || !key) throw new Error("Missing public connection settings for access tests");
const client = createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
});

describe("anonymous storefront access", () => {
  it("keeps active product reviews public without exposing order links", async () => {
    const products = await client.from("products").select("id").eq("active", true).limit(1);
    assert.equal(products.error, null);
    const product = products.data?.[0];
    assert.ok(product, "A real active product must exist for this integration check");
    const reviews = await client.from("product_reviews")
      .select("id,product_id,author_name,rating,comment,verified_purchase,created_at")
      .eq("product_id", product.id);
    assert.equal(reviews.error, null);
    assert.ok(Array.isArray(reviews.data));
    const privateRead = await client.from("product_reviews").select("order_id").limit(1);
    assert.ok(privateRead.error, "Anonymous callers must not read order links");
    assert.equal(privateRead.error.code, "42501");
  });

  it("does not allow anonymous callers to enumerate product image files", async () => {
    const listing = await client.storage.from("product-images").list("", { limit: 100 });
    assert.equal(listing.error, null);
    assert.deepEqual(listing.data, []);
  });

  it("still serves the actual product photo through its public link", async () => {
    const products = await client.from("products").select("image_url")
      .eq("active", true).not("image_url", "is", null).limit(1);
    assert.equal(products.error, null);
    const image = products.data?.[0]?.image_url;
    assert.ok(image, "A real product photo must exist for this integration check");
    const response = await fetch(image);
    assert.equal(response.status, 200);
    assert.ok(response.headers.get("content-type")?.startsWith("image/"));
  });
});