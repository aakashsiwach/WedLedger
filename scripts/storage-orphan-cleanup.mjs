import { createClient } from "@supabase/supabase-js";

const url=process.env.NEXT_PUBLIC_SUPABASE_URL??process.env.SUPABASE_URL;
const serviceKey=process.env.SUPABASE_SERVICE_ROLE_KEY;
const deleteMode=process.argv.includes("--delete");
const confirmed=process.argv.includes("--confirm");
const graceDays=Number.parseInt(process.env.ORPHAN_GRACE_DAYS??"7",10);
if(!url||!serviceKey){console.error("Set SUPABASE_URL and server-only SUPABASE_SERVICE_ROLE_KEY in a secure operator shell.");process.exit(2);}
if(!Number.isFinite(graceDays)||graceDays<7){console.error("ORPHAN_GRACE_DAYS must be at least 7.");process.exit(2);}
if(deleteMode&&!confirmed){console.error("Deletion requires both --delete and --confirm. Dry-run is the default.");process.exit(2);}
const supabase=createClient(url,serviceKey,{auth:{persistSession:false,autoRefreshToken:false}});
const attachmentPaths=new Set<string>();
for(let offset=0;;offset+=1000){
  const {data,error}=await supabase.from("attachments").select("storage_path").range(offset,offset+999);
  if(error){console.error("Could not read attachment inventory:",error.message);process.exit(1);}
  for(const row of data??[])attachmentPaths.add(row.storage_path);
  if(!data||data.length<1000)break;
}
const folders=[];
for(let offset=0;;offset+=1000){
  const {data,error}=await supabase.storage.from("wedding-documents").list("",{limit:1000,offset});
  if(error){console.error("Could not list private storage:",error.message);process.exit(1);}
  folders.push(...(data??[]).filter(item=>item.id===null));
  if(!data||data.length<1000)break;
}
const cutoff=Date.now()-graceDays*24*60*60*1000;
const orphanPaths=[];
for(const folder of folders){
  for(let offset=0;;offset+=1000){
    const {data,error}=await supabase.storage.from("wedding-documents").list(folder.name,{limit:1000,offset});
    if(error){console.error("Could not list wedding folder",folder.name,error.message);process.exit(1);}
    for(const object of data??[]){
      if(object.id===null)continue;
      const path=folder.name+"/"+object.name;
      if(attachmentPaths.has(path))continue;
      const createdAt=object.created_at?Date.parse(object.created_at):NaN;
      if(Number.isFinite(createdAt)&&createdAt<cutoff)orphanPaths.push(path);
    }
    if(!data||data.length<1000)break;
  }
}
console.log(`Storage inventory: ${attachmentPaths.size} attachment records; ${orphanPaths.length} orphan candidate(s) older than ${graceDays} days.`);
for(const path of orphanPaths)console.log((deleteMode?"DELETE ":"DRY-RUN ")+path);
if(deleteMode){
  for(let index=0;index<orphanPaths.length;index+=100){
    const {error}=await supabase.storage.from("wedding-documents").remove(orphanPaths.slice(index,index+100));
    if(error){console.error("Cleanup failed:",error.message);process.exit(1);}
  }
  console.log("Orphan candidates deleted. Re-run inventory and verify all attachment rows still have objects.");
}else console.log("Dry-run only. Review candidates with an admin and repeat with --delete --confirm to remove.");
