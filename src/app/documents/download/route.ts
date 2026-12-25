import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const url=new URL(request.url);const id=url.searchParams.get("id");const preview=url.searchParams.get("preview")==="1";
  if(!id)return NextResponse.json({error:"Attachment id is required."},{status:400});
  const supabase=await createSupabaseServerClient();const {data:{user}}=await supabase.auth.getUser();
  if(!user)return NextResponse.redirect(new URL("/login",url.origin));
  const {data:attachment,error}=await supabase.from("attachments").select("storage_path,original_filename,mime_type").eq("id",id).maybeSingle();
  if(error||!attachment)return NextResponse.json({error:"Attachment not found or access denied."},{status:404});
  if(preview&&!["application/pdf","image/jpeg","image/png","image/webp"].includes(attachment.mime_type))return NextResponse.json({error:"Preview is available for PDF and supported image files only."},{status:415});
  const {data:signed,error:storageError}=await supabase.storage.from("wedding-documents").createSignedUrl(attachment.storage_path,60,preview?{}:{download:attachment.original_filename});
  if(storageError||!signed)return NextResponse.json({error:"Could not create a secure download link."},{status:500});
  return NextResponse.redirect(signed.signedUrl);
}
