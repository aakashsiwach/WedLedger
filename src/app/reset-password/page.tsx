"use client";
import { FormEvent,useState } from "react";
import Link from "next/link";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function ResetPasswordPage(){
 const [email,setEmail]=useState("");const [busy,setBusy]=useState(false);const [message,setMessage]=useState("");
 async function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();setBusy(true);setMessage("");try{const supabase=createSupabaseBrowserClient();const {error}=await supabase.auth.resetPasswordForEmail(email,{redirectTo:window.location.origin+"/auth/callback?next=/reset-password/update"});if(error)throw error;setMessage("If an account exists for this email, a password reset link has been sent.");}catch(error){setMessage(error instanceof Error?error.message:"Could not send reset email.");}finally{setBusy(false);}}
 return <main className="auth-page"><section className="auth-card"><Link className="brand auth-brand" href="/"><span className="brand-mark">w</span><span>wedledger<span className="brand-dot">.</span></span></Link><p className="eyebrow">ACCOUNT RECOVERY</p><h1>Reset your password</h1><p className="auth-subtitle">We’ll email a secure link so you can choose a new password.</p><form onSubmit={submit}><label>Email address<input type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} required/></label><button className="primary-button auth-submit" disabled={busy}>{busy?"Sending…":"Send reset link"}</button></form>{message&&<p className="auth-message" role="status">{message}</p>}<p className="auth-switch"><Link href="/login">Back to sign in</Link></p></section></main>;
}
