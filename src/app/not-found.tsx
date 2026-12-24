import Link from "next/link";

export default function NotFound() {
  return <main className="auth-page"><div className="auth-card"><span className="brand-mark">w</span><h1>Looks like this page wandered off.</h1><p className="auth-subtitle">Let’s get you back to your wedding workspace.</p><Link className="primary-button auth-submit" href="/">Back to WedLedger</Link></div></main>;
}
