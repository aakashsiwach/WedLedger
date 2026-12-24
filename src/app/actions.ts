"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function createWedding(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const eventDate = String(formData.get("event_date") ?? "").trim() || null;
  const budget = String(formData.get("budget") ?? "").trim();
  if (name.length < 2 || name.length > 120) throw new Error("Wedding name must be between 2 and 120 characters.");
  const budgetRupees = budget ? Number(budget) : null;
  if (budgetRupees !== null && (!Number.isFinite(budgetRupees) || budgetRupees < 0 || budgetRupees > 9_000_000_000)) {
    throw new Error("Enter a valid non-negative budget.");
  }
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { error } = await supabase.from("weddings").insert({
    name,
    event_date: eventDate,
    budget_paise: budgetRupees === null ? null : Math.round(budgetRupees * 100),
    created_by: user.id,
  });
  if (error) throw new Error(error.message);
  revalidatePath("/");
}
