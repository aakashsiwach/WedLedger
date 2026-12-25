import { test, expect, type Page } from "@playwright/test";

const base=process.env.E2E_BASE_URL;
const ownerEmail=process.env.E2E_OWNER_EMAIL;
const ownerPassword=process.env.E2E_OWNER_PASSWORD;
const weddingId=process.env.E2E_WEDDING_ID;
const inviteeEmail=process.env.E2E_INVITEE_EMAIL;
const inviteePassword=process.env.E2E_INVITEE_PASSWORD;
const outsiderEmail=process.env.E2E_NON_MEMBER_EMAIL;
const outsiderPassword=process.env.E2E_NON_MEMBER_PASSWORD;
const configured=Boolean(base&&ownerEmail&&ownerPassword&&weddingId&&inviteeEmail&&inviteePassword&&outsiderEmail&&outsiderPassword);

async function signIn(page:Page,email:string,password:string){
  await page.goto("/login");
  await page.getByLabel("Email address").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button",{name:/Sign in/}).click();
  await expect(page).not.toHaveURL(/\/login/,{timeout:30000});
}

test("login → vendor/booking/payment → private upload → invitation → non-member denial",async({browser})=>{
  test.skip(!configured,"Configure E2E secrets and use an isolated non-production Supabase workspace.");
  const owner=await browser.newPage({baseURL:base});
  await signIn(owner,ownerEmail!,ownerPassword!);

  const stamp=Date.now();
  const vendorName=`E2E Vendor ${stamp}`;
  const bookingTitle=`E2E Booking ${stamp}`;
  const reference=`E2E-REF-${stamp}`;

  await owner.goto(`/vendors?wedding=${weddingId}`);
  await owner.getByLabel("Vendor / business name").fill(vendorName);
  await owner.locator(".create-wedding").getByLabel("Category").fill("E2E Test");
  await owner.getByRole("button",{name:/Save vendor/}).click();
  await expect(owner.getByText(vendorName)).toBeVisible();

  await owner.goto(`/bookings?wedding=${weddingId}`);
  await owner.locator(".create-wedding").getByLabel("Vendor",{exact:true}).selectOption({label:vendorName});
  await owner.getByLabel("Booking / service title").fill(bookingTitle);
  await owner.getByLabel("Agreed amount (INR)").fill("1000");
  await owner.getByLabel("Notes / scope / change review").fill("Playwright test booking; scope approved.");
  await owner.getByRole("button",{name:/Save booking/}).click();
  await expect(owner.getByText(bookingTitle)).toBeVisible();

  await owner.goto(`/payments?wedding=${weddingId}`);
  const bookingSelect=owner.getByLabel("Booking",{exact:true});
  const bookingOption=await bookingSelect.locator("option").evaluateAll(options=>options.map(o=>({value:(o as HTMLOptionElement).value,label:o.textContent??""})).find(o=>o.label.includes(bookingTitle)));
  expect(bookingOption?.value).toBeTruthy();
  await bookingSelect.selectOption(bookingOption!.value);
  await owner.getByLabel("Paid by family member").selectOption({index:0});
  await owner.getByLabel("Amount paid (INR)").fill("1");
  await owner.getByLabel("Payment date").fill(new Date().toISOString().slice(0,10));
  await owner.getByLabel("Transaction reference").fill(reference);
  await owner.getByRole("button",{name:/Save payment/}).click();
  await expect(owner.getByText(reference)).toBeVisible();

  await owner.goto(`/documents?wedding=${weddingId}`);
  const targetSelect=owner.getByLabel("Attach to");
  const targetOption=await targetSelect.locator("option").evaluateAll(options=>options.map(o=>({value:(o as HTMLOptionElement).value,label:o.textContent??""})).find(o=>o.label.includes(bookingTitle)));
  expect(targetOption?.value).toBeTruthy();
  await targetSelect.selectOption(targetOption!.value);
  await owner.getByLabel("Document").setInputFiles({name:"e2e-contract.pdf",mimeType:"application/pdf",buffer:Buffer.from("%PDF-1.4\nWedLedger E2E test file\n%%EOF")});
  await owner.getByLabel("Description").fill("E2E contract preview proof");
  await owner.getByRole("button",{name:/Upload and attach/}).click();
  await expect(owner.getByRole("status")).toContainText("uploaded and attached");
  const downloadHref=await owner.getByRole("link",{name:/Download/}).first().getAttribute("href");
  expect(downloadHref).toContain("/documents/download?id=");

  await owner.goto(`/invitations?wedding=${weddingId}`);
  await owner.getByLabel("Family member email").fill(inviteeEmail!);
  await owner.getByLabel("Access role").selectOption("viewer");
  await owner.getByRole("button",{name:/Generate invite link/}).click();
  const inviteUrl=(await owner.locator(".invite-url").textContent())?.trim();
  expect(inviteUrl).toContain("token=");

  const invitee=await browser.newPage({baseURL:base});
  await signIn(invitee,inviteeEmail!,inviteePassword!);
  await invitee.goto(inviteUrl!);
  await invitee.getByRole("button",{name:/Accept invitation/}).click();
  await expect(invitee).toHaveURL(/\/weddings/,{timeout:30000});
  await expect(invitee.getByText("Every wedding, in one place.")).toBeVisible();

  const outsider=await browser.newPage({baseURL:base});
  await signIn(outsider,outsiderEmail!,outsiderPassword!);
  const denied=await outsider.goto(downloadHref!);
  expect(denied?.status()).toBe(404);
  await owner.close();await invitee.close();await outsider.close();
});


test("mobile layout exposes workspace switcher and bottom navigation",async({browser})=>{
  test.skip(!configured,"Configure E2E secrets and use an isolated non-production Supabase workspace.");
  const mobile=await browser.newPage({baseURL:base,viewport:{width:390,height:844}});
  await signIn(mobile,ownerEmail!,ownerPassword!);
  await mobile.goto(`/vendors?wedding=${weddingId}`);
  await expect(mobile.locator(".mobile-navigation")).toBeVisible();
  await expect(mobile.locator(".global-workspace-switcher")).toBeVisible();
  await expect(mobile.getByRole("navigation",{name:"Main navigation"})).toBeVisible();
  await mobile.keyboard.press("Tab");
  await expect(mobile.locator(":focus")).toBeVisible();
  await mobile.close();
});
