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

  it("keeps active search and ledger filters when moving between pages",()=>{
    const vendors=root("../src/app/vendors/page.tsx");
    const bookings=root("../src/app/bookings/page.tsx");
    const payments=root("../src/app/payments/page.tsx");
    const expenses=root("../src/app/expenses/page.tsx");
    expect(vendors).toMatch(/q=\$\{query\}&category=\$\{category\}&status=\$\{status\}&page=\$\{page\+1\}/);
    expect(bookings).toMatch(/vendor=\$\{vendor\}&status=\$\{status\}&from=\$\{from\}&to=\$\{to\}&page=\$\{page\+1\}/);
    expect(payments).toMatch(/payer=\$\{payer\}&status=\$\{status\}&vendor=\$\{vendor\}&page=\$\{page\+1\}/);
    expect(expenses).toMatch(/payer=\$\{payer\}&status=\$\{status\}&category=\$\{category\}&vendor=\$\{vendor\}&page=\$\{page\+1\}/);
  });
