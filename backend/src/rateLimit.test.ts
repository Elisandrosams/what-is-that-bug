import { test } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import app from "./app.ts";

test("POST /photos blocks the 4th upload in a minute", async () => {
    for (let i = 0; i < 3; i++) {
        const uploaded =await request(app).post("/photos")
        .send({});
        assert.equal(uploaded.status, 415);
    }
    const blocked = await request(app).post("/photos").send({});
  assert.equal(blocked.status, 429);
  assert.deepEqual(blocked.body, { error: "Too many uploads, please try again later." });
});