const http=require('node:http');
const fs=require('node:fs');
const path=require('node:path');
const types={'.html':'text/html','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.png':'image/png','.jpeg':'image/jpeg','.webmanifest':'application/manifest+json'};
const allowed=new Set(['index.html','styles.css','commands.js','app.js','sw.js','manifest.webmanifest','sidebar-web.svg','spider-background.jpeg','icons/spidy.svg','icons/spider-art.svg','icons/spidy-192.png','icons/spidy-512.png']);
function createServer(){return http.createServer((req,res)=>{
  const name=new URL(req.url,'http://localhost').pathname.replace(/^\//,'')||'index.html';
  if(!allowed.has(name)){res.writeHead(404);res.end('Not found');return;}
  fs.readFile(path.join(__dirname,name),(err,data)=>{
    if(err){res.writeHead(404);res.end('Not found');return;}
    res.writeHead(200,{'Content-Type':types[path.extname(name)]||'application/octet-stream'});res.end(data);
  });
});}
module.exports={createServer};
if(require.main===module)createServer().listen(8080,'127.0.0.1',()=>console.log('Open http://localhost:8080 in Chrome or Edge'));
