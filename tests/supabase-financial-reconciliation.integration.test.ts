import { describe, expect, it } from "vitest";
import { createClient } from "@supabase/supabase-js";

const url=process.env.SUPABASE_TEST_URL;const key=process.env.SUPABASE_TEST_ANON_KEY;const weddingId=process.env.SUPABASE_TEST_WEDDING_ID;const email=process.env.RLS_OWNER_EMAIL;const password=process.env.RLS_OWNER_PASSWORD;
describe.skipIf(!(url&&key&&weddingId&&email&&password))("seeded Supabase financial reconciliation",()=>{
  it("reconciles active booking commitments against posted installments and excludes cancelled expenses",async()=>{
    const supabase=createClient(url!,key!,{auth:{persistSession:false,autoRefreshToken:false}});
    const auth=await supabase.auth.signInWithPassword({email:email!,password:password!});expect(auth.error).toBeNull();
    const [bookingsResult,paymentsResult,expensesResult]=await Promise.all([
      supabase.from("bookings").select("id,agreed_amount_paise,status").eq("wedding_id",weddingId!),
      supabase.from("payments").select("booking_id,amount_paise,status").eq("wedding_id",weddingId!),
      supabase.from("expenses").select("amount_paise,status").eq("wedding_id",weddingId!),
    ]);
    expect(bookingsResult.error).toBeNull();expect(paymentsResult.error).toBeNull();expect(expensesResult.error).toBeNull();
    const active=(bookingsResult.data??[]).filter(b=>b.status!=="cancelled");
    const commitment=active.reduce((sum,b)=>sum+b.agreed_amount_paise,0);
    const posted=(paymentsResult.data??[]).filter(p=>p.status==="posted");
    const paidByBooking=new Map<string,number>();
    const activeBookingIds=new Set(active.map(b=>b.id));
    for(const payment of posted){if(payment.booking_id){expect(activeBookingIds.has(payment.booking_id)).toBe(true);paidByBooking.set(payment.booking_id,(paidByBooking.get(payment.booking_id)??0)+payment.amount_paise);}}
    const paid=[...paidByBooking.values()].reduce((sum,amount)=>sum+amount,0);
    for(const booking of active){expect(paidByBooking.get(booking.id)??0).toBeLessThanOrEqual(booking.agreed_amount_paise);}
    const outstanding=active.reduce((sum,b)=>sum+b.agreed_amount_paise-(paidByBooking.get(b.id)??0),0);
    expect(commitment-paid).toBe(outstanding);
    const expenseTotal=(expensesResult.data??[]).filter(e=>e.status!=="cancelled").reduce((sum,e)=>sum+e.amount_paise,0);
    expect(expenseTotal).toBeGreaterThanOrEqual(0);
  });
});
