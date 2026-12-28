const http = require('http');
const PORT = process.env.PORT || 10000;
http.createServer((req,res)=>{ res.writeHead(200, {'Content-Type':'text/plain'}); res.end('Bot is online ✅'); }).listen(PORT, ()=>console.log('Web server on '+PORT));
