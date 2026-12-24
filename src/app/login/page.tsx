"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const supabase = createSupabaseBrowserClient();
      const requestedNext = new URLSearchParams(window.location.search).get("next") || "/dashboard";
      const next = requestedNext.startsWith("/") && !requestedNext.startsWith("//") ? requestedNext : "/dashboard";
      const result = mode === "login"
        ? await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signUp({ email, password, options: { data: { display_name: name }, emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}` } });
      if (result.error) throw result.error;
      if (mode === "signup" && !result.data.session) {
        setMessage("Account created. Check your inbox to confirm your email, then sign in.");
      } else {
        window.location.href = next;
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Authentication failed. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return <main className="auth-page"><div className="auth-card"><Link className="brand auth-brand" href="/"><span className="brand-mark">w</span><span>wedledger<span className="brand-dot">.</span></span></Link><p className="eyebrow">YOUR WEDDING, ORGANIZED</p><h1>{mode === "login" ? "Welcome back" : "Start planning together"}</h1><p className="auth-subtitle">{mode === "login" ? "Sign in to pick up where your family left off." : "Create your account to manage wedding details in one place."}</p><form onSubmit={submit}>{mode === "signup" && <label>Your name<input autoComplete="name" value={name} onChange={e => setName(e.target.value)} required /></label>}<label>Email address<input type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} required /></label><label>Password<input type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} minLength={8} value={password} onChange={e => setPassword(e.target.value)} required /></label><button className="primary-button auth-submit" disabled={busy}>{busy ? "Please wait…" : mode === "login" ? "Sign in →" : "Create account →"}</button></form><p className="auth-switch"><Link href="/reset-password">Forgot password?</Link></p>{message && <p className="auth-message" role="status">{message}</p>}<p className="auth-switch">{mode === "login" ? "New to WedLedger?" : "Already have an account?"} <button onClick={() => { setMode(mode === "login" ? "signup" : "login"); setMessage(""); }}>{mode === "login" ? "Create account" : "Sign in"}</button></p><small className="auth-legal">Your wedding workspaces are private to invited family members.</small></div></main>;
}
