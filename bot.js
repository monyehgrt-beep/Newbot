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
.image 3 cardi b
.image 3 eminem
.image 3 ice spice
.image miles macklin
.image mclaren
.image benz

🔄 *ROTATE*
Ask again → Shuffled, different pics
No repeat, no same pic 3 times

━━━━━━━━━━━━━━━
🎤 SINGERS
Rema • Ice Spice • Wizkid
Davido • Burna • Tems • Asake
Eminem • Cardi B • Nicki Minaj

🎬 ACTORS
Tom Holland • Zendaya
Miles Macklin • Mika

🎮 STREAMERS
Kai Cenat • IShowSpeed • MrBeast

📚 HISTORY
Einstein • Newton • Mandela

⚔️ ANIME
Muzan • Goku • Gojo • Vegeta
Sukuna • Luffy • Naruto

🚗 CARS
Bugatti • Lamborghini • Ferrari
McLaren • Benz • BMW

🐶 ANIMALS
Dog • Cat • Tiger • Fox

✨ No AI • Real Photos Only`;
const CARS=['bugatti','lamborghini','ferrari','benz','mercedes','bmw','toyota','lexus','audi','porsche','rolls royce','bentley','mclaren','tesla','range rover','mustang','corvette','honda','nissan','kia','hyundai','jeep','ford'];
const BLOCK=['booty','sex','porn','nude','naked','xxx','pussy','dick','ass','bbl'];
const FAMOUS={'rema':'Rema Nigerian singer','ice spice':'Ice Spice rapper','wizkid':'Wizkid singer','davido':'Davido singer','burna boy':'Burna Boy singer','asake':'Asake singer','tems':'Tems singer','ayra starr':'Ayra Starr singer','nicki minaj':'Nicki Minaj rapper','tinubu':'Bola Tinubu','miles macklin':'Miles Macklin Danger Force actor','mika in danger force':'Mika Danger Force actress','mika danger force':'Mika Danger Force actress','mika':'Mika Danger Force','einstein':'Albert Einstein','albert einstein':'Albert Einstein','newton':'Isaac Newton','shakespeare':'William Shakespeare','mandela':'Nelson Mandela','martin luther king':'Martin Luther King Jr','lincoln':'Abraham Lincoln','queen elizabeth':'Elizabeth II','michael jackson':'Michael Jackson','whitney houston':'Whitney Houston','bob marley':'Bob Marley','tupac':'Tupac Shakur','tom holland':'Tom Holland actor','zendaya':'Zendaya actress','robert downey':'Robert Downey Jr actor','chris evans':'Chris Evans actor','scarlett johansson':'Scarlett Johansson actress','the rock':'Dwayne Johnson actor','kevin hart':'Kevin Hart actor','will smith':'Will Smith actor','angelina jolie':'Angelina Jolie actress','leonardo dicaprio':'Leonardo DiCaprio actor','tom cruise':'Tom Cruise actor','brad pitt':'Brad Pitt actor','emma watson':'Emma Watson actress','millie bobby brown':'Millie Bobby Brown actress','jenna ortega':'Jenna Ortega actress','sydney sweeney':'Sydney Sweeney actress','kai cenat':'Kai Cenat streamer','ishowspeed':'IShowSpeed streamer','speed':'IShowSpeed streamer','mrbeast':'MrBeast YouTuber','pewdiepie':'PewDiePie YouTuber','ninja':'Ninja streamer','pokimane':'Pokimane streamer','muzan':'Muzan Demon Slayer','gojo':'Gojo Jujutsu Kaisen','luffy':'Luffy One Piece','naruto':'Naruto Uzumaki','goku':'Goku Dragon Ball','vegeta':'Vegeta Dragon Ball','sukuna':'Sukuna Jujutsu Kaisen','cristiano ronaldo':'Cristiano Ronaldo','messi':'Lionel Messi','neymar':'Neymar','mbappe':'Kylian Mbappe','ronaldo':'Cristiano Ronaldo','eminem':'Eminem rapper','cardi b':'Cardi B rapper','benz':'Mercedes Benz car','mclaren':'McLaren car','bugatti':'Bugatti car','lamborghini':'Lamborghini car','ferrari':'Ferrari car'};
function shuffle(a){ for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
function cleanUrl(u){ try{ const x=new URL(u); x.search=''; return x.href; }catch(e){ return u.split('?')[0]; } }
async function getBuf(url){ const r=await fetch(url,{headers:{'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0 Safari/537.36'}}); if(!r.ok) throw new Error('bad'); const ct=r.headers.get('content-type')||''; if(!ct.includes('image')) throw new Error('not image'); return Buffer.from(await r.arrayBuffer()); }
function isLogo(u){ const l=u.toLowerCase(); return l.includes('logo')||l.includes('svg')||l.includes('emblem')||l.includes('badge')||l.includes('f1')||l.includes('formula')||l.includes('evaluation')||l.includes('test target'); }
function isBad(u,q){ const l=u.toLowerCase(); if(l.includes('bobsled')||l.includes('viessmann')||l.includes('luge')||l.includes('skeleton')||l.includes('evaluation')||l.includes('test target')||l.includes('photographic')) return true; if(q.includes('rema') && (l.includes('moth')||l.includes('canada')||l.includes('piano'))) return true; return false; }
async function wiki(q){ try{ const r=await fetch('https://en.wikipedia.org/api/rest_v1/page/summary/'+encodeURIComponent(q),{headers:{'User-Agent':'NewBot/1.0'}}); const j=await r.json(); if(j.thumbnail?.source && !isLogo(j.thumbnail.source)) return [j.thumbnail.source]; }catch(e){} return []; }
async function fandom(q){ try{ if(!q.toLowerCase().includes('danger')) return []; const wikis=['danger-force','henry-danger']; let out=[]; for(const w of wikis){ const r=await fetch(`https://${w}.fandom.com/api.php?action=query&format=json&list=search&srsearch=${encodeURIComponent(q)}&origin=*`); const j=await r.json(); const title=j.query?.search?.[0]?.title; if(title){ const r2=await fetch(`https://${w}.fandom.com/api.php?action=query&format=json&titles=${encodeURIComponent(title)}&prop=pageimages&piprop=original&origin=*`); const j2=await r2.json(); const pg=Object.values(j2.query?.pages||{})[0]; if(pg?.original?.source) out.push(pg.original.source); } } return out; }catch(e){} return []; }
async function bing(q,n,offset){ const urls=['https://www.bing.com/images/search?q='+encodeURIComponent(q)+'&count=50&first='+offset,'https://cc.bingj.com/images/search?q='+encodeURIComponent(q)+'&count=50&first='+offset]; for(const u of urls){ try{ const r=await fetch(u,{headers:{'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'}}); const h=await r.text(); const out=[]; const re=/\"murl\":\"(https:[^\"]+?)\"/g; let m; while((m=re.exec(h))!==null){ let uu=m[1].replace(/\\u0026/g,'&'); if(!out.includes(uu) && !isLogo(uu)) out.push(uu); if(out.length>=n) break; } if(out.length) return out; }catch(e){} } return []; }
async function yahoo(q,n){ try{ const r=await fetch('https://images.search.yahoo.com/search/images?p='+encodeURIComponent(q),{headers:{'User-Agent':'Mozilla/5.0'}}); const h=await r.text(); const out=[]; const re=/\"imgurl\":\"(https:[^\"]+?)\"/g; let m; while((m=re.exec(h))!==null){ let u=m[1].replace(/\\u0026/g,'&'); if(!out.includes(u) && !isLogo(u)) out.push(u); if(out.length>=n) break; } return out; }catch(e){} return []; }
async function ddg(q,n){ try{ const r=await fetch('https://html.duckduckgo.com/html/?q='+encodeURIComponent(q),{headers:{'User-Agent':'Mozilla/5.0'}}); const h=await r.text(); const out=[]; const re=/uddg=([^\"&]+)/g; let m; while((m=re.exec(h))!==null){ try{ let u=decodeURIComponent(m[1]); if(u.startsWith('http') && !isLogo(u) && (u.includes('.jpg')||u.includes('.png')||u.includes('.jpeg')||u.includes('.webp'))) if(!out.includes(u)) out.push(u); }catch(e){} if(out.length>=n) break; } return out; }catch(e){} return []; }


async function wikiPics(q,n){ try{
  const title = q.split(' ')[0];
  const r = await fetch('https://en.wikipedia.org/w/api.php?action=query&format=json&titles='+encodeURIComponent(title)+'&prop=pageimages|images&piprop=original&pithumbsize=800&origin=*');
  const j = await r.json();
  const pages = Object.values(j.query?.pages||{});
  let out = [];
  for(const pg of pages){ if(pg.original?.source) out.push(pg.original.source); if(pg.thumbnail?.source) out.push(pg.thumbnail.source); }
  // also try media-list for more pics
  try{
    const r2 = await fetch('https://en.wikipedia.org/api/rest_v1/page/media-list/'+encodeURIComponent(title));
    const j2 = await r2.json();
    const items = j2.items||[];
    for(const it of items){ const u = it.srcset?.[0]?.src || it.src; if(u && (u.includes('.jpg')||u.includes('.png')||u.includes('.jpeg'))) out.push(u.startsWith('http')?u:'https:'+u); }
  }catch(e){}
  return [...new Set(out)].slice(0,n);
}catch(e){ return []; } }
async function openverse(q,n){ try{ const r=await fetch('https://api.openverse.org/v1/images/?q='+encodeURIComponent(q)+'&page_size='+n+'&filter_dead=false',{headers:{'User-Agent':'NewBot/1.0'}}); const j=await r.json(); return (j.results||[]).map(x=>x.url||x.foreign_landing_url).filter(Boolean); }catch(e){ return []; } }
async function commons(q,n){ try{ const r=await fetch('https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrsearch='+encodeURIComponent(q)+' filetype:bitmap&gsrnamespace=6&gsrlimit='+n+'&prop=imageinfo&iiprop=url&iiurlwidth=800&origin=*'); const j=await r.json(); const pages=Object.values(j.query?.pages||{}); return pages.map(pg=>pg.imageinfo?.[0]?.thumburl||pg.imageinfo?.[0]?.url).filter(Boolean); }catch(e){ return []; } }
async function dog(q){ try{ if(!q.includes('dog')) return []; const r=await fetch('https://dog.ceo/api/breeds/image/random/8'); const j=await r.json(); return j.message||[]; }catch(e){} return []; }
async function cat(q){ try{ if(!q.includes('cat')) return []; const r=await fetch('https://api.thecatapi.com/v1/images/search?limit=8'); const j=await r.json(); return j.map(x=>x.url); }catch(e){} return []; }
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
      if(BLOCK.some(b=>qLow.includes(b))){ await sock.sendMessage(jid,{text:'⛔ I no fit send that kind picture.'}); return; }
      const mapped=FAMOUS[qLow]||rest;
      await sock.sendMessage(jid,{text:`🔍 Searching ${count} pic(s) of ${mapped}...`});
      const offset=Math.floor(Math.random()*20);
      let all=[];
      if(qLow.includes('dog')||qLow.includes('cat')||qLow.includes('tiger')||qLow.includes('fox')){
        const d=await dog(qLow); const c=await cat(qLow); all.push(...d,...c);
        const b=await bing(mapped,25,offset); all.push(...b.filter(u=>!isBad(u,qLow)));
      } else {
        const w1=await wiki(mapped); all.push(...w1);
        const fd=await fandom(mapped); all.push(...fd);
        const b1=await bing(mapped,30,offset); all.push(...b1.filter(u=>!isBad(u,qLow)));
        const b2=await bing(mapped+' 2024',20,offset); all.push(...b2.filter(u=>!isBad(u,qLow)));
        const y=await yahoo(mapped,20); all.push(...y.filter(u=>!isBad(u,qLow)));
        const d=await ddg(mapped,20); all.push(...d.filter(u=>!isBad(u,qLow)));
      const w=await wikiPics(mapped,10); all.push(...w.filter(u=>!isBad(u,qLow)));
      const o=await openverse(mapped,30); all.push(...o.filter(u=>!isBad(u,qLow)));
      const cm=await commons(mapped,30); all.push(...cm.filter(u=>!isBad(u,qLow)));
      }
      let seen=new Set(); let uniq=[];
      for(const u of all){ const c=cleanUrl(u); if(!seen.has(c) && !isBad(u,qLow)){ seen.add(c); uniq.push(u); } }
    // SHUFFLE-FIX: randomise every time
    for(let i=uniq.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [uniq[i],uniq[j]]=[uniq[j],uniq[i]]; }
      uniq=shuffle(uniq);
      if(!uniq.length){ await sock.sendMessage(jid,{text:'No photo found for '+rest+', try again in 1 min'}); return; }
      let sent=0; let sentClean=new Set();
      for(const url of uniq){
        if(sent>=count) break;
        const c=cleanUrl(url); if(sentClean.has(c)) continue;
        try{ const buf=await getBuf(url); await sock.sendMessage(jid,{image:buf,caption:`📷 ${mapped} | ✨ NEWBOT`}); sent++; sentClean.add(c); }catch(e){ continue; }
      }
      if(sent===0) await sock.sendMessage(jid,{text:'Photos found but them no load, try again'});
      else if(sent<count) await sock.sendMessage(jid,{text:`Na only ${sent} different pics I see now, ask again for more - e go shuffle again`});
    }
  });
}
start();
