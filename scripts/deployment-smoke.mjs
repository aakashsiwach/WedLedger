#!/usr/bin/env node
const base=(process.env.SMOKE_BASE_URL??"").trim().replace(/\/$/,"");
if(!base){console.error("Set SMOKE_BASE_URL to the deployed WedLedger origin.");process.exit(2);}
const checks=[{path:"/login",expected:[200],contains:"Sign in"},{path:"/weddings",expected:[200,307,308]},{path:"/documents",expected:[200,307,308]},{path:"/dashboard",expected:[200,307,308]}];
let failed=false;
for(const check of checks){
  try{
    const response=await fetch(base+check.path,{redirect:"manual",headers:{"user-agent":"WedLedger-deployment-smoke/1.0"}});
    const ok=check.expected.includes(response.status);
    const body=check.contains?await response.text():"";
    const bodyOk=!check.contains||body.toLowerCase().includes(check.contains.toLowerCase());
    console.log(`${ok&&bodyOk?"PASS":"FAIL"} ${check.path} → HTTP ${response.status}`);
    if(!ok||!bodyOk)failed=true;
    if(response.headers.get("x-powered-by"))console.warn("  Note: X-Powered-By header is present.");
  }catch(error){console.error(`FAIL ${check.path}: ${error instanceof Error?error.message:String(error)}`);failed=true;}
}
if(failed)process.exit(1);
console.log("Public route smoke checks passed. Authenticated workflows and RLS require the configured integration/E2E suite.");
