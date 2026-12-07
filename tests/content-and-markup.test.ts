import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { auditHtmlContent } from "../scripts/launch-check";

function collectFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    const stat = statSync(full);
    if (stat.isDirectory()) {
      out.push(...collectFiles(full));
    } else if (/\.(ts|tsx)$/.test(entry)) {
      out.push(full);
    }
  }
  return out;
}

describe("Brand copy and HTML hygiene rules", () => {
  it("flags banned tokens in rendered HTML", () => {
    expect(auditHtmlContent("<p>Lorem ipsum</p>")).toContain("lorem ipsum");
    expect(auditHtmlContent("<p>Hello — world</p>")).toContain("em dash");
    expect(auditHtmlContent("<p>10 – 11</p>")).toContain("en dash");
    expect(auditHtmlContent("<p>Made with love</p>")).toContain("made with reference");
    expect(auditHtmlContent('<meta name="generator" content="x" />')).toContain(
      "generator meta tag"
    );
    expect(auditHtmlContent("<p>Calm session 🧘</p>")).toContain("emoji codepoint");
    expect(auditHtmlContent("<p>Yoga for women, men and kids in Rajkot.</p>")).toEqual([]);
  });

  it("contains zero banned dashes, emoji, placeholder copy, or wellness clichés in src/ and content/", () => {
    const root = process.cwd();
    const files = [
      ...collectFiles(path.join(root, "src")),
      ...collectFiles(path.join(root, "content")),
    ];

    const bannedInSource = [
      /\u2014/,
      /\u2013/,
      /[\u{1F300}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/u,
      /\blorem\b/i,
      /\bunlock your potential\b/i,
      /\btransform your journey\b/i,
      /\bholistic experience\b/i,
      /\bmade with\b/i,
      /\bpowered by\b/i,
    ];

    for (const file of files) {
      const content = readFileSync(file, "utf8");
      for (const regex of bannedInSource) {
        expect(content, `Banned pattern ${regex} found in ${file}`).not.toMatch(regex);
      }
    }
  });
});
