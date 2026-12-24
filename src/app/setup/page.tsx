import Link from "next/link";

export default function SetupPage() {
  const hasUrl = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const hasKey = Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  const configured = hasUrl && hasKey;

  return (
    <main className="auth-page">
      <section className="auth-card">
        <Link className="brand auth-brand" href="/"><span className="brand-mark">w</span><span>wedledger<span className="brand-dot">.</span></span></Link>
        <p className="eyebrow">{configured ? "BACKEND CONNECTED" : "ONE-TIME SETUP"}</p>
        <h1>{configured ? "Your workspace is ready to sign in." : "Connect your wedding workspace."}</h1>
        <p className="auth-subtitle">
          {configured
            ? "Supabase environment values are present. Continue to sign in or refresh this page after deployment."
            : "The site is deployed, but its Supabase backend environment is not configured yet. This safe setup screen replaces the generic error page; it does not change or delete any data."}
        </p>
        <div className="setup-checks">
          <p><strong>Supabase project URL</strong><span>{hasUrl ? "Configured" : "Missing"}</span></p>
          <p><strong>Supabase anon/public key</strong><span>{hasKey ? "Configured" : "Missing"}</span></p>
        </div>
        {!configured && <ol>
          <li>Open the <a href="https://supabase.com/dashboard" target="_blank" rel="noreferrer">Supabase dashboard</a> and create or select your project.</li>
          <li>In Vercel, open WedLedger → Settings → Environment Variables.</li>
          <li>Add <code>NEXT_PUBLIC_SUPABASE_URL</code> and <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> for Production, Preview and Development as needed.</li>
          <li>Run the SQL migrations in the repository’s <code>supabase/migrations</code> folder in order, then redeploy.</li>
        </ol>}
        <div className="error-actions">
          <Link className="primary-button" href={configured ? "/login" : "https://vercel.com"}>{configured ? "Go to sign in →" : "Open Vercel settings →"}</Link>
          <Link className="secondary-button" href="/setup">Refresh status</Link>
        </div>
        <small className="auth-legal">Never paste service-role secrets into browser-visible environment variables. WedLedger only needs the project URL and public anon key on the client.</small>
      </section>
    </main>
  );
}
