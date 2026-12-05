import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

type Entry = {
  id: string;
  kind: "text" | "json" | "status" | "api-create" | "spec";
  path?: string;
  expect?: string[];
  expectKeys?: string[];
  status?: number;
};

const manifest: Entry[] = JSON.parse(readFileSync(join(__dirname, "baseline.json"), "utf8"));

test.describe("baseline manifest", () => {
  for (const entry of manifest.filter((e) => e.kind !== "spec")) {
    test(`baseline: ${entry.id} [${entry.id}]`, async ({ request }) => {
      if (entry.kind === "api-create") {
        const res = await request.post("/api/v1/shares", {
          data: { question: "baseline check question", provider: "claude", mode: "demo" },
        });
        expect(res.status()).toBe(201);
        const body = await res.json();
        expect(body.share.slug).toMatch(/^[23456789abcdefghjkmnpqrstuvwxyz]{4,16}$/);
        expect(body.url).toContain("/t/");
        expect(body.providerUrl).toContain("claude.ai");

        const read = await request.get(`/api/v1/shares/${body.share.slug}`);
        expect(read.status()).toBe(200);
        expect((await read.json()).share.question).toBe("baseline check question");

        const page = await request.get(`/t/${body.share.slug}`);
        expect(page.status()).toBe(200);
        return;
      }

      const res = await request.get(entry.path!);
      expect(res.status()).toBe(entry.status ?? 200);

      if (entry.kind === "json") {
        const body = await res.json();
        for (const key of entry.expectKeys ?? []) expect(body).toHaveProperty(key);
        return;
      }

      const text = await res.text();
      for (const needle of entry.expect ?? []) expect(text).toContain(needle);
    });
  }
});
