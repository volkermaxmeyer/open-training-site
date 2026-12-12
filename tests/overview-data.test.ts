import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Under the hood's data is a hand-kept snapshot, and since 2026-11-07 this file is its only copy. These checks catch a miscount or
// a private detail in a refresh; they compare the totals with the lists, never the data with itself.
const text = readFileSync(new URL("../src/data/overview.json", import.meta.url), "utf8");
const D = JSON.parse(text);

describe("overview data", () => {
  it("totals agree with the lists they count", () => {
    expect(D.totals.combos).toBe(D.combos.length);
    expect(D.totals.games).toBe(D.games.length);
    const sessions = readdirSync(new URL("../src/content/sessions/", import.meta.url)).filter((f) => f.endsWith(".json"));
    expect(D.totals.web_sessions).toBe(sessions.length);
    expect(D.games.filter((g: { tested: boolean }) => g.tested).length).toBeLessThanOrEqual(D.totals.tested);
  });

  it("counts each drill once (vault rule under-the-hood-counting-rule)", () => {
    type Row = { name: string; drills: number };
    const rows = [...D.shots, ...D.serve_return] as Row[];
    expect(rows.reduce((n, r) => n + r.drills, 0)).toBeLessThanOrEqual(D.totals.drills);
  });

  it("When tab (1.047): parts add up per phase, phases + full points = all drills, plans add up", () => {
    type Phase = { name: string; drills: number; tested: number; plays: number };
    const W = D.when;
    expect(W.phases.map((p: Phase) => p.name)).toEqual(["Serve", "Return", "Third ball", "Fourth ball", "Transition", "At the kitchen"]);
    for (const p of W.phases as Phase[]) {
      expect(p.tested).toBeLessThanOrEqual(p.drills);
    }
    expect(W.phases.reduce((n: number, p: Phase) => n + p.drills, 0) + W.whole_point_drills).toBe(D.totals.drills);
    expect(W.phases.reduce((n: number, p: Phase) => n + p.tested, 0) + W.whole_point_tested).toBe(D.totals.tested);
    expect(W.phases.reduce((n: number, p: Phase) => n + p.plays, 0) + W.between_points_plays).toBe(D.totals.plays);
    expect(D.matrix).toBeUndefined();
    expect(D.moments).toBeUndefined();
  });

  it("places (When tab, card 2): parts add up per row, rows per place, places match their phases", () => {
    type Part = { name: string; drills: number; kind: string };
    type Row = { name: string; drills: number; detail: boolean; parts: Part[] };
    type Place = { name: string; drills: number; tested: number; rows: Row[] };
    type Phase = { name: string; drills: number; tested: number };
    const W = D.when;
    const places = W.places as Place[];
    const moments: Record<string, string[]> = {
      Baseline: ["Serve", "Return", "Third ball"], Transition: ["Transition"], "Kitchen line": ["Fourth ball", "At the kitchen"],
    };
    expect(places.map((p) => p.name)).toEqual(Object.keys(moments));
    for (const p of places) {
      const phases = (W.phases as Phase[]).filter((x) => moments[p.name].includes(x.name));
      expect(p.rows.reduce((n, r) => n + r.drills, 0), p.name).toBe(p.drills);
      expect(phases.reduce((n, x) => n + x.drills, 0), p.name).toBe(p.drills);
      expect(phases.reduce((n, x) => n + x.tested, 0), p.name).toBe(p.tested);
      for (const r of p.rows) {
        expect(r.parts.reduce((n, x) => n + x.drills, 0), r.name).toBe(r.drills);
        expect(r.parts.every((x) => ["shot", "footwork"].includes(x.kind) && x.drills > 0), r.name).toBe(true);
      }
    }
    // Baseline rows are the phase tiles of the same name, so the two cards show the same numbers.
    expect(places[0].rows.map((r) => r.drills)).toEqual((W.phases as Phase[]).slice(0, 3).map((x) => x.drills));
    expect(places.reduce((n, p) => n + p.drills, 0) + W.whole_point_drills).toBe(D.totals.drills);
  });

  it("carries a date, and nothing private or external", () => {
    expect(D.as_of).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    // Vault markup, links and addresses: the repository is public. Local paths and account names are left to the push
    // guard (scripts/guard.ts), which checks them in every file, this one included.
    for (const bad of ["[[", "[added", "[UNVERIFIED]", "claude.ai", "@", "http://", "https://", "www."]) {
      expect(text.includes(bad), bad).toBe(false);
    }
  });
});
