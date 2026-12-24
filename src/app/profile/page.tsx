import Link from "next/link";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { updateProfile } from "@/app/actions";

export default async function ProfilePage(){
 const supabase=await createSupabaseServerClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login");
 const {data:profile}=await supabase.from("profiles").select("display_name,phone").eq("id",user.id).maybeSingle();
 return <main className="workspace-page"><header className="workspace-header"><Link className="brand" href="/"><span className="brand-mark">w</span><span>wedledger<span className="brand-dot">.</span></span></Link><nav className="workspace-nav"><Link href="/dashboard">Dashboard</Link><Link href="/weddings">My weddings</Link><form action="/logout" method="post"><button className="secondary-button">Sign out</button></form></nav></header><div className="workspace-content"><p className="eyebrow">YOUR ACCOUNT</p><h1>Profile settings</h1><p className="workspace-intro">Your profile is used to identify who recorded a payment and who is listed as its payer. Other wedding members can see your display name inside shared workspaces.</p><section className="create-wedding"><h2>Personal details</h2><form action={updateProfile}><label>Display name<input name="display_name" defaultValue={profile?.display_name??user.user_metadata?.display_name??""} required minLength={2} maxLength={100}/></label><label>Phone number<input name="phone" type="tel" defaultValue={profile?.phone??""} maxLength={30} placeholder="+91…"/></label><label>Email address<input value={user.email??""} disabled readOnly/></label><button className="primary-button">Save profile</button></form></section></div></main>;
}
