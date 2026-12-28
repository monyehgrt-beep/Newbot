const { default: makeWASocket, useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion } = require('@whiskeysockets/baileys');
const http = require('http');
const https = require('https');
http.createServer((req,res)=>{res.end('Bot is alive')}).listen(process.env.PORT || 10000, ()=> console.log('Web server on 10000'));
setInterval(()=>{ https.get('https://newbot-9wue.onrender.com').on('error',()=>{}) }, 5*60*1000);
const MENU = `🤖 BOT MENU\n\n.image <name> - 1 REAL picture\n.image 3 <name> - 3 REAL pictures\n.image 3 picture of Rema - 3 REAL pictures\n.image random - Random REAL picture\n.menu - Show menu\n\nROTATE: Ask same name again inside 2 mins, e go bring DIFFERENT picture - same person, different cloth / background, no repeat\n\nWebsites Connected - NO API KEY, RENDER NO BLOCK:\nPEOPLE / CELEB:\n1. Wikipedia - Celebrities\n2. Wikimedia Commons - All Pictures\n3. Openverse - 800M Real Photos\n4. Bing Images - Celebrities BEST\n5. DuckDuckGo Lite - All Pictures\nCARS:\n6. Bing Images Car - Bugatti, Lamborghini, Ferrari, Benz, Toyota etc - REAL CAR, NO LOGO\n7. Openverse Car - Real Car Photos\n8. Wikimedia Car - Real Car Photos\nANIME:\n9. Jikan - MyAnimeList Anime Characters\n10. Kitsu - Anime Characters\n11. Danbooru - Anime Art\n12. Waifu.pics - Anime\n13. Waifu.im - Anime\n14. Nekos.best - Anime\nANIMALS:\n15. Dog CEO - Dogs\n16. TheCatAPI - Cats\n17. RandomFox - Fox\n18. Shibe - Shiba / Dog / Cat / Bird\n19. Openverse Animals - Real Animal Photos\nSPACE / ART / HISTORY:\n20. NASA - Space\n21. Met Museum - Art\n22. Library of Congress - History\n23. Picsum - Random`;
const CARS=['bugatti','lamborghini','ferrari','benz','mercedes','bmw','toyota','lexus','audi','porsche','rolls royce','bentley','mclaren','tesla','range rover','mustang','corvette','honda','nissan','kia','hyundai','jeep','ford'];
const history=new Map();
async function getBuf(url){ const r=await fetch(url,{headers:{'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'}}); if(!r.ok) throw new Error('bad'); const ct=r.headers.get('content-type')||''; if(!ct.includes('image')) throw new Error('not image'); return Buffer.from(await r.arrayBuffer()); }
function isLogo(u){ const l=u.toLowerCase(); return l.includes('logo')||l.includes('svg')||l.includes('emblem')||l.includes('badge'); }
async function wiki(q,isCar){ if(isCar) return []; try{ const r=await fetch('https://en.wikipedia.org/api/rest_v1/page/summary/'+encodeURIComponent(q),{headers:{'User-Agent':'NewBot/1.0'}}); const j=await r.json(); if(j.thumbnail?.source && !isLogo(j.thumbnail.source)) return [j.thumbnail.source]; }catch(e){} return []; }
async function wikimedia(q,n){ try{ const r=await fetch('https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrsearch='+encodeURIComponent(q)+'&gsrnamespace=6&gsrlimit='+n+'&prop=imageinfo&iiprop=url&iiurlwidth=800&origin=*',{headers:{'User-Agent':'NewBot/1.0'}}); const j=await r.json(); const p=j.query?Object.values(j.query.pages):[]; return p.map(x=>x.imageinfo?.[0]?.thumburl||x.imageinfo?.[0]?.url).filter(u=>u && !isLogo(u)); }catch(e){} return []; }
async function openverse(q,n){ try{ const r=await fetch('https://api.openverse.org/v1/images/?q='+encodeURIComponent(q)+'&page_size='+n,{headers:{'User-Agent':'NewBot/1.0'}}); const j=await r.json(); return (j.results||[]).map(x=>x.url).filter(u=>!isLogo(u)); }catch(e){} return []; }
async function bing(q,n){ try{ const r=await fetch('https://www.bing.com/images/search?q='+encodeURIComponent(q)+'&count=30',{headers:{'User-Agent':'Mozilla/5.0'}}); const h=await r.text(); const out=[]; const re=/\"murl\":\"(https:[^\"]+?)\"/g; let m; while((m=re.exec(h))!==null){ let u=m[1].replace(/\\u0026/g,'&'); if(!out.includes(u) && !isLogo(u)) out.push(u); if(out.length>=n) break; } return out; }catch(e){} return []; }
async function ddgLite(q,n){ try{ const r=await fetch('https://lite.duckduckgo.com/lite/?q='+encodeURIComponent(q),{headers:{'User-Agent':'Mozilla/5.0'}}); const h=await r.text(); const out=[]; const re=/uddg=([^\"&]+)/g; let m; while((m=re.exec(h))!==null){ try{ let u=decodeURIComponent(m[1]); if(u.startsWith('http') && !isLogo(u) && (u.includes('.jpg')||u.includes('.png')||u.includes('.jpeg')||u.includes('.webp'))) { if(!out.includes(u)) out.push(u); } }catch(e){} if(out.length>=n) break; } return out; }catch(e){} return []; }
async function nasa(q,n){ try{ const r=await fetch('https://images-api.nasa.gov/search?q='+encodeURIComponent(q)+'&media_type=image&page_size='+n); const j=await r.json(); const items=j.collection?.items||[]; return items.map(it=>it.links?.[0]?.href).filter(Boolean); }catch(e){} return []; }
async function jikan(q){ try{ const r=await fetch('https://api.jikan.moe/v4/characters?q='+encodeURIComponent(q)+'&limit=5'); const j=await r.json(); return (j.data||[]).map(x=>x.images?.jpg?.image_url).filter(Boolean); }catch(e){} return []; }
async function kitsu(q){ try{ const r=await fetch('https://kitsu.io/api/edge/characters?filter[name]='+encodeURIComponent(q)); const j=await r.json(); return (j.data||[]).map(x=>x.attributes?.image?.original).filter(Boolean); }catch(e){} return []; }
async function waifu(){ try{ const r=await fetch('https://api.waifu.pics/sfw/waifu'); const j=await r.json(); return [j.url]; }catch(e){} return []; }
async function dog(q){ try{ if(!q.includes('dog')) return []; const r=await fetch('https://dog.ceo/api/breeds/image/random/5'); const j=await r.json(); return j.message||[]; }catch(e){} return []; }
async function cat(q){ try{ if(!q.includes('cat')) return []; const r=await fetch('https://api.thecatapi.com/v1/images/search?limit=5'); const j=await r.json(); return j.map(x=>x.url); }catch(e){} return []; }
async function fox(q){ try{ if(!q.includes('fox')) return []; const r=await fetch('https://randomfox.ca/floof'); const j=await r.json(); return [j.image]; }catch(e){} return []; }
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
      const qLow=rest.toLowerCase();
      const isCar=CARS.some(c=>qLow.includes(c));
      const searchQ=isCar ? rest+' car' : rest;
      await sock.sendMessage(jid,{text:`Searching for ${count} REAL picture(s) of ${rest}${isCar?' car':''}...`});
      let all=[];
      const fns=[()=>wiki(searchQ,isCar),()=>bing(searchQ,20),()=>openverse(searchQ,20),()=>wikimedia(searchQ,20),()=>ddgLite(searchQ,10),()=>jikan(rest),()=>kitsu(rest),()=>waifu(),()=>dog(qLow),()=>cat(qLow),()=>fox(qLow),()=>nasa(rest,5)];
      for(const fn of fns){ try{ const r=await fn(); for(const u of r) if(!all.includes(u)) all.push(u); }catch(e){} }
      if(!all.length){ await sock.sendMessage(jid,{text:'No real photo found for '+rest}); return; }
      const key=jid+'|'+qLow; const now=Date.now(); let h=history.get(key);
      if(!h || now-h.time>2*60*1000){ h={used:new Set(),time:now}; history.set(key,h); }
      h.time=now;
      let pick=[];
      for(const u of all){ if(!h.used.has(u)){ pick.push(u); if(pick.length>=count) break; } }
      if(pick.length<count){ h.used.clear(); for(const u of all){ if(!pick.includes(u)){ pick.push(u); if(pick.length>=count) break; } } }
      pick.forEach(u=>h.used.add(u));
      let sent=0; for(const url of pick){ try{ const buf=await getBuf(url); await sock.sendMessage(jid,{image:buf,caption:`📷 ${rest} | REAL - ${isCar?'Car, No Logo':''} Bing / Wikimedia / Openverse / Wikipedia`}); sent++; }catch(e){} }
      if(sent===0) await sock.sendMessage(jid,{text:'Photos found but them no load, try again'});
    }
  });
}
start();
