import { describe, it, expect } from "vitest";

// We can't measure real layout in jsdom, but we can guard the CSS contract
// that ensures PromptInput stays at the bottom: the wrapper around
// ChatContainer must use flex-1 + min-h-0 so children with h-full size
// against a definite height. This test pins the class string used in
// ChatWindow/index.jsx.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const chatWindowSource = fs.readFileSync(
  path.join(__dirname, "index.jsx"),
  "utf-8"
);

describe("ChatWindow layout contract", () => {
  it("wraps ChatContainer with flex-1 + min-h-0 (not bare flex-grow)", () => {
    expect(chatWindowSource).toMatch(
      /allm-flex-1[^"]*allm-min-h-0[^"]*allm-overflow-y-auto/
    );
    expect(chatWindowSource).not.toMatch(/allm-flex-grow allm-overflow-y-auto/);
  });
});
