import Link from "next/link";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/** Persistent workspace jump menu shown on every authenticated app route. */
export async function WorkspaceSwitcher() {
  try {
    const supabase = await createSupabaseServerClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;
    const { data: weddings } = await supabase.from("weddings").select("id,name,status").order("created_at", { ascending: false });
    if (!weddings?.length) return <aside className="global-workspace-switcher"><span>Workspace</span><Link href="/weddings">Create or join a wedding →</Link></aside>;
    return <aside className="global-workspace-switcher" aria-label="Wedding workspace shortcuts"><span>Switch workspace</span><div>{weddings.filter(w => w.status === "active").map(w => <Link key={w.id} href={`/dashboard?wedding=${w.id}`}>{w.name}</Link>)}<Link className="workspace-all-link" href="/weddings">All weddings & manage →</Link></div></aside>;
  } catch {
    // Auth pages and a missing local Supabase configuration should not break the app shell.
    return null;
  }
}
