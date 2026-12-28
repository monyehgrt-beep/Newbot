const { default: makeWASocket, useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion } = require('@whiskeysockets/baileys');
const http = require('http');
const https = require('https');
http.createServer((req,res)=>{res.end('Bot is alive')}).listen(process.env.PORT || 10000, ()=> console.log('Web server on 10000'));
setInterval(()=>{ https.get('https://newbot-9wue.onrender.com').on('error',()=>{}) }, 5*60*1000);
const MENU = `🤖 BOT MENU\n\nCommands:\n.image <name> - Get 1 REAL picture\n.image 3 <name> - Get 3 REAL pictures\n.image 3 picture of Rema - Get 3 REAL pictures\n.image random - Get a random REAL picture\n.menu - Show this menu\n\nWebsites Connected - REAL PHOTOS ONLY:\n1. Openverse - Real Flickr Photos\n2. Wikimedia Commons - Real Celebrity Photos\n3. LoremFlickr - Real Flickr Photos\n4. Wikipedia - Real People Photos\n5. Picsum - Real Random Photos`;
async function searchReal(query, count){
  try{
    const r=await fetch('https://api.openverse.org/v1/images/?q='+encodeURIComponent(query)+'&page_size='+count, {headers:{'User-Agent':'NewBot/1.0'}});
    const j=await r.json();
    if(j.results && j.results.length) return j.results.map(x=>x.url);
  }catch(e){}
  try{
    const r=await fetch('https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrsearch='+encodeURIComponent(query)+'&gsrnamespace=6&gsrlimit='+count+'&prop=imageinfo&iiprop=url&iiurlwidth=800&origin=*');
    const j=await r.json(); const pages=j.query?Object.values(j.query.pages):[];
    const urls=pages.map(p=>p.imageinfo?.[0]?.thumburl||p.imageinfo?.[0]?.url).filter(Boolean);
    if(urls.length) return urls;
  }catch(e){}
  return [];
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
      if(!rest){ await sock.sendMessage(jid,{text:'Use: .image ice spice'}); return; }
      if(low==='.image random'){ const buf=await getBuf('https://picsum.photos/800/800'); await sock.sendMessage(jid,{image:buf,caption:'📷 random REAL | Source: Picsum'}); return; }
      let count=1; const nm=rest.match(/^(\d+)\s+/); if(nm){ count=parseInt(nm[1]); rest=rest.slice(nm[0].length); }
      rest=rest.replace(/^picture of\s+/i,'').replace(/^of\s+/i,'').trim();
      await sock.sendMessage(jid,{text:`Searching for ${count} REAL picture(s) of ${rest}...`});
      try{
        let imgs=await searchReal(rest,count);
        if(!imgs.length){
          for(let i=0;i<count;i++){ const buf=await getBuf('https://loremflickr.com/800/800/'+encodeURIComponent(rest)); await sock.sendMessage(jid,{image:buf,caption:`📷 ${rest} | Source: LoremFlickr REAL`}); }
          return;
        }
        for(const url of imgs){
          try{ const buf=await getBuf(url); await sock.sendMessage(jid,{image:buf,caption:`📷 ${rest} | Source: Openverse / Wikimedia REAL`}); }catch(e){}
        }
      }catch(e){ await sock.sendMessage(jid,{text:'No real photo found, try another name'}); }
    }
  });
}
start();
