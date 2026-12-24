import Link from "next/link";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { updateVendor } from "@/app/actions";

export default async function EditVendorPage({searchParams}:{searchParams:Promise<{id?:string}>}){
 const params=await searchParams;const supabase=await createSupabaseServerClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login");
 const {data:vendor}=params.id?await supabase.from("vendors").select("id,wedding_id,name,contact_person,phone,email,category:categories(name)").eq("id",params.id).maybeSingle():{data:null};
 if(!vendor)return <main className="workspace-page"><div className="workspace-content"><h1>Vendor not found</h1><Link href="/vendors">Back to vendors</Link></div></main>;
 return <main className="workspace-page"><header className="workspace-header"><Link className="brand" href="/"><span className="brand-mark">w</span><span>wedledger<span className="brand-dot">.</span></span></Link><nav className="workspace-nav"><Link href={"/vendors?wedding="+vendor.wedding_id}>Vendors</Link><Link href={"/dashboard?wedding="+vendor.wedding_id}>Dashboard</Link><form action="/logout" method="post"><button className="secondary-button">Sign out</button></form></nav></header><div className="workspace-content"><p className="eyebrow">VENDOR DETAILS</p><h1>Edit {vendor.name}</h1><section className="create-wedding"><form action={updateVendor}><input type="hidden" name="vendor_id" value={vendor.id}/><label>Vendor name<input name="name" defaultValue={vendor.name} required minLength={2} maxLength={160}/></label><label>Category<input name="category" defaultValue={(vendor.category as unknown as {name:string}|null)?.name??""}/></label><label>Contact person<input name="contact_person" defaultValue={vendor.contact_person??""}/></label><div className="form-row"><label>Phone<input name="phone" type="tel" defaultValue={vendor.phone??""} maxLength={30}/></label><label>Email<input name="email" type="email" defaultValue={vendor.email??""}/></label></div><button className="primary-button">Save vendor</button></form></section></div></main>;
}
