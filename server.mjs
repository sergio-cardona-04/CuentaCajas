import http from 'node:http';
import {readFileSync} from 'node:fs';
import {randomUUID} from 'node:crypto';
const version=readFileSync(new URL('version.txt',import.meta.url),'utf8').trim();
const capacity={v1:10,v2:12}[version];
if(!capacity) throw Error('Versión desconocida');
const html=readFileSync(new URL('index.html',import.meta.url),'utf8').replaceAll('{{version}}',version).replaceAll('{{capacity}}',String(capacity));
const server=http.createServer((req,res)=>{
  const url=URL.parse(req.url,'http://localhost'),rid=randomUUID();
  res.setHeader('X-Request-ID',rid);res.setHeader('Cache-Control','no-store');
  if(!url){res.writeHead(400,{'Content-Type':'application/json'});return res.end(JSON.stringify({error:'Dirección inválida.'}));}
  res.on('finish',()=>console.log(JSON.stringify({rid,route:['/','/health','/calcular'].includes(url.pathname)?url.pathname:'desconocida',status:res.statusCode,version})));
  if(req.method==='GET' && url.pathname==='/'){res.setHeader('Content-Type','text/html; charset=utf-8');return res.end(html);}
  res.setHeader('Content-Type','application/json; charset=utf-8');
  if(req.method==='GET' && url.pathname==='/health') return res.end(JSON.stringify({status:'ok',version}));
  if(req.method==='GET' && url.pathname==='/calcular'){
    const raw=url.searchParams.get('libros')||'';
    if(/^\d{1,6}$/.test(raw)&&Number(raw)>0) return res.end(JSON.stringify({cajas:Math.ceil(Number(raw)/capacity),version}));
    res.statusCode=400;return res.end(JSON.stringify({error:'Escribe un entero de 1 a 999999.'}));
  }
  res.statusCode=404;res.end('{}');
});
server.listen(Number(process.env.PORT||5001),process.env.PORT?'0.0.0.0':'127.0.0.1',()=>console.log('CuentaCajas en puerto '+server.address().port));
