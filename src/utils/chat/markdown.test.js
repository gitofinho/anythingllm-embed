import { describe, it, expect, vi } from "vitest";
import renderMarkdown from "./markdown";

describe("renderMarkdown — partial streaming inputs", () => {
  it("emits empty headings as-is so CSS :empty rule can hide them", () => {
    expect(renderMarkdown("#")).toMatch(/<h1>\s*<\/h1>/);
    expect(renderMarkdown("para\n#")).toMatch(/<h1>\s*<\/h1>/);
  });

  it("renders heading content once a space and char land", () => {
    expect(renderMarkdown("# H")).toMatch(/<h1>H<\/h1>/);
    expect(renderMarkdown("## Section")).toMatch(/<h2>Section<\/h2>/);
  });

  it("treats #Header (no space) as paragraph, matching markdown spec", () => {
    expect(renderMarkdown("#Header")).toMatch(/<p>#Header<\/p>/);
  });
});

describe("renderMarkdown — setext heading flicker is disabled", () => {
  // The setext rule ('Title\n---' or 'Title\n===') used to flip the
  // preceding paragraph into <h2>/<h1> the moment a single '-' or '='
  // arrived in a streaming chunk, then revert as soon as more content
  // landed on the next line. That round-trip was the dominant visible
  // size jump during streaming. Lock it down.
  it("does NOT promote 'Title\\n-' to a setext heading", () => {
    expect(renderMarkdown("Title\n-")).not.toMatch(/<h[12]>/);
    expect(renderMarkdown("Title\n-")).toMatch(/<p>/);
  });

  it("does NOT promote 'Title\\n---' to a setext heading", () => {
    // No blank line: must stay paragraph (with hr or trailing dashes), never <h2>.
    expect(renderMarkdown("Title\n---")).not.toMatch(/<h[12]>/);
  });

  it("does NOT promote 'Title\\n===' to a setext heading", () => {
    expect(renderMarkdown("Title\n===")).not.toMatch(/<h[12]>/);
  });

  it("still renders ATX headings normally", () => {
    expect(renderMarkdown("# Header")).toMatch(/<h1>Header<\/h1>/);
    expect(renderMarkdown("## Section")).toMatch(/<h2>Section<\/h2>/);
  });
});

describe("renderMarkdown — memoization for streaming", () => {
  it("returns identical output for the same input across calls", () => {
    const a = renderMarkdown("Hello **world**");
    const b = renderMarkdown("Hello **world**");
    expect(a).toBe(b);
  });

  it("does not stale-cache across distinct inputs (streaming progression)", () => {
    const chunks = ["He", "Hel", "Hell", "Hello", "Hello!"];
    const seen = chunks.map(renderMarkdown);
    // Each chunk must produce its own rendered string.
    expect(new Set(seen).size).toBe(chunks.length);
  });
});
