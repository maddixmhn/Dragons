import { createServer } from "node:http";
import { createReadStream, existsSync, statSync, mkdirSync } from "node:fs";
import { join, resolve, extname, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { DatabaseSync } from "node:sqlite";
import { catalog } from "../src/catalog.mjs";
const project=fileURLToPath(new URL("../",import.meta.url));
const types={".html":"text/html; charset=utf-8",".css":"text/css; charset=utf-8",".js":"application/javascript; charset=utf-8",".json":"application/json; charset=utf-8"};
const security={"X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer","Content-Security-Policy":"default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'","X-Frame-Options":"DENY"};
export function database(path){
 const db=new DatabaseSync(path);
 db.exec("PRAGMA foreign_keys=ON; CREATE TABLE IF NOT EXISTS template (slug TEXT PRIMARY KEY, dragon TEXT NOT NULL, category TEXT NOT NULL, title TEXT NOT NULL);");
 const insert=db.prepare("INSERT INTO template(slug,dragon,category,title) VALUES(?,?,?,?) ON CONFLICT(slug) DO UPDATE SET dragon=excluded.dragon,category=excluded.category,title=excluded.title");
 db.exec("BEGIN");
 try{for(const d of catalog)insert.run(d.slug,d.dragon,d.category,d.title);db.exec("COMMIT")}catch(e){db.exec("ROLLBACK");throw e}
 return db;
}
function json(res,status,body){res.writeHead(status,{"Content-Type":types[".json"],"Cache-Control":"no-store",...security});res.end(JSON.stringify(body))}
export function app({db,dist=join(project,"dist")}){
 const query=db.prepare("SELECT slug,dragon,category,title FROM template ORDER BY slug");
 const one=db.prepare("SELECT slug,dragon,category,title FROM template WHERE slug=?");
 return createServer((req,res)=>{
  if(!["GET","HEAD"].includes(req.method)){res.setHeader("Allow","GET, HEAD");return json(res,405,{error:"method_not_allowed"})}
  let pathname;try{pathname=decodeURIComponent(new URL(req.url,"http://localhost").pathname)}catch{return json(res,400,{error:"invalid_url"})}
  if(pathname.includes("\0")||pathname.includes("\\")||pathname.split("/").includes(".."))return json(res,400,{error:"invalid_path"});
  if(pathname==="/api/health")return json(res,200,{status:"ok",database:"sqlite",templates:query.all().length});
  if(pathname==="/api/templates")return json(res,200,query.all());
  if(pathname.startsWith("/api/templates/")){const row=one.get(pathname.slice("/api/templates/".length));return json(res,row?200:404,row??{error:"not_found"})}
  if(pathname.startsWith("/api/"))return json(res,404,{error:"not_found"});
  let candidate=resolve(dist,"."+pathname);
  const base=resolve(dist);
  if(candidate!==base&&!candidate.startsWith(base+sep))return json(res,403,{error:"forbidden"});
  if(existsSync(candidate)&&statSync(candidate).isDirectory())candidate=join(candidate,"index.html");
  let status=200;if(!existsSync(candidate)||!statSync(candidate).isFile()){status=404;candidate=join(dist,"404.html")}
  if(!existsSync(candidate))return json(res,503,{error:"build_first"});
  res.writeHead(status,{"Content-Type":types[extname(candidate)]??"application/octet-stream",...security});
  if(req.method==="HEAD")return res.end();
  createReadStream(candidate).pipe(res);
 });
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 mkdirSync(join(project,"data"),{recursive:true});const db=database(join(project,"data","dragons.sqlite"));
 const port=Number(process.env.PORT??3000);if(!Number.isInteger(port)||port<1||port>65535)throw Error("Invalid PORT");
 const server=app({db});server.listen(port,"127.0.0.1",()=>console.log(`ARX Studio: http://127.0.0.1:${port} (SQLite, read-only API)`));
 const stop=()=>server.close(()=>db.close());process.on("SIGINT",stop);process.on("SIGTERM",stop);
}
