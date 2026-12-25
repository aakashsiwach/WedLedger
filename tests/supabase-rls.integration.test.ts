import { describe, expect, it } from "vitest";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.SUPABASE_TEST_URL;
const anonKey = process.env.SUPABASE_TEST_ANON_KEY;
const weddingId = process.env.SUPABASE_TEST_WEDDING_ID;
const fixtures = [
  { role: "owner", email: process.env.RLS_OWNER_EMAIL, password: process.env.RLS_OWNER_PASSWORD },
  { role: "admin", email: process.env.RLS_ADMIN_EMAIL, password: process.env.RLS_ADMIN_PASSWORD },
  { role: "member", email: process.env.RLS_MEMBER_EMAIL, password: process.env.RLS_MEMBER_PASSWORD },
  { role: "viewer", email: process.env.RLS_VIEWER_EMAIL, password: process.env.RLS_VIEWER_PASSWORD },
  { role: "non-member", email: process.env.RLS_NON_MEMBER_EMAIL, password: process.env.RLS_NON_MEMBER_PASSWORD },
] as const;
const configured = Boolean(url && anonKey && weddingId && fixtures.every(f => f.email && f.password));

async function clientFor(email: string, password: string): Promise<SupabaseClient> {
  const client = createClient(url!, anonKey!, { auth: { persistSession: false, autoRefreshToken: false } });
  const { error } = await client.auth.signInWithPassword({ email, password });
  if (error) throw new Error(`Test fixture sign-in failed: ${error.message}`);
  return client;
}

describe.skipIf(!configured)("Supabase RLS role matrix (configured isolated test project)", () => {
  it.each(fixtures)("limits wedding visibility for $role", async fixture => {
    const client = await clientFor(fixture.email!, fixture.password!);
    const { data, error } = await client.from("weddings").select("id").eq("id", weddingId!);
    expect(error).toBeNull();
    if (fixture.role === "non-member") expect(data).toHaveLength(0);
    else expect(data?.map(w => w.id)).toContain(weddingId);
  });

  it("prevents the owner from removing or demoting the final admin",async()=>{
    const owner=await clientFor(process.env.RLS_OWNER_EMAIL!,process.env.RLS_OWNER_PASSWORD!);
    const {data:admin,error:lookupError}=await owner.from("wedding_members").select("id").eq("wedding_id",weddingId!).eq("role","admin").maybeSingle();
    expect(lookupError).toBeNull();expect(admin?.id).toBeTruthy();
    const demote=await owner.from("wedding_members").update({role:"member"}).eq("id",admin!.id);expect(demote.error).not.toBeNull();
    const remove=await owner.from("wedding_members").delete().eq("id",admin!.id);expect(remove.error).not.toBeNull();
  });

  it("denies owner transfer RPC to an admin",async()=>{
    const admin=await clientFor(process.env.RLS_ADMIN_EMAIL!,process.env.RLS_ADMIN_PASSWORD!);
    const {data:target}=await admin.from("wedding_members").select("id").eq("wedding_id",weddingId!).eq("role","viewer").maybeSingle();
    expect(target?.id).toBeTruthy();
    const transfer=await admin.rpc("transfer_wedding_owner",{target_member_id:target!.id,target_wedding_id:weddingId!});
    expect(transfer.error).not.toBeNull();
  });

  it.each(fixtures.filter(f => f.role !== "non-member"))("allows read access for $role but applies role write restrictions", async fixture => {
    const client = await clientFor(fixture.email!, fixture.password!);
    const { data: wedding, error: readError } = await client.from("weddings").select("id").eq("id", weddingId!).maybeSingle();
    expect(readError).toBeNull();
    expect(wedding?.id).toBe(weddingId);

    const { data: { user } } = await client.auth.getUser();
    const { data: membership, error: membershipError } = await client.from("wedding_members").select("role").eq("wedding_id", weddingId!).eq("user_id", user!.id).maybeSingle();
    expect(membershipError).toBeNull();
    expect(membership?.role).toBe(fixture.role);

    const probe = `RLS probe ${fixture.role} ${Date.now()}`;
    const write = await client.from("vendors").insert({ wedding_id: weddingId, name: probe, status: "active", created_by: user!.id }).select("id").maybeSingle();
    if (fixture.role === "viewer") {
      expect(write.error).not.toBeNull();
    } else {
      expect(write.error).toBeNull();
      if (write.data?.id) await client.from("vendors").update({ status: "archived" }).eq("id", write.data.id);
    }
  });
});
