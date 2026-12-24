"use client";
import { FormEvent,useState } from "react";
import Link from "next/link";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function UpdatePasswordPage(){
 const [password,setPassword]=useState("");const [confirm,setConfirm]=useState("");const [busy,setBusy]=useState(false);const [message,setMessage]=useState("");
 async function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();if(password!==confirm){setMessage("Passwords do not match.");return;}setBusy(true);setMessage("");try{const supabase=createSupabaseBrowserClient();const {error}=await supabase.auth.updateUser({password});if(error)throw error;window.location.href="/dashboard";}catch(error){setMessage(error instanceof Error?error.message:"Could not update password. Please reopen the reset link.");}finally{setBusy(false);}}
 return <main className="auth-page"><section className="auth-card"><Link className="brand auth-brand" href="/"><span className="brand-mark">w</span><span>wedledger<span className="brand-dot">.</span></span></Link><p className="eyebrow">SECURE YOUR ACCOUNT</p><h1>Choose a new password</h1><p className="auth-subtitle">Set a strong password to finish recovering your account.</p><form onSubmit={submit}><label>New password<input type="password" minLength={8} autoComplete="new-password" value={password} onChange={e=>setPassword(e.target.value)} required/></label><label>Confirm password<input type="password" minLength={8} autoComplete="new-password" value={confirm} onChange={e=>setConfirm(e.target.value)} required/></label><button className="primary-button auth-submit" disabled={busy}>{busy?"Saving…":"Update password"}</button></form>{message&&<p className="auth-message" role="status">{message}</p>}</section></main>;
}
