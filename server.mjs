import { createServer } from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { readFile, mkdir, stat } from 'node:fs/promises';
import { dirname, extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.PORT ?? 3000);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid PORT');
const dataDir = resolve(process.env.COMPASS_DATA_DIR ?? resolve(root, 'data'));
await mkdir(dataDir, { recursive: true, mode: 0o700 });
const db = new DatabaseSync(resolve(dataDir, 'universities.sqlite'));
db.exec('PRAGMA journal_mode = WAL; CREATE TABLE IF NOT EXISTS workspace (id INTEGER PRIMARY KEY CHECK (id = 1), records TEXT NOT NULL, updated_at INTEGER NOT NULL)');
const initial = JSON.parse(await readFile(resolve(root, 'lib/seed.json'), 'utf8'));
db.prepare('INSERT OR IGNORE INTO workspace VALUES (1, ?, ?)').run(JSON.stringify(initial), Date.now());
const load = db.prepare('SELECT records FROM workspace WHERE id = 1');
const save = db.prepare('UPDATE workspace SET records = ?, updated_at = ? WHERE id = 1');

const statuses = new Set(['Review','Priority','Keep','Maybe','Applied','Admitted','Removed']);
const textFields = ['id','name','city','country','program','field','rank','tuition','scholarship','funding','eligibility','exams','details','status','url','notes'];
const valid = u => u && typeof u === 'object' &&
  textFields.every(k => typeof u[k] === 'string' && u[k].length <= 12000) &&
  Boolean(u.id && u.name.trim() && u.program.trim() && u.country.trim()) &&
  Number.isFinite(u.difficulty) && u.difficulty >= 1 && u.difficulty <= 10 &&
  Number.isFinite(u.cost) && u.cost >= -1 && statuses.has(u.status);
const json = (res, code, payload) => {
  res.writeHead(code, {'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
  res.end(JSON.stringify(payload));
};
const types = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.json':'application/json; charset=utf-8','.png':'image/png','.ico':'image/x-icon'};
const dist = resolve(root, 'dist');

const server = createServer(async (req,res) => {
 try {
  const host = req.headers.host;
  // A local workspace, never intended as a public or network-accessible server.
  if (!['localhost:'+port,'127.0.0.1:'+port].includes(host)) return json(res,403,{error:'Use http://localhost:'+port});
  const url = new URL(req.url, 'http://localhost:'+port);
  if (url.pathname === '/api/universities') {
   if (req.method === 'GET') return json(res,200,{records:JSON.parse(load.get().records)});
   if (req.method !== 'PUT') return json(res,405,{error:'Method not allowed'});
   const origin = req.headers.origin;
   if (origin && !['http://localhost:'+port,'http://127.0.0.1:'+port,'http://127.0.0.1:5173','http://localhost:5173'].includes(origin))
      return json(res,403,{error:'Origin not allowed'});
   if (!req.headers['content-type']?.startsWith('application/json')) return json(res,415,{error:'JSON required'});
   const chunks=[]; let bytes=0;
   for await (const chunk of req) {
     bytes += chunk.length;
     if (bytes > 1_500_000) return json(res,413,{error:'The tracker exceeds its storage limit.'});
     chunks.push(chunk);
   }
   let data;
   try { data=JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch { return json(res,400,{error:'Invalid JSON.'}); }
   const records=data?.records;
   if (!Array.isArray(records)||records.length>600||!records.every(valid)||new Set(records.map(x=>x.id)).size!==records.length)
     return json(res,400,{error:'Invalid university records.'});
   const serialized=JSON.stringify(records);
   if (serialized.length>1_000_000) return json(res,413,{error:'The tracker exceeds its storage limit.'});
   const updatedAt=Date.now();
   save.run(serialized,updatedAt);
   return json(res,200,{ok:true,updatedAt});
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') return json(res,405,{error:'Method not allowed'});
  const relative = url.pathname === '/' ? 'index.html' : decodeURIComponent(url.pathname.slice(1));
  const file=resolve(dist,relative);
  if (file!==dist && !file.startsWith(dist+sep)) return json(res,403,{error:'Forbidden'});
  let info;
  try { info = await stat(file); } catch { return json(res,404,{error:'Not found'}); }
  if (!info.isFile()) return json(res,404,{error:'Not found'});
  const buf=await readFile(file);
  res.writeHead(200,{'Content-Type':types[extname(file)]??'application/octet-stream','Content-Length':buf.length,'X-Content-Type-Options':'nosniff','Cache-Control':relative==='index.html'?'no-cache':'public, max-age=3600'});
  res.end(req.method==='HEAD'?undefined:buf);
 } catch (e) {
  console.error(e);
  if (!res.headersSent) json(res,500,{error:'The local application encountered an error.'});
  else res.end();
 }
});
server.on('error', e => {console.error(e.code==='EADDRINUSE'?'Port '+port+' is busy. Stop the other server or choose a different PORT.':e); process.exitCode=1; db.close();});
server.listen(port,'127.0.0.1',() => {
 console.log('Master’s Compass is ready!');
 console.log('Open http://127.0.0.1:'+port+' in your browser.');
 console.log('Database: '+resolve(dataDir,'universities.sqlite'));
 console.log('Press Ctrl+C to stop.');
});
for (const signal of ['SIGINT','SIGTERM']) process.on(signal,()=>server.close(()=>{db.close();process.exit(0)}));
