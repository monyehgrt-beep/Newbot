const { default: makeWASocket, useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion } = require('@whiskeysockets/baileys');
const http = require('http');
http.createServer((req,res)=>{res.end('Bot is alive')}).listen(process.env.PORT || 10000, ()=> console.log('Web server on 10000'));

async function start() {
  const { state, saveCreds } = await useMultiFileAuthState('auth');
  const { version } = await fetchLatestBaileysVersion();
  const sock = makeWASocket({ version, auth: state, printQRInTerminal: false, browser: ['NewBot','Chrome','1.0'] });
  sock.ev.on('creds.update', saveCreds);
  const num = process.env.PHONE_NUMBER;
  if (num && !sock.authState.creds.registered) {
    setTimeout(async () => {
      try {
        const code = await sock.requestPairingCode(num);
        console.log('PAIRING CODE: ' + code);
      } catch(e){ console.log('Pairing error: '+e.message) }
    }, 3000);
  }
  sock.ev.on('connection.update', async (u) => {
    console.log('STATUS: ' + u.connection);
    if (u.connection === 'open') console.log('BOT CONNECTED ✅');
    if (u.connection === 'close') {
      const reason = u.lastDisconnect?.error?.output?.statusCode;
      console.log('Close reason: ' + reason);
      if (reason !== DisconnectReason.loggedOut) {
        console.log('Reconnecting in 3s...');
        setTimeout(start, 3000);
      } else {
        console.log('Logged out - need new pairing');
      }
    }
  });
  sock.ev.on('messages.upsert', async ({messages}) => {
    const m = messages[0];
    if(!m.message || m.key.fromMe) return;
    const text = m.message.conversation || m.message.extendedTextMessage?.text || '';
    if(text.toLowerCase() === 'hi' || text.toLowerCase() === 'hello'){
      await sock.sendMessage(m.key.remoteJid, { text: 'Hello! Bot is alive ✅' });
    }
  });
}
start();
