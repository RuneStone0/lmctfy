import { expect, test } from "@playwright/test";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * A manifest id with no passing test is a broken build, not a tidy-up.
 *
 * Ids are covered two ways: the data-driven runner in baseline.spec.ts executes
 * every entry that is not kind "spec", and the named specs claim theirs in
 * square brackets in the test title. Anything left over fails here.
 */
test("every baseline id is covered by a spec [baseline-coverage]", () => {
  const dir = __dirname;
  const manifest = JSON.parse(readFileSync(join(dir, "baseline.json"), "utf8")) as Array<{ id: string; kind: string }>;
  const ids = new Set(manifest.map((m) => m.id));

  const covered = new Set<string>(manifest.filter((m) => m.kind !== "spec").map((m) => m.id));
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".spec.ts"))) {
    const src = readFileSync(join(dir, file), "utf8");
    for (const match of src.matchAll(/\[([a-z0-9-]+)\]/g)) covered.add(match[1]);
  }

  const orphans = [...ids].filter((id) => !covered.has(id));
  expect(orphans, `baseline ids with no test: ${orphans.join(", ")}`).toEqual([]);
});
