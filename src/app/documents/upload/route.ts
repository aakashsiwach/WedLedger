import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const MIME_EXTENSIONS: Record<string, string> = {
  "application/pdf": "pdf",
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

function hasExpectedSignature(type: string, bytes: Uint8Array): boolean {
  if (type === "application/pdf") return new TextDecoder().decode(bytes.slice(0, 5)) === "%PDF-";
  if (type === "image/jpeg") return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (type === "image/png") return [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every((value, index) => bytes[index] === value);
  if (type === "image/webp") return new TextDecoder().decode(bytes.slice(0, 4)) === "RIFF" && new TextDecoder().decode(bytes.slice(8, 12)) === "WEBP";
  return false;
}

export async function POST(request: Request) {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Sign in before uploading documents." }, { status: 401 });

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid upload request." }, { status: 400 });
  }

  const file = form.get("file");
  const weddingId = String(form.get("wedding_id") ?? "");
  const targetId = String(form.get("target_id") ?? "");
  const targetKind = String(form.get("target_kind") ?? "");
  const description = String(form.get("description") ?? "").trim();

  if (!(file instanceof File) || !weddingId || !targetId || !["vendor", "booking", "payment", "expense"].includes(targetKind) || description.length > 300) {
    return NextResponse.json({ error: "Choose a valid file, wedding record and description." }, { status: 400 });
  }
  const extension = MIME_EXTENSIONS[file.type];
  if (!extension || file.size <= 0 || file.size > MAX_FILE_SIZE) {
    return NextResponse.json({ error: "Only non-empty PDF, JPG, PNG or WebP files up to 10 MB are supported." }, { status: 415 });
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!hasExpectedSignature(file.type, bytes)) {
    return NextResponse.json({ error: "The file contents do not match the selected file type." }, { status: 415 });
  }

  const storagePath = weddingId + "/" + randomUUID() + "." + extension;
  const { error: uploadError } = await supabase.storage.from("wedding-documents").upload(storagePath, bytes, {
    contentType: file.type,
    upsert: false,
  });
  if (uploadError) {
    return NextResponse.json({ error: uploadError.message }, { status: 400 });
  }

  const row: Record<string, string | number> = {
    wedding_id: weddingId,
    storage_path: storagePath,
    original_filename: file.name.replace(/[\u0000-\u001f\u007f]/g, "").slice(0, 255) || "document." + extension,
    mime_type: file.type,
    size_bytes: file.size,
    description,
    uploaded_by: user.id,
  };
  row[targetKind + "_id"] = targetId;

  const { error: metadataError } = await supabase.from("attachments").insert(row);
  if (metadataError) {
    const { error: cleanupError } = await supabase.storage.from("wedding-documents").remove([storagePath]);
    if (cleanupError) {
      return NextResponse.json({ error: "Attachment metadata failed and uploaded object cleanup failed. An administrator must run the storage orphan cleanup." }, { status: 500 });
    }
    return NextResponse.json({ error: metadataError.message }, { status: 400 });
  }

  return NextResponse.json({ success: true }, { status: 201 });
}
