import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

function csvCell(value:unknown) {
  let text=String(value??"");
  // Prevent spreadsheet formula execution in exported user-controlled fields.
  if(/^[=+@-]/.test(text))text="'"+text;
  return '"'+text.replace(/"/g,'""')+'"';
}
function csvRow(values:unknown[]){return values.map(csvCell).join(",");}

export async function GET(request:Request){
 const url=new URL(request.url);const weddingId=url.searchParams.get("wedding");
 if(!weddingId)return NextResponse.json({error:"Wedding id is required."},{status:400});
 const supabase=await createSupabaseServerClient();const {data:{user}}=await supabase.auth.getUser();
 if(!user)return NextResponse.redirect(new URL("/login",url.origin));
 const {data:wedding}=await supabase.from("weddings").select("id,name").eq("id",weddingId).maybeSingle();
 if(!wedding)return NextResponse.json({error:"Wedding not found or access denied."},{status:404});
 const [vendors,bookings,payments,expenses]=await Promise.all([
  supabase.from("vendors").select("id,name,contact_person,phone,email,status").eq("wedding_id",weddingId),
  supabase.from("bookings").select("id,title,vendor_id,agreed_amount_paise,booking_date,due_date,status").eq("wedding_id",weddingId),
  supabase.from("payments").select("id,booking_id,amount_paise,paid_at,method,reference,status,paid_by,recorded_by").eq("wedding_id",weddingId),
  supabase.from("expenses").select("id,title,amount_paise,expense_date,payment_method,status,notes").eq("wedding_id",weddingId),
 ]);
 const lines=[csvRow(["Report","WedLedger wedding export"]),csvRow(["Wedding",wedding.name]),"",csvRow(["VENDORS"]),csvRow(["ID","Name","Contact","Phone","Email","Status"]),...(vendors.data??[]).map(v=>csvRow([v.id,v.name,v.contact_person,v.phone,v.email,v.status])),"",csvRow(["BOOKINGS"]),csvRow(["ID","Title","Vendor ID","Agreed INR","Booking date","Due date","Status"]),...(bookings.data??[]).map(b=>csvRow([b.id,b.title,b.vendor_id,(b.agreed_amount_paise/100).toFixed(2),b.booking_date,b.due_date,b.status])),"",csvRow(["PAYMENTS"]),csvRow(["ID","Booking ID","Amount INR","Paid date","Method","Reference","Status","Paid by user ID","Recorded by user ID"]),...(payments.data??[]).map(p=>csvRow([p.id,p.booking_id,(p.amount_paise/100).toFixed(2),p.paid_at,p.method,p.reference,p.status,p.paid_by,p.recorded_by])),"",csvRow(["EXPENSES"]),csvRow(["ID","Title","Amount INR","Date","Method","Status","Notes"]),...(expenses.data??[]).map(e=>csvRow([e.id,e.title,(e.amount_paise/100).toFixed(2),e.expense_date,e.payment_method,e.status,e.notes]))];
 return new NextResponse(lines.join("\r\n"),{headers:{"Content-Type":"text/csv; charset=utf-8","Content-Disposition":'attachment; filename="wedledger-'+weddingId+'-report.csv"',"Cache-Control":"private, no-store"}});
}
