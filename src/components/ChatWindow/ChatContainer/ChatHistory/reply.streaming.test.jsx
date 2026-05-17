import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// We can't reliably mount PromptReply in jsdom because it pulls in
// embedderSettings from @/main (which has bundle-time side effects).
// Instead, pin the structural contract that prevents the streaming
// font-size jump: the assistant reply container must carry the
// .allm-reply class (so Head.jsx CSS can scope the heading reset to it).
const __dirname = path.dirname(fileURLToPath(import.meta.url));

function read(rel) {
  return fs.readFileSync(path.join(__dirname, rel), "utf-8");
}

describe("assistant reply heading-scope contract", () => {
  it("PromptReply assistant span carries allm-reply", () => {
    const src = read("PromptReply/index.jsx");
    expect(src).toMatch(/allm-reply/);
    // The class must be on the span that owns the rendered markdown HTML,
    // not on some unrelated wrapper.
    expect(src).toMatch(
      /allm-reply[\s\S]{0,400}dangerouslySetInnerHTML[\s\S]{0,200}renderMarkdown/
    );
  });

  it("HistoricalMessage assistant span carries allm-reply for size parity", () => {
    const src = read("HistoricalMessage/index.jsx");
    expect(src).toMatch(/allm-reply/);
    expect(src).toMatch(
      /allm-reply[\s\S]{0,600}dangerouslySetInnerHTML[\s\S]{0,300}renderMarkdown/
    );
  });
});
