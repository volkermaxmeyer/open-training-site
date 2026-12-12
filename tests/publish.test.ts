import { createHash } from "node:crypto";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { beforeEach, describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import { checkUnpublish, commitContent, publish } from "../scripts/publish";

const vaultDir = join(__dirname, "fixtures/vault");
let root: string;
let outDir: string;
const opts = (extra = {}) => ({ vaultDir, outDir, repoRoot: root, dryRun: false, ...extra });
const manifest = () => JSON.parse(readFileSync(join(outDir, ".manifest.json"), "utf8"));

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), "pub-"));
  outDir = join(root, "src/content");
});

describe("publish", () => {
  it("writes one JSON per publish:true session", async () => {
    const r = await publish(opts());
    expect(r.written).toEqual(["src/content/sessions/published-session.json"]);
    expect(readdirSync(join(outDir, "sessions"))).toEqual(["published-session.json"]);
  });

  it("removes JSON of unpublished session", async () => {
    mkdirSync(join(outDir, "sessions"), { recursive: true });
    writeFileSync(join(outDir, "sessions/old.json"), "{}\n");
    const h = createHash("sha256").update("{}\n").digest("hex");
    writeFileSync(
      join(outDir, ".manifest.json"),
      JSON.stringify({ files: { "src/content/sessions/old.json": h }, slugsEverPublished: ["old"] }),
    );
    writeFileSync(join(outDir, "sessions/untracked.json"), "{}\n");
    const r = await publish(opts());
    expect(r.removed).toEqual(["src/content/sessions/old.json"]);
    expect(existsSync(join(outDir, "sessions/old.json"))).toBe(false);
    expect(existsSync(join(outDir, "sessions/untracked.json"))).toBe(true);
  });

  it("warns when a previously published slug disappears", async () => {
    mkdirSync(outDir, { recursive: true });
    writeFileSync(join(outDir, ".manifest.json"), JSON.stringify({ files: {}, slugsEverPublished: ["gone-slug"] }));
    const r = await publish(opts());
    expect(r.warnings.some((w) => w.includes("gone-slug"))).toBe(true);
    expect(manifest().slugsEverPublished).toEqual(["gone-slug", "published-session"]);
  });

  it("does not warn for a renamed slug that redirects to a published session", async () => {
    mkdirSync(outDir, { recursive: true });
    writeFileSync(join(outDir, ".manifest.json"), JSON.stringify({ files: {}, slugsEverPublished: ["old-name"] }));
    writeFileSync(join(root, "vercel.json"), JSON.stringify({ redirects: [{ source: "/s/old-name", destination: "/s/published-session" }] }));
    const r = await publish(opts());
    expect(r.warnings.filter((w) => w.includes("old-name"))).toEqual([]);
  });

  // Fixture vault: 5 drills, 1 archived, 1 tested; its schema block has no weekly_themes.
  const overview = (totals: Record<string, number>) => {
    mkdirSync(join(root, "src/data"), { recursive: true });
    writeFileSync(join(root, "src/data/overview.json"), JSON.stringify({ totals }));
  };

  it("stays quiet when Under the hood totals match the vault", async () => {
    overview({ drills: 4, tested: 1, themes: 13 });
    const r = await publish(opts());
    expect(r.warnings.filter((w) => w.startsWith("Overview"))).toEqual([]);
  });

  it("warns when a drill was tested since the Under the hood snapshot", async () => {
    overview({ drills: 4, tested: 0 });
    const r = await publish(opts());
    expect(r.warnings.filter((w) => w.startsWith("Overview"))).toEqual([
      "Overview says 0 drills tested on court, the vault has 1: refresh src/data/overview.json (vault dashboard/README.md, Updating)",
    ]);
  });

  it("manifest hashes match written files", async () => {
    await publish(opts());
    const m = manifest();
    const key = "src/content/sessions/published-session.json";
    const bytes = readFileSync(join(root, key));
    expect(m.files[key]).toBe(createHash("sha256").update(bytes).digest("hex"));
    expect(Object.keys(m.files)).toEqual([key]);
  });

  it("aborts when validate fails", async () => {
    await expect(publish(opts({ validateCmd: ["false"] }))).rejects.toThrow(/validat/i);
    expect(existsSync(outDir)).toBe(false);
  });

  it("aborts on empty session file", async () => {
    const vault = mkdtempSync(join(tmpdir(), "vault-"));
    cpSync(vaultDir, vault, { recursive: true });
    await publish(opts({ vaultDir: vault }));
    const json = join(outDir, "sessions/published-session.json");
    expect(existsSync(json)).toBe(true);
    writeFileSync(join(vault, "sessions/web/published-session.md"), "");
    await expect(publish(opts({ vaultDir: vault }))).rejects.toThrow(/published-session\.md/);
    expect(existsSync(json)).toBe(true);
    expect(Object.keys(manifest().files)).toEqual(["src/content/sessions/published-session.json"]);
  });

  it("rejects two drill files with one number", async () => {
    const vault = mkdtempSync(join(tmpdir(), "vault-"));
    cpSync(vaultDir, vault, { recursive: true });
    const first = readdirSync(join(vault, "drills")).find((f) => /^\d+-/.test(f))!;
    const n = first.match(/^(\d+)-/)![1];
    writeFileSync(join(vault, "drills", `0${n}-copy-with-padding.md`), readFileSync(join(vault, "drills", first), "utf8"));
    await expect(publish(opts({ vaultDir: vault }))).rejects.toThrow(new RegExp(`number ${Number(n)} is used by both`));
    expect(existsSync(outDir)).toBe(false);
  });

  it("rejects slug that differs from filename", async () => {
    const vault = mkdtempSync(join(tmpdir(), "vault-"));
    cpSync(vaultDir, vault, { recursive: true });
    const src = readFileSync(join(vault, "sessions/web/published-session.md"), "utf8");
    writeFileSync(join(vault, "sessions/web/other-name.md"), src.replace("slug: published-session", "slug: different-slug"));
    await expect(publish(opts({ vaultDir: vault }))).rejects.toThrow(/different-slug.*other-name\.md/);
    expect(existsSync(outDir)).toBe(false);
  });

  it("adds the goal label from the vault schema", async () => {
    await publish(opts());
    const json = JSON.parse(readFileSync(join(outDir, "sessions/published-session.json"), "utf8"));
    expect(json.goal).toEqual({ id: "fixture-goal", label: "Hit soft balls", order: 0 });
  });

  it("links next only to a session published in the same run", async () => {
    await publish(opts());
    const read = () => JSON.parse(readFileSync(join(outDir, "sessions/published-session.json"), "utf8"));
    expect(read().next).toBeUndefined();
    const vault = mkdtempSync(join(tmpdir(), "vault-"));
    cpSync(vaultDir, vault, { recursive: true });
    const f = join(vault, "sessions/web/fixture-session.md");
    writeFileSync(f, readFileSync(f, "utf8").replace("publish: false", "publish: true\nchecked-by: test"));
    await publish(opts({ vaultDir: vault }));
    expect(read().next).toEqual({ slug: "fixture-session", title: "Invented Warm Hands" });
  });

  it("dry run touches nothing", async () => {
    const r = await publish(opts({ dryRun: true }));
    expect(r.written).toHaveLength(1);
    expect(existsSync(outDir)).toBe(false);
  });
});

describe("commitContent", () => {
  it("commits only src/content, leaving other staged files staged", () => {
    const g = (...a: string[]) => execFileSync("git", a, { cwd: root, encoding: "utf8" });
    g("init", "-q");
    g("config", "user.email", "t@example.test");
    g("config", "user.name", "t");
    mkdirSync(join(root, "src/content"), { recursive: true });
    writeFileSync(join(root, "src/content/a.json"), "{}\n");
    writeFileSync(join(root, "other.txt"), "x\n");
    g("add", "other.txt");
    expect(commitContent(root, "content: test")).toBe(true);
    expect(g("show", "--name-only", "--format=", "HEAD").trim().split("\n")).toEqual(["CHANGELOG.md", "src/content/a.json", "src/version.json"]);
    expect(readFileSync(join(root, "CHANGELOG.md"), "utf8")).toMatch(/^- 1\.000 · \d{4}-\d{2}-\d{2} · content: test$/m);
    expect(readFileSync(join(root, "src/version.json"), "utf8")).toContain('"1.000"');
    expect(g("diff", "--cached", "--name-only").trim()).toBe("other.txt");
    expect(commitContent(root, "again")).toBe(false);
  });
});

describe("checkUnpublish", () => {
  const res = (removed: string[]) => ({ written: [], removed, warnings: [], slugs: [] });
  it("blocks removals without the flag", () => {
    expect(checkUnpublish(res(["src/content/sessions/old.json"]), false)).toMatch(/old\.json.*--allow-unpublish/s);
  });
  it("passes with the flag or without removals", () => {
    expect(checkUnpublish(res(["x.json"]), true)).toBeNull();
    expect(checkUnpublish(res([]), false)).toBeNull();
  });
});

describe("commitContent guard", () => {
  it("unstages and aborts when the guard rejects staged content", () => {
    const g = (...a: string[]) => execFileSync("git", a, { cwd: root, encoding: "utf8" });
    g("init", "-q");
    g("config", "user.email", "t@example.test");
    g("config", "user.name", "t");
    mkdirSync(join(root, "src/content"), { recursive: true });
    writeFileSync(join(root, "src/content/stray.json"), "{}\n");
    expect(() => commitContent(root, "x", () => false)).toThrow(/guard/i);
    expect(g("diff", "--cached", "--name-only").trim()).toBe("");
    expect(() => g("rev-parse", "--verify", "-q", "HEAD")).toThrow();
  });
});
