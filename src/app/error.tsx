"use client";
import { useEffect } from "react";

export default function GlobalError({error,reset}:{error:Error&{digest?:string},reset:()=>void}) {
 useEffect(()=>{console.error("WedLedger route error",error.digest??"unclassified");},[error]);
 return <main className="auth-page"><section className="auth-card"><span className="brand-mark">w</span><p className="eyebrow">A LITTLE PAUSE</p><h1>We couldn’t load this page.</h1><p className="auth-subtitle">Your data hasn’t been changed by this screen. Please try again, or return to your wedding workspace.</p><div className="error-actions"><button className="primary-button" onClick={reset}>Try again</button><a className="secondary-button" href="/dashboard">Go to dashboard</a></div></section></main>;
}
