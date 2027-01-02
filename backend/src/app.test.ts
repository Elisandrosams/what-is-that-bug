import { test } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import app from "./app.ts";

test("GET /health", async () => {
  const response = await request(app).get("/health");

  assert.equal(response.status, 200);
  assert.deepEqual(response.body, { status: "ok" });
});

test("GET /history/ABC", async () => {  
  const response = await request(app).get("/history/ABC");
  assert.equal(response.status, 400);
  assert.deepEqual(response.body, { error: "The id must be a whole number" });
});

test("POST /photos rejects non JPEG files", async () => {
  const response = await request(app)
  .post("/photos")
  .set("Content-Type", "application/json")
  .send("not an image");
  assert.equal(response.status, 415);
  assert.deepEqual(response.body, { error: "Please send an image or jpeg file" });
});
