import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const root=(path:string)=>readFileSync(new URL(path,import.meta.url),"utf8");
describe("responsive and accessibility guardrails",()=>{
  it("provides a labelled mobile navigation and keyboard-visible focus states",()=>{
    const navigation=root("../src/app/components/mobile-navigation.tsx");
    const css=root("../src/app/globals.css");
    expect(navigation).toMatch(/aria-label=/);
    expect(navigation).toMatch(/aria-current=/);
    expect(css).toMatch(/:focus-visible/);
    expect(css).toMatch(/@media\s*\(max-width:\s*760px\)/);
  });
  it("announces upload feedback and keeps upload controls associated with labels",()=>{
    const uploader=root("../src/app/documents/uploader.tsx");
    expect(uploader).toMatch(/role="status"/);
    expect(uploader).toMatch(/<label>/);
    expect(uploader).toMatch(/10 MB/);
  });
  it("adds a persistent switcher with accessible names and keyboard focus",()=>{
    const switcher=root("../src/app/components/workspace-switcher.tsx");
    const css=root("../src/app/globals.css");
    expect(switcher).toMatch(/aria-label="Wedding workspace shortcuts"/);
    expect(css).toMatch(/\.global-workspace-switcher a:focus-visible/);
  });
});
