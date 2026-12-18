const { default: makeWASocket, useMultiFileAuthState } = require('@whiskeysockets/baileys')
const pino = require('pino')

async function start() {
  const { state, saveCreds } = await useMultiFileAuthState('session')
  const sock = makeWASocket({ auth: state, logger: pino({level: 'silent'}) })
  sock.ev.on('creds.update', saveCreds)
  sock.ev.on('connection.update', (u) => {
    console.log('Status:', u.connection)
  })
  sock.ev.on('messages.upsert', async (m) => {
    const msg = m.messages[0]
    if(!msg.message || msg.key.fromMe) return
    const text = msg.message.conversation || msg.message.extendedTextMessage?.text || ''
    if(text.toLowerCase() === 'halo') {
      await sock.sendMessage(msg.key.remoteJid, { text: 'Halo juga bro! Bot aktif' })
    }
  })
}
start()
