"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { randomBytes, createHash } from "node:crypto";
import { isPaymentMethod, isValidEmail, isValidIsoDate } from "@/lib/validation";

export async function createWedding(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const eventDate = String(formData.get("event_date") ?? "").trim() || null;
  const budget = String(formData.get("budget") ?? "").trim();
  if (name.length < 2 || name.length > 120 || (eventDate !== null && !isValidIsoDate(eventDate))) throw new Error("Enter a valid wedding name and event date.");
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
  if (error) {
    // A missing table/schema-cache error is an environment migration problem, not invalid form input.
    if (error.code === "PGRST205" || error.code === "42P01" || /public\.weddings.*schema cache|relation .*weddings.* does not exist/i.test(error.message)) {
      throw new Error("Wedding workspace creation is temporarily unavailable because the database schema is not up to date. Ask the administrator to apply Supabase migrations 001–023 to the production project and reload the PostgREST schema cache (NOTIFY pgrst, 'reload schema'). Do not disable Row Level Security.");
    }
    if (error.code === "42501" || /row-level security/i.test(error.message)) {
      throw new Error("You do not have permission to create a wedding workspace. Confirm your account is signed in and the Supabase workspace-creation RLS policy is applied.");
    }
    throw new Error(error.message);
  }
  revalidatePath("/weddings");
  revalidatePath("/dashboard");
}

export async function createVendor(formData: FormData) {
  const weddingId = String(formData.get("wedding_id") ?? "").trim();
  const name = String(formData.get("name") ?? "").trim();
  const category = String(formData.get("category") ?? "").trim();
  const contactPerson = String(formData.get("contact_person") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  if (!weddingId || name.length < 2 || name.length > 160 || category.length > 80 || contactPerson.length > 120 || email.length > 254 || email && !isValidEmail(email) || phone.length > 30) throw new Error("Choose a wedding and enter valid vendor name, category, contact, email and phone details.");
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  let categoryId: string | null = null;
  if (category) {
    const { data: existing } = await supabase.from("categories").select("id").eq("wedding_id", weddingId).eq("name", category).eq("kind", "vendor").maybeSingle();
    if (existing) categoryId = existing.id;
    else {
      const { data: created, error: categoryError } = await supabase.from("categories").insert({ wedding_id: weddingId, name: category, kind: "vendor" }).select("id").single();
      if (categoryError) throw new Error(categoryError.message);
      categoryId = created.id;
    }
  }
  const { error } = await supabase.from("vendors").insert({
    wedding_id: weddingId, name, category_id: categoryId,
    contact_person: contactPerson || null, phone: phone || null, email: email || null,
    created_by: user.id,
  });
  if (error) throw new Error(error.message);
  revalidatePath("/vendors");
}

export async function createBooking(formData: FormData) {
  const weddingId = String(formData.get("wedding_id") ?? "");
  const vendorId = String(formData.get("vendor_id") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  const amount = Number(formData.get("amount") ?? 0);
  const bookingDate = String(formData.get("booking_date") ?? "") || null;
  const dueDate = String(formData.get("due_date") ?? "") || null;
  const notes = String(formData.get("notes") ?? "").trim();
  if (!weddingId || !vendorId || title.length < 2 || title.length > 180 || !Number.isFinite(amount) || amount <= 0 || amount > 9_000_000_000 || notes.length > 2000 || bookingDate && !isValidIsoDate(bookingDate) || dueDate && !isValidIsoDate(dueDate)) throw new Error("Please provide a vendor, booking title, valid amount, dates and notes.");
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { error } = await supabase.from("bookings").insert({ wedding_id:weddingId,vendor_id:vendorId,title,agreed_amount_paise:Math.round(amount*100),booking_date:bookingDate,due_date:dueDate,notes:notes||null,created_by:user.id });
  if (error) throw new Error(error.message);
  revalidatePath("/bookings");
}

export async function createPayment(formData: FormData) {
  const weddingId = String(formData.get("wedding_id") ?? "");
  const bookingId = String(formData.get("booking_id") ?? "");
  const amount = Number(formData.get("amount") ?? 0);
  const paidAt = String(formData.get("paid_at") ?? "") || new Date().toISOString().slice(0,10);
  const method = String(formData.get("method") ?? "upi");
  const reference = String(formData.get("reference") ?? "").trim();
  const notes = String(formData.get("notes") ?? "").trim();
  const paidBy = String(formData.get("paid_by") ?? "");
  const validDate = isValidIsoDate;
  if (!weddingId || !bookingId || !Number.isFinite(amount) || amount <= 0 || amount > 9_000_000_000) throw new Error("Select a booking and enter a valid payment amount.");
  if (!validDate(paidAt) || !isPaymentMethod(method) || reference.length > 120 || notes.length > 2000) throw new Error("Enter a valid payment date, method, reference and notes.");
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: booking } = await supabase.from("bookings").select("status").eq("id",bookingId).eq("wedding_id",weddingId).maybeSingle();
  if (!booking || (booking.status !== "booked" && booking.status !== "completed")) throw new Error("Payments can only be recorded against booked or completed agreements.");
  const payerId = paidBy || user.id;
  const { data: payerMembership } = await supabase.from("wedding_members").select("id").eq("wedding_id",weddingId).eq("user_id",payerId).maybeSingle();
  if (!payerMembership) throw new Error("The selected payer must be a member of this wedding workspace.");
  const { error } = await supabase.from("payments").insert({ wedding_id:weddingId,booking_id:bookingId,amount_paise:Math.round(amount*100),paid_at:paidAt,method,reference:reference||null,notes:notes||null,paid_by:payerId,recorded_by:user.id });
  if (error?.code === "23505") throw new Error("This transaction reference is already recorded in this wedding.");
  if (error?.message.includes("Payment exceeds the booking balance")) throw new Error("This installment is larger than the remaining booking balance.");
  if (error) throw new Error(error.message);
  revalidatePath("/payments");
  revalidatePath("/bookings");
}

export async function createExpense(formData: FormData) {
  const weddingId = String(formData.get("wedding_id") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  const amount = Number(formData.get("amount") ?? 0);
  const expenseDate = String(formData.get("expense_date") ?? "") || new Date().toISOString().slice(0,10);
  const category = String(formData.get("category") ?? "").trim();
  const method = String(formData.get("payment_method") ?? "") || null;
  const paidBy = String(formData.get("paid_by") ?? "");
  const notes = String(formData.get("notes") ?? "").trim();
  const validDate = isValidIsoDate;
  if (!weddingId || title.length < 2 || title.length > 180 || !Number.isFinite(amount) || amount < 0 || amount > 9_000_000_000) throw new Error("Enter a valid expense title and amount.");
  if (!validDate(expenseDate) || method && !["cash", "upi", "paytm", "bank_transfer", "card", "cheque", "other"].includes(method) || category.length > 80 || notes.length > 2000) throw new Error("Enter a valid expense date, payment method, category and notes.");
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  let categoryId: string | null = null;
  if (category) {
    const { data: existing } = await supabase.from("categories").select("id").eq("wedding_id",weddingId).eq("name",category).eq("kind","expense").maybeSingle();
    if (existing) categoryId = existing.id;
    else {
      const { data: created,error:categoryError } = await supabase.from("categories").insert({wedding_id:weddingId,name:category,kind:"expense"}).select("id").single();
      if (categoryError) throw new Error(categoryError.message);
      categoryId = created.id;
    }
  }
  const payerId=paidBy||user.id;const {data:payerMembership}=await supabase.from("wedding_members").select("id").eq("wedding_id",weddingId).eq("user_id",payerId).maybeSingle();if(!payerMembership)throw new Error("Expense payer must belong to this wedding.");
  const { error } = await supabase.from("expenses").insert({wedding_id:weddingId,title,amount_paise:Math.round(amount*100),expense_date:expenseDate,category_id:categoryId,payment_method:method,status:"paid",notes:notes||null,paid_by:payerId,recorded_by:user.id});
  if (error) throw new Error(error.message);
  revalidatePath("/expenses");
}

export async function createInvitation(formData: FormData) {
  const weddingId = String(formData.get("wedding_id") ?? "");
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const role = String(formData.get("role") ?? "member");
  if (!weddingId || email.length > 254 || !isValidEmail(email) || !["admin","member","viewer"].includes(role)) throw new Error("Enter a valid email and invitation role.");
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const token = randomBytes(32).toString("hex");
  const tokenHash = createHash("sha256").update(token).digest("hex");
  const { error } = await supabase.from("invitations").insert({wedding_id:weddingId,email,role,token_hash:tokenHash,expires_at:new Date(Date.now()+7*24*60*60*1000).toISOString(),created_by:user.id});
  if (error) throw new Error(error.message);
  redirect("/invitations?token="+token+"&wedding="+weddingId);
}

export async function acceptInvitation(formData: FormData) {
  const token = String(formData.get("token") ?? "");
  if (!/^[a-f0-9]{64}$/.test(token)) throw new Error("Invalid invitation token.");
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { error } = await supabase.rpc("accept_wedding_invitation",{invite_token:token});
  if (error) throw new Error(error.message);
  revalidatePath("/weddings");
  redirect("/weddings");
}

export async function archiveVendor(formData: FormData) {
  const id=String(formData.get("vendor_id")??"");
  if(!id)throw new Error("Vendor id is required.");
  const supabase=await createSupabaseServerClient();
  const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login");
  const {error}=await supabase.from("vendors").update({status:"archived"}).eq("id",id).eq("status","active");
  if(error)throw new Error(error.message);revalidatePath("/vendors");revalidatePath("/dashboard");
}

export async function cancelBooking(formData: FormData) {
  const id=String(formData.get("booking_id")??"");if(!id)throw new Error("Booking id is required.");
  const supabase=await createSupabaseServerClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login");
  const {data:booking}=await supabase.from("bookings").select("id,wedding_id").eq("id",id).maybeSingle();
  if(!booking)throw new Error("Booking not found.");
  const {count}=await supabase.from("payments").select("id",{count:"exact",head:true}).eq("booking_id",id).eq("status","posted");
  if(count&&count>0)throw new Error("Reverse posted payments before cancelling this booking.");
  const {error}=await supabase.from("bookings").update({status:"cancelled"}).eq("id",id).neq("status","cancelled");
  if(error)throw new Error(error.message);revalidatePath("/bookings");revalidatePath("/dashboard");
}

export async function reversePayment(formData: FormData) {
  const id=String(formData.get("payment_id")??"");if(!id)throw new Error("Payment id is required.");
  const supabase=await createSupabaseServerClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login");
  const {error}=await supabase.from("payments").update({status:"reversed"}).eq("id",id).eq("status","posted");
  if(error)throw new Error(error.message);revalidatePath("/payments");revalidatePath("/bookings");revalidatePath("/dashboard");
}

export async function cancelExpense(formData: FormData) {
  const id=String(formData.get("expense_id")??"");if(!id)throw new Error("Expense id is required.");
  const supabase=await createSupabaseServerClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login");
  const {error}=await supabase.from("expenses").update({status:"cancelled"}).eq("id",id).neq("status","cancelled");
  if(error)throw new Error(error.message);revalidatePath("/expenses");revalidatePath("/dashboard");
}

export async function updateWedding(formData: FormData) {
  const id=String(formData.get("wedding_id")??"");const name=String(formData.get("name")??"").trim();const eventDate=String(formData.get("event_date")??"")||null;const budget=String(formData.get("budget")??"").trim();const rupees=budget?Number(budget):null;
  if(!id||name.length<2||name.length>120||eventDate!==null&&!isValidIsoDate(eventDate)||rupees!==null&&(!Number.isFinite(rupees)||rupees<0||rupees>9_000_000_000))throw new Error("Enter a valid wedding name, event date and budget.");
  const supabase=await createSupabaseServerClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login");
  const {error}=await supabase.from("weddings").update({name,event_date:eventDate,budget_paise:rupees===null?null:Math.round(rupees*100)}).eq("id",id);
  if(error)throw new Error(error.message);revalidatePath("/weddings");revalidatePath("/dashboard");
}

export async function archiveWedding(formData: FormData) {
  const id=String(formData.get("wedding_id")??"");if(!id)throw new Error("Wedding id is required.");
  const supabase=await createSupabaseServerClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login");
  const {error}=await supabase.from("weddings").update({status:"archived"}).eq("id",id).eq("status","active");
  if(error)throw new Error(error.message);revalidatePath("/weddings");revalidatePath("/dashboard");
}

export async function updateProfile(formData: FormData) {
  const displayName=String(formData.get("display_name")??"").trim();const phone=String(formData.get("phone")??"").trim();
  if(displayName.length<2||displayName.length>100||phone.length>30)throw new Error("Enter a valid display name and phone number.");
  const supabase=await createSupabaseServerClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login");
  const {error}=await supabase.from("profiles").update({display_name:displayName,phone:phone||null}).eq("id",user.id);
  if(error)throw new Error(error.message);revalidatePath("/profile");revalidatePath("/payments");
}

export async function updateMemberRole(formData: FormData) {
  const weddingId=String(formData.get("wedding_id")??"");const memberId=String(formData.get("member_id")??"");const role=String(formData.get("role")??"");
  if(!weddingId||!memberId||!["admin","member","viewer"].includes(role))throw new Error("Choose a valid member role.");
  const supabase=await createSupabaseServerClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login");
  const {data:target}=await supabase.from("wedding_members").select("role").eq("id",memberId).eq("wedding_id",weddingId).maybeSingle();
  if(!target)throw new Error("Member not found in this wedding.");
  if(target.role==="owner")throw new Error("The workspace owner role cannot be changed here.");
  if(target.role==="admin" && role!=="admin") { const {count,error:countError}=await supabase.from("wedding_members").select("id",{count:"exact",head:true}).eq("wedding_id",weddingId).eq("role","admin"); if(countError)throw new Error(countError.message); if((count??0)<=1)throw new Error("Keep at least one administrator. Promote another member before demoting the last admin."); }
  const {error}=await supabase.from("wedding_members").update({role}).eq("id",memberId).eq("wedding_id",weddingId);
  if(error)throw new Error(error.message);revalidatePath("/members");
}

export async function removeMember(formData: FormData) {
  const weddingId=String(formData.get("wedding_id")??"");const memberId=String(formData.get("member_id")??"");
  if(!weddingId||!memberId)throw new Error("Member and wedding ids are required.");
  const supabase=await createSupabaseServerClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login");
  const {data:target}=await supabase.from("wedding_members").select("role,user_id").eq("id",memberId).eq("wedding_id",weddingId).maybeSingle();
  if(!target)throw new Error("Member not found.");
  if(target.role==="owner"||target.user_id===user.id)throw new Error("The owner cannot be removed here, and you cannot remove your own access.");
  if(target.role==="admin") { const {count,error:countError}=await supabase.from("wedding_members").select("id",{count:"exact",head:true}).eq("wedding_id",weddingId).eq("role","admin"); if(countError)throw new Error(countError.message); if((count??0)<=1)throw new Error("Keep at least one administrator. Promote another member before removing the last admin."); }
  const {error}=await supabase.from("wedding_members").delete().eq("id",memberId).eq("wedding_id",weddingId);
  if(error)throw new Error(error.message);revalidatePath("/members");
}

export async function revokeInvitation(formData: FormData) {
  const id=String(formData.get("invitation_id")??"");if(!id)throw new Error("Invitation id is required.");
  const supabase=await createSupabaseServerClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login");
  const {error}=await supabase.from("invitations").delete().eq("id",id).is("accepted_at",null);
  if(error)throw new Error(error.message);revalidatePath("/members");revalidatePath("/invitations");
}

export async function updateVendor(formData: FormData) {
  const id=String(formData.get("vendor_id")??"");const name=String(formData.get("name")??"").trim();const category=String(formData.get("category")??"").trim();const contact=String(formData.get("contact_person")??"").trim();const phone=String(formData.get("phone")??"").trim();const email=String(formData.get("email")??"").trim();
  if(!id||name.length<2||name.length>160||category.length>80||contact.length>120||email.length>254||email&&!isValidEmail(email)||phone.length>30)throw new Error("Enter valid vendor details.");
  const supabase=await createSupabaseServerClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login");
  const {data:vendor}=await supabase.from("vendors").select("wedding_id").eq("id",id).maybeSingle();if(!vendor)throw new Error("Vendor not found.");
  let categoryId:string|null=null;
  if(category){const {data:existing}=await supabase.from("categories").select("id").eq("wedding_id",vendor.wedding_id).eq("name",category).eq("kind","vendor").maybeSingle();if(existing)categoryId=existing.id;else{const {data:created,error:categoryError}=await supabase.from("categories").insert({wedding_id:vendor.wedding_id,name:category,kind:"vendor"}).select("id").single();if(categoryError)throw new Error(categoryError.message);categoryId=created.id;}}
  const {error}=await supabase.from("vendors").update({name,category_id:categoryId,contact_person:contact||null,phone:phone||null,email:email||null}).eq("id",id);
  if(error)throw new Error(error.message);revalidatePath("/vendors");revalidatePath("/dashboard");
}

export async function updateBooking(formData: FormData) {
  const id=String(formData.get("booking_id")??"");const title=String(formData.get("title")??"").trim();const amount=Number(formData.get("amount")??0);const bookingDate=String(formData.get("booking_date")??"")||null;const dueDate=String(formData.get("due_date")??"")||null;const notes=String(formData.get("notes")??"").trim();const status=String(formData.get("status")??"booked");
  if(!id||title.length<2||title.length>180||!Number.isFinite(amount)||amount<=0||amount>9_000_000_000||!["draft","booked","completed","cancelled"].includes(status)||bookingDate!==null&&!isValidIsoDate(bookingDate)||dueDate!==null&&!isValidIsoDate(dueDate)||notes.length>2000)throw new Error("Enter valid booking details, dates and notes.");
  const supabase=await createSupabaseServerClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login");
  const {data:booking}=await supabase.from("bookings").select("wedding_id").eq("id",id).maybeSingle();if(!booking)throw new Error("Booking not found.");
  const {data:payments,error:paymentsError}=await supabase.from("payments").select("amount_paise").eq("booking_id",id).eq("status","posted");if(paymentsError)throw new Error(paymentsError.message);const paid=(payments??[]).reduce((s,p)=>s+p.amount_paise,0);if(Math.round(amount*100)<paid)throw new Error("Booking total cannot be lower than posted payments. Reverse or reconcile payments first.");
  if((status==="cancelled"||status==="draft")&&paid>0)throw new Error("Reverse posted payments before cancelling or returning this booking to draft.");
  const {error}=await supabase.from("bookings").update({title,agreed_amount_paise:Math.round(amount*100),booking_date:bookingDate,due_date:dueDate,status,notes:notes||null}).eq("id",id);
  if(error)throw new Error(error.message);revalidatePath("/bookings");revalidatePath("/dashboard");
}

export async function updatePayment(formData: FormData) {
  const id=String(formData.get("payment_id")??"");const amount=Number(formData.get("amount")??0);const paidAt=String(formData.get("paid_at")??"");const method=String(formData.get("method")??"");const reference=String(formData.get("reference")??"").trim();const notes=String(formData.get("notes")??"").trim();const paidBy=String(formData.get("paid_by")??"");
  if(!id||!Number.isFinite(amount)||amount<=0||amount>9_000_000_000||!isValidIsoDate(paidAt)||!isPaymentMethod(method)||reference.length>120||notes.length>2000)throw new Error("Enter valid payment details.");
  const supabase=await createSupabaseServerClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login");
  const {data:payment}=await supabase.from("payments").select("wedding_id,status").eq("id",id).maybeSingle();if(!payment)throw new Error("Payment not found.");if(payment.status!=="posted")throw new Error("Only posted payments can be edited; reverse records are retained.");
  const payerId=paidBy||user.id;const {data:member}=await supabase.from("wedding_members").select("id").eq("wedding_id",payment.wedding_id).eq("user_id",payerId).maybeSingle();if(!member)throw new Error("Payer must belong to this wedding.");
  const {error}=await supabase.from("payments").update({amount_paise:Math.round(amount*100),paid_at:paidAt,method,reference:reference||null,notes:notes||null,paid_by:payerId}).eq("id",id);
  if(error?.code==="23505")throw new Error("This transaction reference is already recorded in this wedding.");if(error?.message.includes("Payment exceeds the booking balance"))throw new Error("This installment is larger than the remaining booking balance.");if(error)throw new Error(error.message);revalidatePath("/payments");revalidatePath("/dashboard");
}

export async function updateExpense(formData: FormData) {
  const id=String(formData.get("expense_id")??"");const title=String(formData.get("title")??"").trim();const amount=Number(formData.get("amount")??0);const date=String(formData.get("expense_date")??"");const category=String(formData.get("category")??"").trim();const method=String(formData.get("payment_method")??"")||null;const notes=String(formData.get("notes")??"").trim();
  if(!id||title.length<2||title.length>180||!Number.isFinite(amount)||amount<0||amount>9_000_000_000||!isValidIsoDate(date)||method&&!isPaymentMethod(method)||category.length>80||notes.length>2000)throw new Error("Enter valid expense details.");
  const supabase=await createSupabaseServerClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login");
  const {data:expense}=await supabase.from("expenses").select("wedding_id,status").eq("id",id).maybeSingle();if(!expense)throw new Error("Expense not found.");if(expense.status==="cancelled")throw new Error("Cancelled expenses are read-only.");
  let categoryId:string|null=null;if(category){const {data:existing}=await supabase.from("categories").select("id").eq("wedding_id",expense.wedding_id).eq("name",category).eq("kind","expense").maybeSingle();if(existing)categoryId=existing.id;else{const {data:created,error:categoryError}=await supabase.from("categories").insert({wedding_id:expense.wedding_id,name:category,kind:"expense"}).select("id").single();if(categoryError)throw new Error(categoryError.message);categoryId=created.id;}}
  const {error}=await supabase.from("expenses").update({title,amount_paise:Math.round(amount*100),expense_date:date,category_id:categoryId,payment_method:method,notes:notes||null}).eq("id",id);
  if(error)throw new Error(error.message);revalidatePath("/expenses");revalidatePath("/dashboard");
}

export async function deleteAttachment(formData: FormData) {
  const id=String(formData.get("attachment_id")??"");if(!id)throw new Error("Attachment id is required.");
  const supabase=await createSupabaseServerClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login");
  const {data:attachment}=await supabase.from("attachments").select("id,wedding_id,storage_path").eq("id",id).maybeSingle();if(!attachment)throw new Error("Attachment not found.");
  const {data:membership}=await supabase.from("wedding_members").select("role").eq("wedding_id",attachment.wedding_id).eq("user_id",user.id).maybeSingle();
  if(!membership||!["owner","admin"].includes(membership.role))throw new Error("Only workspace admins can delete stored documents.");
  const {error:storageError}=await supabase.storage.from("wedding-documents").remove([attachment.storage_path]);if(storageError)throw new Error(storageError.message);
  const {error}=await supabase.from("attachments").delete().eq("id",id);if(error)throw new Error(error.message);
  revalidatePath("/documents");revalidatePath("/activity");
}

export async function transferWeddingOwner(formData: FormData) {
  const weddingId=String(formData.get("wedding_id")??"");const memberId=String(formData.get("member_id")??"");
  if(!weddingId||!memberId)throw new Error("Choose a wedding member to receive ownership.");
  const supabase=await createSupabaseServerClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login");
  const {error}=await supabase.rpc("transfer_wedding_owner",{target_member_id:memberId,target_wedding_id:weddingId});
  if(error)throw new Error(error.message);revalidatePath("/weddings");revalidatePath("/members");revalidatePath("/dashboard");
}


export async function updateAttachmentDescription(formData: FormData) {
  const id=String(formData.get("attachment_id")??"");const description=String(formData.get("description")??"").trim();
  if(!id||description.length>300)throw new Error("Choose an attachment and enter a description up to 300 characters.");
  const supabase=await createSupabaseServerClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login");
  const {data:attachment}=await supabase.from("attachments").select("id,wedding_id").eq("id",id).maybeSingle();if(!attachment)throw new Error("Attachment not found.");
  const {data:membership}=await supabase.from("wedding_members").select("role").eq("wedding_id",attachment.wedding_id).eq("user_id",user.id).maybeSingle();
  if(!membership||!["owner","admin"].includes(membership.role))throw new Error("Only workspace admins can edit attachment metadata.");
  const {error}=await supabase.from("attachments").update({description:description||null}).eq("id",id);
  if(error)throw new Error(error.message);revalidatePath("/documents");revalidatePath("/activity");
}
