import { describe, it, expect } from "vitest";
import { customCss } from "./widgetCss";

// The embed widget disables Tailwind preflight, so browser defaults for
// h1..h6 (2em / 1.5em / 1.17em ...) apply unless we scope-reset them.
// During streaming, partial tokens like "para\n#" make markdown-it emit
// an empty <h1>, which would briefly inflate the line height before the
// next chunk lands. These rules are what kills the visual jump.
describe("widget customCss — assistant reply heading reset", () => {
  it("forces h1..h6 inside .allm-reply to inherit body font-size (no jump)", () => {
    expect(customCss).toMatch(
      /\.allm-reply\s+h1,[\s\S]*?\.allm-reply\s+h6\s*{[\s\S]*?font-size:\s*inherit/
    );
  });

  it("hides transient empty block elements so partial markdown cannot flash", () => {
    for (const tag of ["h1", "h2", "h3", "h4", "h5", "h6", "blockquote"]) {
      expect(customCss).toMatch(
        new RegExp(`\\.allm-reply\\s+${tag}:empty`)
      );
    }
    expect(customCss).toMatch(/:empty[\s\S]*?display:\s*none/);
  });

  it("keeps existing paragraph margin reset for the streaming span", () => {
    expect(customCss).toMatch(
      /span\.allm-whitespace-pre-line\s*>\s*p\s*{\s*margin:\s*0px/
    );
  });
});
