import { describe, it, expect } from "vitest";
import { parseSource, dedupeChips } from "./citations";

describe("parseSource", () => {
  it("returns null href for empty/missing source", () => {
    expect(parseSource(null).href).toBeNull();
    expect(parseSource(undefined).href).toBeNull();
    expect(parseSource({}).href).toBeNull();
  });

  it("returns null href for unknown prefix", () => {
    const result = parseSource({
      title: "doc.pdf",
      chunkSource: "localfile://doc.pdf",
    });
    expect(result.href).toBeNull();
    expect(result.label).toBe("doc.pdf");
  });

  it("parses link:// to clickable URL with host+pathname label", () => {
    const result = parseSource({
      title: "ignored when link",
      chunkSource: "link://https://example.com/path/to/page",
    });
    expect(result.href).toBe("https://example.com/path/to/page");
    expect(result.label).toBe("example.com/path/to/page");
  });

  it("trims trailing slash on link:// label", () => {
    const result = parseSource({
      title: "",
      chunkSource: "link://https://example.com/",
    });
    expect(result.label).toBe("example.com");
  });

  it("uses title for youtube://", () => {
    const result = parseSource({
      title: "Cool Video",
      chunkSource: "youtube://https://youtube.com/watch?v=abc",
    });
    expect(result.href).toContain("youtube.com");
    expect(result.label).toBe("Cool Video");
  });

  it("uses title for github://", () => {
    const result = parseSource({
      title: "repo/file.md",
      chunkSource: "github://https://github.com/foo/bar/blob/main/file.md",
    });
    expect(result.label).toBe("repo/file.md");
    expect(result.href).toContain("github.com");
  });

  it("falls back to host when title empty for non-link prefixes", () => {
    const result = parseSource({
      title: "",
      chunkSource: "youtube://https://youtu.be/abc",
    });
    expect(result.label).toBe("youtu.be");
  });

  it("returns null href if URL after prefix is malformed", () => {
    const result = parseSource({
      title: "broken",
      chunkSource: "link://not a url",
    });
    expect(result.href).toBeNull();
    expect(result.label).toBe("broken");
  });
});

describe("parseSource — uploaded file (docId fallback)", () => {
  it("returns docId chip when chunkSource is empty but docId+title present", () => {
    const result = parseSource({
      title: "회사규정.pdf",
      chunkSource: "",
      docId: "abc-123",
    });
    expect(result.docId).toBe("abc-123");
    expect(result.label).toBe("회사규정.pdf");
    expect(result.href).toBeNull();
  });

  it("does not strip filename even when title contains long path", () => {
    const result = parseSource({
      title: "deep/nested/file.pdf",
      docId: "x",
    });
    expect(result.label).toBe("deep/nested/file.pdf");
  });

  it("returns nothing usable when neither chunkSource URL nor docId", () => {
    const result = parseSource({ title: "orphan.pdf" });
    expect(result.href).toBeNull();
    expect(result.docId).toBeUndefined();
  });

  it("prefers chunkSource URL over docId when both present", () => {
    const result = parseSource({
      title: "Web page",
      chunkSource: "link://https://example.com/x",
      docId: "should-be-ignored",
    });
    expect(result.href).toBe("https://example.com/x");
    expect(result.docId).toBeUndefined();
  });
});

describe("dedupeChips", () => {
  it("filters out sources without href", () => {
    const sources = [
      { title: "no href", chunkSource: "localfile://a" },
      { title: "has href", chunkSource: "link://https://example.com/a" },
    ];
    const chips = dedupeChips(sources);
    expect(chips).toHaveLength(1);
    expect(chips[0].href).toBe("https://example.com/a");
  });

  it("dedupes duplicate hrefs preserving first occurrence", () => {
    const sources = [
      { title: "First", chunkSource: "link://https://example.com/x" },
      { title: "Second", chunkSource: "link://https://example.com/x" },
      { title: "Third", chunkSource: "link://https://example.com/y" },
    ];
    const chips = dedupeChips(sources);
    expect(chips).toHaveLength(2);
    expect(chips[0].label).toBe("example.com/x");
    expect(chips[1].label).toBe("example.com/y");
  });

  it("returns empty array for non-array input", () => {
    expect(dedupeChips(null)).toEqual([]);
    expect(dedupeChips(undefined)).toEqual([]);
    expect(dedupeChips("nope")).toEqual([]);
  });

  it("returns empty array for empty array", () => {
    expect(dedupeChips([])).toEqual([]);
  });

  it("includes docId-only chips and dedupes by docId", () => {
    const sources = [
      { title: "a.pdf", docId: "doc-1" },
      { title: "a.pdf", docId: "doc-1" },
      { title: "b.pdf", docId: "doc-2" },
    ];
    const chips = dedupeChips(sources);
    expect(chips).toHaveLength(2);
    expect(chips[0].docId).toBe("doc-1");
    expect(chips[1].docId).toBe("doc-2");
  });
});
