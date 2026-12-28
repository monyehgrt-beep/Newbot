const { default: makeWASocket, useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion } = require('@whiskeysockets/baileys');
const http = require('http');
const https = require('https');
http.createServer((req,res)=>{res.end('Bot is alive')}).listen(process.env.PORT || 10000, ()=> console.log('Web server on 10000'));
setInterval(()=>{ https.get('https://newbot-9wue.onrender.com').on('error',()=>{}) }, 5*60*1000);
const MENU = `╔══════════════════╗
   🤖  NEWBOT  ✨
╚══════════════════╝

📸 *HOW TO USE*
.image rema
.image 3 ice spice
.image Bugatti
.image muzan
.image einstein
.image random

🔄 *ROTATE*
Ask again in 2 mins
→ Different pic, same person

━━━━━━━━━━━━━━━
🎤 *SINGERS*
Rema • Ice Spice • Wizkid
Davido • Burna • Tems • Asake

🎬 *ACTORS*
Tom Holland • Zendaya
Kevin Hart • The Rock
Millie • Jenna • Sydney

🎮 *STREAMERS*
Kai Cenat • IShowSpeed
MrBeast • PewDiePie • Ninja

📚 *HISTORY*
Einstein • Newton • Mandela
Shakespeare • Lincoln

⚔️ *ANIME*
Muzan • Goku • Gojo
Luffy • Naruto

🚗 *CARS*
Bugatti • Lamborghini
Ferrari • Benz • BMW • Tesla

🐶 *ANIMALS*
Dog • Cat • Fox

━━━━━━━━━━━━━━━
🌐 *SOURCES*
Wikipedia • Wikimedia
Openverse • Bing • Yahoo
Jikan • Kitsu • Danbooru
NASA • Fandom • Liquipedia

✨ No AI • Real Photos Only
Type .menu to see this again`;
const CARS=['bugatti','lamborghini','ferrari','benz','mercedes','bmw','toyota','lexus','audi','porsche','rolls royce','bentley','mclaren','tesla','range rover','mustang','corvette','honda','nissan','kia','hyundai','jeep','ford'];
const BLOCK=['booty','sex','porn','nude','naked','xxx','pussy','dick','ass','bbl'];
const FAMOUS={'rema':'Rema (musician)','ice spice':'Ice Spice','wizkid':'Wizkid','davido':'Davido','burna boy':'Burna Boy','asake':'Asake','tems':'Tems','ayra starr':'Ayra Starr','tinubu':'Bola Tinubu','miles macklin':'Miles Macklin','mika in danger force':'Mika','mika danger force':'Mika','mika':'Mika','chapa':'Chapa','bose':'Bose','miles':'Miles','einstein':'Albert Einstein','albert einstein':'Albert Einstein','newton':'Isaac Newton','shakespeare':'William Shakespeare','mandela':'Nelson Mandela','martin luther king':'Martin Luther King Jr','lincoln':'Abraham Lincoln','queen elizabeth':'Elizabeth II','michael jackson':'Michael Jackson','whitney houston':'Whitney Houston','bob marley':'Bob Marley','tupac':'Tupac Shakur','tom holland':'Tom Holland','zendaya':'Zendaya','robert downey':'Robert Downey Jr.','chris evans':'Chris Evans','scarlett johansson':'Scarlett Johansson','the rock':'Dwayne Johnson','kevin hart':'Kevin Hart','will smith':'Will Smith','angelina jolie':'Angelina Jolie','leonardo dicaprio':'Leonardo DiCaprio','tom cruise':'Tom Cruise','brad pitt':'Brad Pitt','emma watson':'Emma Watson','millie bobby brown':'Millie Bobby Brown','jenna ortega':'Jenna Ortega','sydney sweeney':'Sydney Sweeney','kai cenat':'Kai Cenat','ishowspeed':'IShowSpeed','speed':'IShowSpeed','mrbeast':'MrBeast','pewdiepie':'PewDiePie','ninja':'Ninja','pokimane':'Pokimane','valkyrae':'Valkyrae','xqc':'xQc','shroud':'Shroud','dream':'Dream','muzan':'Muzan Kibutsuji','gojo':'Satoru Gojo','luffy':'Monkey D. Luffy','naruto':'Naruto Uzumaki','goku':'Goku','cristiano ronaldo':'Cristiano Ronaldo','messi':'Lionel Messi','neymar':'Neymar','mbappe':'Kylian Mbappe','ronaldo':'Cristiano Ronaldo'};
const history=new Map();
async function getBuf(url){ const r=await fetch(url,{headers:{'User-Agent':'Mozilla/5.0'}}); if(!r.ok) throw new Error('bad'); const ct=r.headers.get('content-type')||''; if(!ct.includes('image')) throw new Error('not image'); return Buffer.from(await r.arrayBuffer()); }
function isLogo(u){ const l=u.toLowerCase(); return l.includes('logo')||l.includes('svg')||l.includes('emblem')||l.includes('badge'); }
function isBadImg(u,q){ const l=u.toLowerCase(); if(q.includes('rema') && (l.includes('bobsled')||l.includes('viessmann')||l.includes('luge')||l.includes('canada')||l.includes('skeleton')||l.includes('moth')||l.includes('danbooru')||l.includes('safebooru')||l.includes('jikan'))) return true; return false; }
async function wiki(q){ try{ const r=await fetch('https://en.wikipedia.org/api/rest_v1/page/summary/'+encodeURIComponent(q),{headers:{'User-Agent':'NewBot/1.0'}}); const j=await r.json(); if(j.thumbnail?.source && !isLogo(j.thumbnail.source)) return [j.thumbnail.source]; }catch(e){} return []; }
async function wikimedia(q,n){ try{ const r=await fetch('https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrsearch='+encodeURIComponent(q)+'&gsrnamespace=6&gsrlimit='+n+'&prop=imageinfo&iiprop=url&iiurlwidth=800&origin=*',{headers:{'User-Agent':'NewBot/1.0'}}); const j=await r.json(); const p=j.query?Object.values(j.query.pages):[]; return p.map(x=>x.imageinfo?.[0]?.thumburl||x.imageinfo?.[0]?.url).filter(u=>u && !isLogo(u)); }catch(e){} return []; }
async function openverse(q,n){ try{ const r=await fetch('https://api.openverse.org/v1/images/?q='+encodeURIComponent(q)+'&page_size='+n,{headers:{'User-Agent':'NewBot/1.0'}}); const j=await r.json(); return (j.results||[]).map(x=>x.url).filter(u=>!isLogo(u)); }catch(e){} return []; }
async function bing(q,n){ const urls=['https://www.bing.com/images/search?q='+encodeURIComponent(q)+'&count=30','https://cc.bingj.com/images/search?q='+encodeURIComponent(q)+'&count=30']; for(const u of urls){ try{ const r=await fetch(u,{headers:{'User-Agent':'Mozilla/5.0'}}); const h=await r.text(); const out=[]; const re=/\"murl\":\"(https:[^\"]+?)\"/g; let m; while((m=re.exec(h))!==null){ let uu=m[1].replace(/\\u0026/g,'&'); if(!out.includes(uu) && !isLogo(uu)) out.push(uu); if(out.length>=n) break; } if(out.length) return out; }catch(e){} } return []; }
async function yahoo(q,n){ try{ const r=await fetch('https://images.search.yahoo.com/search/images?p='+encodeURIComponent(q),{headers:{'User-Agent':'Mozilla/5.0'}}); const h=await r.text(); const out=[]; const re=/\"imgurl\":\"(https:[^\"]+?)\"/g; let m; while((m=re.exec(h))!==null){ let u=m[1].replace(/\\u0026/g,'&'); if(!out.includes(u) && !isLogo(u)) out.push(u); if(out.length>=n) break; } return out; }catch(e){} return []; }
async function ddgLite(q,n){ try{ const r=await fetch('https://lite.duckduckgo.com/lite/?q='+encodeURIComponent(q),{headers:{'User-Agent':'Mozilla/5.0'}}); const h=await r.text(); const out=[]; const re=/uddg=([^\"&]+)/g; let m; while((m=re.exec(h))!==null){ try{ let u=decodeURIComponent(m[1]); if(u.startsWith('http') && !isLogo(u) && (u.includes('.jpg')||u.includes('.png')||u.includes('.jpeg')||u.includes('.webp'))) { if(!out.includes(u)) out.push(u); } }catch(e){} if(out.length>=n) break; } return out; }catch(e){} return []; }
async function nasa(q,n){ try{ const r=await fetch('https://images-api.nasa.gov/search?q='+encodeURIComponent(q)+'&media_type=image&page_size='+n); const j=await r.json(); return (j.collection?.items||[]).map(it=>it.links?.[0]?.href).filter(Boolean); }catch(e){} return []; }
async function jikan(q){ try{ const r=await fetch('https://api.jikan.moe/v4/characters?q='+encodeURIComponent(q)+'&limit=5'); const j=await r.json(); return (j.data||[]).map(x=>x.images?.jpg?.image_url).filter(Boolean); }catch(e){} return []; }
async function kitsu(q){ try{ const r=await fetch('https://kitsu.io/api/edge/characters?filter[name]='+encodeURIComponent(q),{headers:{'User-Agent':'NewBot/1.0'}}); const j=await r.json(); return (j.data||[]).map(x=>x.attributes?.image?.original).filter(Boolean); }catch(e){} return []; }
async function danbooru(q){ try{ const r=await fetch('https://danbooru.donmai.us/posts.json?tags='+encodeURIComponent(q)+' rating:safe&limit=10',{headers:{'User-Agent':'NewBot/1.0'}}); const j=await r.json(); return (Array.isArray(j)?j:[]).map(x=>x.file_url||x.large_file_url).filter(Boolean); }catch(e){} return []; }
async function safebooru(q){ try{ const r=await fetch('https://safebooru.org/index.php?page=dapi&s=post&q=index&json=1&tags='+encodeURIComponent(q)+'&limit=10'); const j=await r.json(); return (Array.isArray(j)?j:[]).map(x=>'https://safebooru.org/images/'+x.directory+'/'+x.image).filter(Boolean); }catch(e){} return []; }
async function dog(q){ try{ if(!q.includes('dog')) return []; const r=await fetch('https://dog.ceo/api/breeds/image/random/5'); const j=await r.json(); return j.message||[]; }catch(e){} return []; }
async function cat(q){ try{ if(!q.includes('cat')) return []; const r=await fetch('https://api.thecatapi.com/v1/images/search?limit=5'); const j=await r.json(); return j.map(x=>x.url); }catch(e){} return []; }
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
      let rest=text.slice(6).trim(); if(!rest){ await sock.sendMessage(jid,{text:'Use: .image einstein'}); return; }
      if(low==='.image random'){ try{ const buf=await getBuf('https://picsum.photos/800/800'); await sock.sendMessage(jid,{image:buf,caption:'📷 random | Picsum'});}catch(e){ await sock.sendMessage(jid,{text:'Try again'});} return; }
      let count=1; const nm=rest.match(/^(\d+)\s+/); if(nm){ count=parseInt(nm[1]); rest=rest.slice(nm[0].length); }
      rest=rest.replace(/^(image|images|picture|pictures|photo|photos|pic|pics)\s+of\s+/i,'').replace(/^picture of\s+/i,'').replace(/^image of\s+/i,'').replace(/^of\s+/i,'').trim();
      const qLow=rest.toLowerCase();
      if(BLOCK.some(b=>qLow.includes(b))){ await sock.sendMessage(jid,{text:'⛔ I no fit send that kind picture.\nTry .image rema, .image muzan, .image Bugatti, .image dog'}); return; }
      const mapped=FAMOUS[qLow]||rest;
      const isCar=CARS.some(c=>qLow.includes(c));
      const isAnime=['muzan','gojo','luffy','naruto','goku','demon slayer','jujutsu','one piece','dragon ball'].some(a=>qLow.includes(a));
      const searchQ=isCar ? mapped+' car' : isAnime ? mapped+' anime' : mapped;
      await sock.sendMessage(jid,{text:`🔍 Searching ${count} pic(s) of ${mapped}...`});
      let all=[];
      let fns=[];
      if(isAnime){ fns=[()=>jikan(rest),()=>kitsu(rest),()=>danbooru(rest),()=>safebooru(rest),()=>bing(searchQ,20),()=>yahoo(searchQ,10),()=>wiki(mapped)]; }
      else { fns=[()=>wiki(mapped),()=>bing(searchQ,20),()=>yahoo(searchQ,10),()=>openverse(searchQ,20),()=>wikimedia(searchQ,10),()=>ddgLite(searchQ,10),()=>dog(qLow),()=>cat(qLow),()=>nasa(rest,5)]; }
      for(const fn of fns){ try{ const r=await fn(); for(const u of r){ if(!all.includes(u) && !isBadImg(u,qLow)) all.push(u); } }catch(e){} }
      if(!all.length){ const f2=[()=>bing(mapped+' singer',20),()=>bing(mapped+' actor',20),()=>yahoo(mapped,10)]; for(const fn of f2){ try{ const r=await fn(); for(const u of r) if(!all.includes(u) && !isBadImg(u,qLow)) all.push(u); }catch(e){} } }
      if(!all.length){ await sock.sendMessage(jid,{text:'No photo found for '+rest+', try again in 1 min'}); return; }
      const key=jid+'|'+qLow; const now=Date.now(); let h=history.get(key);
      if(!h || now-h.time>2*60*1000){ h={used:new Set(),time:now}; history.set(key,h); }
      h.time=now;
      let pick=[];
      for(const u of all){ if(!h.used.has(u)){ pick.push(u); if(pick.length>=count) break; } }
      if(pick.length<count){ h.used.clear(); for(const u of all){ if(!pick.includes(u)){ pick.push(u); if(pick.length>=count) break; } } }
      pick.forEach(u=>h.used.add(u));
      let sent=0; for(const url of pick){ try{ const buf=await getBuf(url); await sock.sendMessage(jid,{image:buf,caption:`📷 ${mapped} | ✨ NEWBOT`}); sent++; }catch(e){} }
      if(sent===0) await sock.sendMessage(jid,{text:'Photos found but them no load, try again'});
    }
  });
}
start();
