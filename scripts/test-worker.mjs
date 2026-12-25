import { readdir } from "node:fs/promises";
import { Miniflare, convertV4MiniflareOptions } from "miniflare";
import { fileURLToPath } from "node:url";

export async function renderWorker() {
  const root = fileURLToPath(new URL("../dist/server/",import.meta.url));
  const files = await readdir(root,{recursive:true});
  const modules = ["index.js", ...files.filter(f => f !== "index.js" && f.endsWith(".js"))].map(file => ({ type:"ESModule",path:root+file }));
  const mf = new Miniflare(convertV4MiniflareOptions({
    workers:[{
      name:"renata-site", modules,
      modulesRoot:root,
      compatibilityDate:"2026-09-01", compatibilityFlags:["nodejs_compat"],
      serviceBindings:{ ASSETS:async()=>new Response("Not found",{status:404}) },
      outboundService:async()=>new Response(null,{status:403}),
    }],
  }));
  try {
    const response=await mf.dispatchFetch("http://localhost/",{headers:{Accept:"text/html"}});
    return {status:response.status,headers:response.headers,html:await response.text()};
  } finally {
    await mf.dispose();
  }
}
