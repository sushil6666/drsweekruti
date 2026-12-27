// Locks a built page so that it opens only with a private link.  Run: node make-private-demo.mjs <page.html> <output folder> [code]
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { webcrypto as c } from "node:crypto";
const [page, out, given] = process.argv.slice(2);
const abc = "abcdefghjkmnpqrstuvwxyz23456789";
const code = given || [0, 1, 2].map(() => [...c.getRandomValues(new Uint8Array(4))].map(b => abc[b % abc.length]).join("")).join("-");
const salt = c.getRandomValues(new Uint8Array(16)), iv = c.getRandomValues(new Uint8Array(12));
const base = await c.subtle.importKey("raw", new TextEncoder().encode(code), "PBKDF2", false, ["deriveKey"]);
const key = await c.subtle.deriveKey({ name: "PBKDF2", hash: "SHA-256", salt, iterations: 300000 }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt"]);
const data = await c.subtle.encrypt({ name: "AES-GCM", iv }, key, readFileSync(page));
const b64 = u => Buffer.from(u).toString("base64");
mkdirSync(out, { recursive: true });
writeFileSync(out + "/index.html", `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow"><title>Website sample</title>
<style>body{margin:0;min-height:100vh;display:grid;place-content:center;font:18px/1.5 "Segoe UI",system-ui,sans-serif;background:#e3f0f0;color:#10292c;padding:24px}form{display:none;max-width:22em}h1{font-size:26px;margin:0 0 6px}label{display:block;margin:0 0 14px}input,button{font:inherit;height:48px;border-radius:8px;border:1.5px solid #0c7573;padding:0 14px;box-sizing:border-box;width:100%}button{background:#0c7573;color:#fff;font-weight:600;margin-top:10px;cursor:pointer}#e{color:#a3172b;min-height:1.5em;margin:10px 0 0}</style></head>
<body><p id="w">Opening the website sample</p><form id="f"><h1>Private website sample</h1><label for="c">Open the full link you were sent, or type the code here.</label><input id="c" autocomplete="off" autocapitalize="none"><button>Open the sample</button><p id="e" role="alert"></p></form>
<script>
(()=>{const S="${b64(salt)}",I="${b64(iv)}",D="${b64(data)}",$=i=>document.getElementById(i),un=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0));
let kept="";try{kept=sessionStorage.getItem("code")||""}catch(e){}
async function open_(code){
  const b=await crypto.subtle.importKey("raw",new TextEncoder().encode(code),"PBKDF2",false,["deriveKey"]);
  const k=await crypto.subtle.deriveKey({name:"PBKDF2",hash:"SHA-256",salt:un(S),iterations:300000},b,{name:"AES-GCM",length:256},false,["decrypt"]);
  const h=new TextDecoder().decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:un(I)},k,un(D)));
  try{sessionStorage.setItem("code",code)}catch(e){}
  document.open();document.write(h);document.close();
}
function ask(m){$("w").style.display="none";$("f").style.display="block";$("e").textContent=m||""}
const first=(location.hash.match(/^#k=(.+)/)||[])[1]||kept;
if(first)open_(decodeURIComponent(first)).catch(()=>ask("This link is not complete. Open the full link again, or type the code."));else ask();
$("f").onsubmit=e=>{e.preventDefault();open_($("c").value.trim().toLowerCase()).catch(()=>ask("That code did not work. Check it and try again."))};})();
</script></body></html>`);
writeFileSync(out + "/_headers", "/*\n  X-Robots-Tag: noindex, nofollow\n  Referrer-Policy: no-referrer\n  X-Content-Type-Options: nosniff\n  X-Frame-Options: DENY\n  Cache-Control: no-store\n");
console.log("Private link ending: /#k=" + code);
