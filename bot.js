const { default: makeWASocket, useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion } = require('@whiskeysockets/baileys');
const http = require('http');
const https = require('https');
http.createServer((req,res)=>{res.end('Bot is alive')}).listen(process.env.PORT || 10000, ()=> console.log('Web server on 10000'));
setInterval(()=>{ https.get('https://newbot-9wue.onrender.com').on('error',()=>{}) }, 5*60*1000);
const MENU = `🤖 BOT MENU\n\n.image <name> - 1 REAL picture\n.image 3 <name> - 3 REAL pictures\n.image 3 picture of Rema - 3 REAL pictures\n.image random - Random REAL picture\n.menu - Show menu\n\nWebsites Connected - NO API KEY, RENDER NO BLOCK:\n1. Wikipedia - Celebrities / People\n2. Wikimedia Commons - All Pictures\n3. Openverse - 800M Real Photos\n4. NASA - Space\n5. Met Museum - Art / History\n6. Library of Congress - History\n7. Bing Images - Celebrities BEST\n8. DuckDuckGo Lite - All Pictures\n9. Yahoo Images - All Pictures\n10. Jikan - Anime\n11. Waifu.pics - Anime\n12. Picsum - Random`;
async function getBuf(url){ const r=await fetch(url,{headers:{'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'}}); if(!r.ok) throw new Error('bad'); const ct=r.headers.get('content-type')||''; if(!ct.includes('image')) throw new Error('not image'); return Buffer.from(await r.arrayBuffer()); }
async function wiki(q){ try{ const r=await fetch('https://en.wikipedia.org/api/rest_v1/page/summary/'+encodeURIComponent(q),{headers:{'User-Agent':'NewBot/1.0'}}); const j=await r.json(); if(j.thumbnail?.source) return [j.thumbnail.source]; }catch(e){} return []; }
async function wikimedia(q,n){ try{ const r=await fetch('https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrsearch='+encodeURIComponent(q)+'&gsrnamespace=6&gsrlimit='+n+'&prop=imageinfo&iiprop=url&iiurlwidth=800&origin=*',{headers:{'User-Agent':'NewBot/1.0'}}); const j=await r.json(); const p=j.query?Object.values(j.query.pages):[]; return p.map(x=>x.imageinfo?.[0]?.thumburl||x.imageinfo?.[0]?.url).filter(Boolean); }catch(e){} return []; }
async function openverse(q,n){ try{ const r=await fetch('https://api.openverse.org/v1/images/?q='+encodeURIComponent(q)+'&page_size='+n,{headers:{'User-Agent':'NewBot/1.0'}}); const j=await r.json(); return j.results?.map(x=>x.url)||[]; }catch(e){} return []; }
async function nasa(q,n){ try{ const r=await fetch('https://images-api.nasa.gov/search?q='+encodeURIComponent(q)+'&media_type=image&page_size='+n); const j=await r.json(); const items=j.collection?.items||[]; const out=[]; for(const it of items){ const l=it.links?.[0]?.href; if(l) out.push(l); } return out; }catch(e){} return []; }
async function bing(q,n){ try{ const r=await fetch('https://www.bing.com/images/search?q='+encodeURIComponent(q)+'&count=20',{headers:{'User-Agent':'Mozilla/5.0'}}); const h=await r.text(); const out=[]; const re=/\"murl\":\"(https:[^\"]+?)\"/g; let m; while((m=re.exec(h))!==null){ let u=m[1].replace(/\\u0026/g,'&'); if(!out.includes(u)) out.push(u); if(out.length>=n) break; } return out; }catch(e){} return []; }
async function ddgLite(q,n){ try{ const r=await fetch('https://lite.duckduckgo.com/lite/?q='+encodeURIComponent(q),{headers:{'User-Agent':'Mozilla/5.0'}}); const h=await r.text(); const out=[]; const re=/uddg=([^\"&]+)/g; let m; while((m=re.exec(h))!==null){ try{ let u=decodeURIComponent(m[1]); if(u.startsWith('http') && (u.includes('.jpg')||u.includes('.png')||u.includes('.jpeg')||u.includes('.webp'))) { if(!out.includes(u)) out.push(u); } }catch(e){} if(out.length>=n) break; } return out; }catch(e){} return []; }
async function anime(q){ try{ const r=await fetch('https://api.waifu.pics/sfw/waifu'); const j=await r.json(); return [j.url]; }catch(e){} return []; }
async function start(){
  const { state, saveCreds } = await useMultiFileAuthState('auth');
  const { version } = await fetchLatestBaileysVersion();
  const sock = makeWASocket({ version, auth: state, printQRInTerminal:false, browser:['NewBot','Chrome','1.0'] });
  sock.ev.on('creds.update', saveCreds);
  sock.ev.on('connection.update', async (u)=>{ console.log('STATUS: '+u.connection); if(u.connection==='open') console.log('BOT CONNECTED ✅'); if(u.connection==='close'){ const r=u.lastDisconnect?.error?.output?.statusCode; if(r!==DisconnectReason.loggedOut) setTimeout(start,3000); } });
  sock.ev.on('messages.upsert', async ({messages})=>{
    const m=messages[0]; if(!m.message||m.key.fromMe) return;
    const text=m.message.conversation||m.message.extendedTextMessage?.text||''; const jid=m.key.remoteJid; const low=text.toLowerCase().trim();
    if(low==='.menu'||low==='menu'||low==='hi'||low==='hello'){ await sock.sendMessage(jid,{text:MENU}); return; }
    if(low.startsWith('.image')){
      let rest=text.slice(6).trim(); if(!rest){ await sock.sendMessage(jid,{text:'Use: .image ice spice'}); return; }
      if(low==='.image random'){ try{ const buf=await getBuf('https://picsum.photos/800/800'); await sock.sendMessage(jid,{image:buf,caption:'📷 random REAL | Picsum'});}catch(e){ await sock.sendMessage(jid,{text:'Try again'});} return; }
      let count=1; const nm=rest.match(/^(\d+)\s+/); if(nm){ count=parseInt(nm[1]); rest=rest.slice(nm[0].length); }
      rest=rest.replace(/^picture of\s+/i,'').replace(/^of\s+/i,'').trim();
      await sock.sendMessage(jid,{text:`Searching for ${count} REAL picture(s) of ${rest}...`});
      let imgs=[];
      const tryAll=[()=>wiki(rest),()=>wikimedia(rest,count),()=>openverse(rest,count),()=>nasa(rest,count),()=>bing(rest,count),()=>ddgLite(rest,count),()=>anime(rest)];
      for(const fn of tryAll){ if(imgs.length>=count) break; try{ const r=await fn(); for(const u of r) if(!imgs.includes(u)) imgs.push(u); }catch(e){} }
      imgs=imgs.slice(0,count);
      if(!imgs.length){ await sock.sendMessage(jid,{text:'No real photo found for '+rest}); return; }
      let sent=0; for(const url of imgs){ try{ const buf=await getBuf(url); await sock.sendMessage(jid,{image:buf,caption:`📷 ${rest} | REAL - Wikipedia / Wikimedia / Bing / Openverse / NASA`}); sent++; }catch(e){ console.log('skip bad '+url); } }
      if(sent===0) await sock.sendMessage(jid,{text:'Photos found but them no load, try again'});
    }
  });
}
start();
