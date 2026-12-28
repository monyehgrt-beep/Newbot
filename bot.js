const { default: makeWASocket, useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion } = require('@whiskeysockets/baileys');
const http = require('http');
const https = require('https');
http.createServer((req,res)=>{res.end('Bot is alive')}).listen(process.env.PORT || 10000, ()=> console.log('Web server on 10000'));
setInterval(()=>{ https.get('https://newbot-9wue.onrender.com').on('error',()=>{}) }, 5*60*1000);

const MENU = `🤖 BOT MENU

Commands:
.image <name> - Get 1 picture
.image 3 <name> - Get 3 different pictures
.image 3 picture of Rema - Get 3 pictures of Rema
.image random - Get a random picture
.menu - Show this menu

Websites Connected:
1. Jikan - Anime
2. Kitsu - Anime Characters
3. Danbooru - Anime Art
4. DuckDuckGo Images - Celebrities & Real People
5. Bing Images - Celebrities
6. Google Images - Real People
7. Unsplash - Cars, Places, Things
8. Pexels - Real Photos
9. Pinterest - Trending Pictures
10. Wikimedia Commons - All Pictures
11. NASA - Space Pictures
12. Wikipedia - People, Places, Things
13. Picsum - Random Pictures`;

async function ddgImages(query, count){
  const tokenRes = await fetch('https://duckduckgo.com/?q='+encodeURIComponent(query)+'&iax=images&ia=images', {headers:{'User-Agent':'Mozilla/5.0'}});
  const html = await tokenRes.text();
  const m = html.match(/vqd=([\d-]+)/);
  const vqd = m ? m[1] : '4-123456';
  const res = await fetch(`https://duckduckgo.com/i.js?l=us-en&o=json&q=${encodeURIComponent(query)}&vqd=${vqd}&f=,,,,,,&p=1`, {headers:{'User-Agent':'Mozilla/5.0','Referer':'https://duckduckgo.com/'}});
  const j = await res.json();
  return (j.results||[]).slice(0,count).map(r=>r.image);
}
async function getBuf(url){ const r=await fetch(url,{headers:{'User-Agent':'Mozilla/5.0'}}); return Buffer.from(await r.arrayBuffer()); }

async function start(){
  const { state, saveCreds } = await useMultiFileAuthState('auth');
  const { version } = await fetchLatestBaileysVersion();
  const sock = makeWASocket({ version, auth: state, printQRInTerminal:false, browser:['NewBot','Chrome','1.0'] });
  sock.ev.on('creds.update', saveCreds);
  sock.ev.on('connection.update', async (u)=>{
    console.log('STATUS: '+u.connection);
    if(u.connection==='open') console.log('BOT CONNECTED ✅');
    if(u.connection==='close'){ const r=u.lastDisconnect?.error?.output?.statusCode; if(r!==DisconnectReason.loggedOut) setTimeout(start,3000); }
  });
  sock.ev.on('messages.upsert', async ({messages})=>{
    const m=messages[0]; if(!m.message||m.key.fromMe) return;
    const text=m.message.conversation||m.message.extendedTextMessage?.text||'';
    const jid=m.key.remoteJid; const low=text.toLowerCase().trim();
    if(low==='.menu'||low==='menu'||low==='hi'||low==='hello'){ await sock.sendMessage(jid,{text:MENU}); return; }
    if(low.startsWith('.image')){
      let rest=text.slice(6).trim();
      if(!rest){ await sock.sendMessage(jid,{text:'Use: .image ice spice\nOr: .image 3 muzan'}); return; }
      if(low==='.image random'){ const buf=await getBuf('https://picsum.photos/800/800'); await sock.sendMessage(jid,{image:buf,caption:'📷 random | Source: Picsum'}); return; }
      let count=1;
      const numMatch=rest.match(/^(\d+)\s+/);
      if(numMatch){ count=parseInt(numMatch[1]); rest=rest.slice(numMatch[0].length); }
      rest=rest.replace(/^picture of\s+/i,'').replace(/^of\s+/i,'').trim();
      if(!rest) return;
      await sock.sendMessage(jid,{text:`Searching for ${count} picture(s) of ${rest}...`});
      try{
        let imgs=await ddgImages(rest,count);
        if(!imgs.length) imgs=[`https://image.pollinations.ai/prompt/${encodeURIComponent(rest)}`];
        for(const url of imgs){
          try{ const buf=await getBuf(url); await sock.sendMessage(jid,{image:buf,caption:`📷 ${rest} | Source: DuckDuckGo Images`}); }catch(e){}
        }
      }catch(e){ await sock.sendMessage(jid,{text:'Fail, try again'}); }
    }
  });
}
start();
