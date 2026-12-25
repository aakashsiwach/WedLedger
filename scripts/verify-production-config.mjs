#!/usr/bin/env node
const supabaseUrl=process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const appUrl=process.env.NEXT_PUBLIC_APP_URL;
const projectRef=process.env.SUPABASE_PROJECT_REF;
const issues=[];
if(!supabaseUrl)issues.push("NEXT_PUBLIC_SUPABASE_URL is missing");
if(!anonKey)issues.push("NEXT_PUBLIC_SUPABASE_ANON_KEY is missing");
if(!appUrl)issues.push("NEXT_PUBLIC_APP_URL is missing");
let expectedRef="";
try{
  const parsed=new URL(supabaseUrl??"");
  if(parsed.protocol!=="https:"||!parsed.hostname.endsWith(".supabase.co"))issues.push("Supabase URL must be an HTTPS hosted Supabase project URL");
  expectedRef=parsed.hostname.split(".")[0];
}catch{issues.push("NEXT_PUBLIC_SUPABASE_URL is not a valid URL");}
try{const parsed=new URL(appUrl??"");if(parsed.protocol!=="https:"&&parsed.hostname!=="localhost")issues.push("NEXT_PUBLIC_APP_URL should use HTTPS in deployed environments");}catch{issues.push("NEXT_PUBLIC_APP_URL is not a valid URL");}
if(projectRef&&expectedRef&&projectRef!==expectedRef)issues.push("SUPABASE_PROJECT_REF does not match the project reference derived from NEXT_PUBLIC_SUPABASE_URL");
if(!projectRef)console.warn("WARN SUPABASE_PROJECT_REF not supplied; cannot compare against GitHub migration target secret.");
if(issues.length){for(const issue of issues)console.error("FAIL "+issue);process.exit(1);}
console.log("PASS required public Supabase/app URL configuration present and valid.");
console.log("PASS Supabase URL project reference: "+expectedRef);
console.log("PASS public key present (value not printed).");
console.log("NOTE GitHub environment secrets and Vercel Production values cannot be read by this script; compare project refs in provider settings manually.");
