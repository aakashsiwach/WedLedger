"use client";
export function CopyInvitation({url}:{url:string}) {
 return <button className="secondary-button" type="button" onClick={async()=>{await navigator.clipboard.writeText(url);}}>Copy invite link</button>;
}
