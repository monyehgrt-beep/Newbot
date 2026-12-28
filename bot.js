require('./server.js');
const {default: makeWASocket, useMultiFileAuthState} = require('@whiskeysockets/baileys');
const pino = require('pino');
const SITES = ["1. Jikan - Anime (Main for Anime)","2. Danbooru - Anime Art","3. Kitsu - Anime Characters (Exact Match Only)","4. DuckDuckGo Images - Celebrities & Real People","5. Bing Images - Celebrities","6. Google Images - Real People","7. Unsplash - Cars, Places, Things","8. Pexels - Real Photos","9. Pinterest - Trending Pictures","10. Wikimedia Commons - All Pictures","11. NASA - Space Pictures","12. Wikipedia - People, Places, Things","13. Picsum - Random Pictures"];
let seen = {};
function parseImageCmd(text){
  let rest = text.slice(6).trim();
  let count = 1;
  let m = rest.match(/\b(\d+)\b/);
  if(m){ count = parseInt(m[1]); if(count>10) count=10; rest = rest.replace(m[0],''); }
  rest = rest.replace(/\b(pictures?|pics?|images?|photos?|of|for)\b/gi,'').replace(/\s+/g,' ').trim();
  return {q: rest, count};
}
function isNew(q, url){ let k=q.toLowerCase(); if(!seen[k]) seen[k]=[]; if(seen[k].includes(url)) return false; seen[k].push(url); if(seen[k].length>60) seen[k]=seen[k].slice(-20); return true; }
function isBad(title,q){ let t=(title||'').toLowerCase(); if(t.includes('cosplay')||t.includes('costume')||t.includes('comic con')||t.includes('mcm expo')||t.includes('convention')||t.includes('cosplayer')||t.includes('halloween')||t.includes('dressed as')) return true; if(q.toLowerCase()==='rema' && (t.includes('1000')||t.includes('supermarket')||t.includes('moth')||t.includes("bob's")||t.includes('hamburger')||t.includes('boat'))) return true; if(t.includes('cucumber') && !q.toLowerCase().includes('cucumber')) return true; if(t.includes('logo') && !q.toLowerCase().includes('logo')) return true; return false; }
const REAL_PEOPLE = ['ice spice','cardi b','rema','wizkid','davido','burna boy','ayra starr','tems','asake','seyi vibez','nicki minaj','doja cat','megan thee stallion','beyonce','rihanna','taylor swift','ariana grande','selena gomez','justin bieber','drake','kendrick lamar','travis scott','billie eilish','olivia rodrigo','sza','kanye west','eminem','chris brown','usher','adele','ed sheeran','dua lipa','miley cyrus'];
const ANIME_FULL = {'goku':'Son Goku','vegeta':'Vegeta','muzan':'Muzan Kibutsuji','tanjiro':'Tanjiro Kamado','nezuko':'Nezuko Kamado','zenitsu':'Zenitsu Agatsuma','inosuke':'Inosuke Hashibira','gojo':'Satoru Gojo','sukuna':'Ryomen Sukuna','naruto':'Naruto Uzumaki','luffy':'Monkey D. Luffy','itachi':'Itachi Uchiha','sasuke':'Sasuke Uchiha','zoro':'Roronoa Zoro','levi':'Levi Ackerman','eren':'Eren Yeager'};
const ANIME_NAMES = Object.keys(ANIME_FULL).concat(['madara','kakashi','one piece','dragon ball','jujutsu','demon slayer','bleach','chainsaw','frieren','anya','loid','shinobu','mitsuri','obanai','sanemi','gyomei','akaza','doma','kokushibo','yoriichi','rengoku','tengen','giyu','kanao','genya','killua','gon','hisoka','kurapika','saitama','genos','deku','bakugo','todoroki','all might','aizen','ichigo','rukia','kenpachi','ash','pikachu','charizard','nami','sanji','ace','law','mihawk','boruto','hinata','sakura','obito','jiraiya','tsunade','gaara','yamcha','krillin','piccolo','frieza','cell','buu','broly','beerus','whis','inuyasha','kagome','sesshomaru']);
function isExactAnime(charName, qlow, fullName){ let cn=charName.toLowerCase().trim(); let fn=fullName.toLowerCase().trim(); if(cn===fn) return true; if(qlow==='goku' && cn==='son goku') return true; if(qlow==='muzan' && cn==='muzan kibutsuji') return true; if(qlow==='tanjiro' && cn==='tanjiro kamado') return true; if(qlow==='gojo' && cn==='satoru gojo') return true; if(qlow==='sukuna' && cn==='ryomen sukuna') return true; if(qlow==='naruto' && cn==='naruto uzumaki') return true; if(qlow==='luffy' && (cn==='monkey d. luffy' || cn==='monkey d luffy')) return true; return false; }
async function getDuckDuckGo(q,count,extra){ let out=[]; try{ let searchQ=extra||q; let r1=await fetch(`https://duckduckgo.com/?q=${encodeURIComponent(searchQ)}&iax=images&ia=images`,{headers:{'User-Agent':'Mozilla/5.0'}}); let html1=await r1.text(); let vqd=(html1.match(/vqd=["']([^"']+)["']/)||[])[1]||(html1.match(/vqd=([0-9\-]+)/)||[])[1]; if(vqd){ let r2=await fetch(`https://duckduckgo.com/i.js?l=us-en&o=json&q=${encodeURIComponent(searchQ)}&vqd=${vqd}&f=,,,,,&p=1`,{headers:{'User-Agent':'Mozilla/5.0','Referer':'https://duckduckgo.com/'}}); let j=await r2.json(); for(let it of (j.results||[])){ if(out.length>=count) break; let u=it.image||it.thumbnail; if(u && !isBad(it.title||'',q) && isNew(q,u)) out.push({url:u, caption:`📸 ${q} | Source: DuckDuckGo Images`}); } } }catch(e){} return out; }
async function getBing(q,count,extra){ let out=[]; try{ let r=await fetch(`https://www.bing.com/images/search?q=${encodeURIComponent(extra||q)}&count=30&first=${Math.floor(Math.random()*15)}`,{headers:{'User-Agent':'Mozilla/5.0'}}); let html=await r.text(); let ms=[...html.matchAll(/"murl":"(https:[^"]+\.(?:jpg|jpeg|png|webp)[^"]*)"/gi)].map(m=>m[1]); for(let u of [...new Set(ms)]){ if(out.length>=count) break; if(isNew(q,u)) out.push({url:u, caption:`📸 ${q} | Source: Bing Images`}); } }catch(e){} return out; }
async function getGoogle(q,count,extra){ let out=[]; try{ let r=await fetch(`https://www.google.com/search?tbm=isch&q=${encodeURIComponent(extra||q)}`,{headers:{'User-Agent':'Mozilla/5.0'}}); let html=await r.text(); let ms=[...html.matchAll(/"ou":"(https:[^"]+\.(?:jpg|jpeg|png|webp)[^"]*)"/gi)].map(m=>m[1]); for(let u of [...new Set(ms)].slice(0,20)){ if(out.length>=count) break; if(isNew(q,u)) out.push({url:u, caption:`📸 ${q} | Source: Google Images`}); } }catch(e){} return out; }
async function getUnsplash(q,count){ let out=[]; try{ let r=await fetch(`https://unsplash.com/napi/search/photos?query=${encodeURIComponent(q)}&per_page=20&page=${1+Math.floor(Math.random()*3)}`,{headers:{'User-Agent':'Mozilla/5.0'}}); let j=await r.json(); for(let p of (j.results||[]).sort(()=>Math.random()-0.5)){ if(out.length>=count) break; let u=p.urls?.regular; if(u && isNew(q,u)) out.push({url:u, caption:`📸 ${q} | Source: Unsplash`}); } }catch(e){} return out; }
async function getPexels(q,count){ let out=[]; try{ let r=await fetch(`https://www.pexels.com/search/${encodeURIComponent(q)}/`,{headers:{'User-Agent':'Mozilla/5.0'}}); let html=await r.text(); let ms=[...html.matchAll(/https:\/\/images\.pexels\.com\/photos\/[^"\\]+\.(?:jpeg|jpg|png)/gi)].map(m=>m[0]); for(let u of [...new Set(ms)]){ if(out.length>=count) break; if(isNew(q,u)) out.push({url:u, caption:`📸 ${q} | Source: Pexels`}); } }catch(e){} return out; }
async function getPinterest(q,count){ let out=[]; try{ let r=await fetch(`https://www.pinterest.com/search/pins/?q=${encodeURIComponent(q)}`,{headers:{'User-Agent':'Mozilla/5.0'}}); let html=await r.text(); let ms=[...html.matchAll(/https:\/\/i\.pinimg\.com\/736x\/[a-z0-9\/\._-]+\.(?:jpg|png|webp)/gi)].map(m=>m[0]); for(let u of [...new Set(ms)]){ if(out.length>=count) break; let f=u.replace('/736x/','/originals/'); if(isNew(q,f)) out.push({url:f, caption:`📸 ${q} | Source: Pinterest`}); } }catch(e){} return out; }
async function getWikimedia(q,count){ let out=[]; try{ let searchQ=q; if(q.toLowerCase()==='rema') searchQ='Rema singer musician'; let off=Math.floor(Math.random()*10); let r=await fetch(`https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(searchQ)}&gsrnamespace=6&gsrlimit=20&gsroffset=${off}&prop=imageinfo&iiprop=url&format=json`); let j=await r.json(); let pages=j.query?.pages?Object.values(j.query.pages):[]; for(let p of pages.sort(()=>Math.random()-0.5)){ if(out.length>=count) break; let u=p.imageinfo?.[0]?.url; if(u && !isBad(p.title||'',q) && isNew(q,u)) out.push({url:u, caption:`📸 ${q} | Source: Wikimedia Commons`}); } }catch(e){} return out; }
async function getImages(q,count){
  let out=[]; const query=encodeURIComponent(q); const qlow=q.toLowerCase();
  let isRealPerson = REAL_PEOPLE.some(n=>qlow===n || qlow.includes(n));
  let isAnime = !isRealPerson && ANIME_NAMES.some(n=>qlow===n || qlow.includes(n));
  let fullName = ANIME_FULL[qlow] || q;
  if(isAnime && !isRealPerson){
    let jikanChars=[], danbooru=[], kitsu=[];
    try{ for(let name of [fullName, q]){ let r=await fetch(`https://api.jikan.moe/v4/characters?q=${encodeURIComponent(name)}&limit=10`); let j=await r.json(); for(let c of (j.data||[])){ let u=c.images?.jpg?.image_url; if(u && isExactAnime(c.name, qlow, fullName)) jikanChars.push({name:c.name,url:u}); } if(jikanChars.length>0) break; } }catch(e){}
    try{ let tags = [fullName.toLowerCase().replace(/[^a-z0-9]+/g,'_'), qlow+'_kibutsuji', qlow+'_kamado', 'son_goku']; for(let tag of [...new Set(tags)]){ let r=await fetch(`https://danbooru.donmai.us/posts.json?tags=${tag}&limit=15&random=true`); let j=await r.json(); for(let p of (j||[])){ let u=p.large_file_url||p.file_url; if(u) danbooru.push(u); } if(danbooru.length>=5) break; } }catch(e){}
    try{ let r=await fetch(`https://kitsu.io/api/edge/characters?filter[name]=${encodeURIComponent(fullName)}&page[limit]=10`); let j=await r.json(); for(let c of (j.data||[])){ let u=c.attributes?.image?.original; let n=c.attributes?.name||''; if(u && isExactAnime(n, qlow, fullName)) kitsu.push({name:n,url:u}); } }catch(e){}
    for(let c of jikanChars){ if(out.length>=count) break; if(isNew(q,c.url)) out.push({url:c.url, caption:`📸 ${c.name} | Source: Jikan`}); }
    for(let u of danbooru){ if(out.length>=count) break; if(isNew(q,u)) out.push({url:u, caption:`📸 ${q} | Source: Danbooru`}); }
    for(let c of kitsu){ if(out.length>=count) break; if(isNew(q,c.url)) out.push({url:c.url, caption:`📸 ${c.name} | Source: Kitsu`}); }
    if(out.length<count){ try{ let r=await fetch(`https://api.jikan.moe/v4/anime?q=${query}&limit=10`); let j=await r.json(); for(let a of (j.data||[])){ if(out.length>=count) break; let u=a.images?.jpg?.large_image_url||a.images?.jpg?.image_url; if(u && isNew(q,u)) out.push({url:u, caption:`📸 ${a.title} | Source: Jikan`}); } }catch(e){} }
    if(out.length<count){ let d = await getDuckDuckGo(q, count-out.length, fullName + ' anime character'); for(let x of d){ if(out.length>=count) break; out.push(x); } }
    if(out.length<count){ let b = await getBing(q, count-out.length, fullName + ' anime'); for(let x of b){ if(out.length>=count) break; out.push(x); } }
    return out;
  }
  let sources = [getDuckDuckGo, getBing, getGoogle, getWikimedia, getPinterest, getUnsplash, getPexels];
  sources = sources.sort(()=>Math.random()-0.5);
  if(isRealPerson) sources = [getDuckDuckGo, ...sources.filter(f=>f!==getDuckDuckGo)];
  for(let fn of sources){ if(out.length>=count) break; let res; if(fn===getDuckDuckGo) res = await fn(q, count-out.length, q.toLowerCase()==='rema' ? 'Rema singer Nigerian musician' : q.toLowerCase()==='ice spice' ? 'Ice Spice rapper' : REAL_PEOPLE.includes(qlow) ? q+' singer' : q); else if(fn===getBing || fn===getGoogle) res = await fn(q, count-out.length, REAL_PEOPLE.includes(qlow) ? q+' singer' : q); else res = await fn(q, count-out.length); for(let x of res){ if(out.length>=count) break; out.push(x); } }
  if(out.length<count){ try{ let r=await fetch(`https://images-api.nasa.gov/search?q=${query}&media_type=image&page=1&page_size=10`); let j=await r.json(); for(let it of (j.collection?.items||[])){ if(out.length>=count) break; let link=it.links?.[0]?.href; if(link && isNew(q,link)) out.push({url:link, caption:`📸 ${q} | Source: NASA`}); } }catch(e){} }
  if(out.length===0){ try{ let title = q.toLowerCase()==='rema' ? 'Rema (musician)' : q; let r=await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`); let j=await r.json(); if(j.thumbnail?.source && !isBad(j.title,q)) out.push({url:j.thumbnail.source, caption:`📸 ${j.title} | Source: Wikipedia`}); }catch(e){} }
  if(out.length===0 && qlow==='random'){ for(let i=0;i<count;i++) out.push({url:`https://picsum.photos/800/800?random=${Date.now()+i}`, caption:`📸 Random | Source: Picsum`}); }
  return out;
}
async function start(){
  const {state, saveCreds} = await useMultiFileAuthState('auth');
  const sock = makeWASocket({auth: state, printQRInTerminal: false, logger: pino({level:'silent'}), browser: ['NewBot','Chrome','1.0']});
  sock.ev.on('creds.update', saveCreds);
  if(!state.creds.registered){
    let phone = process.env.PHONE_NUMBER || '2349125734722';
    let tries=0; let iv=setInterval(async()=>{ try{ const code=await sock.requestPairingCode(phone); console.log('PAIRING CODE: '+code); clearInterval(iv); }catch(e){ tries++; console.log('PAIRING RETRY '+tries); if(tries>20) clearInterval(iv); } },5000);
  }
  sock.ev.on('connection.update', (u)=>{ console.log('STATUS:', u.connection); if(u.connection==='open') console.log('BOT CONNECTED'); });
  sock.ev.on('messages.upsert', async ({messages})=>{
    try{
      const m=messages[0]; if(!m.message || m.key.fromMe) return;
      const text=m.message.conversation || m.message.extendedTextMessage?.text || '';
      const from=m.key.remoteJid; const low=text.toLowerCase().trim();
      if(low==='.menu' || low==='.help'){ await sock.sendMessage(from, {text:`🤖 BOT MENU\n\nCommands:\n.image <name> - Get 1 picture\n.image 3 <name> - Get 3 different pictures\n.image 3 picture of Rema - Get 3 pictures of Rema\n.image random - Get a random picture\n.menu - Show this menu\n\nWebsites Connected:\n${SITES.join('\n')}\n\nYou will receive a different picture each time you ask for the same name.`}); return; }
      if(!low.startsWith('.image')) return;
      const {q,count}=parseImageCmd(text);
      if(!q){ await sock.sendMessage(from, {text:'Please use it like this:\n.image Rema\n.image 3 picture of Rema'}); return; }
      await sock.sendMessage(from, {text:`Searching for ${count} picture(s) of ${q}...`});
      const res=await getImages(q,count);
      if(!res.length){ await sock.sendMessage(from, {text:`Sorry, I could not find a picture for ${q}. Please try another name.`}); return; }
      for(let img of res){ await sock.sendMessage(from, {image:{url: img.url}, caption: img.caption}); }
    }catch(e){ console.log('MSG ERR '+e.message); }
  });
}
start();
