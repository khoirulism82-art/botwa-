const { default: makeWASocket, useMultiFileAuthState } = require('@whiskeysockets/baileys')
const pino = require('pino')
async function start() {
  const { state, saveCreds } = await useMultiFileAuthState('session')
  const sock = makeWASocket({ auth: state, logger: pino({level: 'silent'}), printQRInTerminal: true })
  sock.ev.on('creds.update', saveCreds)
  if (!sock.authState.creds.registered) {
    const phone = process.env.PHONE_NUMBER
    if (phone) {
      setTimeout(async () => {
        const code = await sock.requestPairingCode(phone)
        console.log('PAIRING CODE KAMU:', code)
      }, 3000)
    }
  }
  sock.ev.on('connection.update', (u) => {
    console.log('Status:', u.connection)
    if (u.connection === 'open') console.log('BOT UDAH NYAMBUNG!')
  })
  sock.ev.on('messages.upsert', async (m) => {
    const msg = m.messages[0]
    if (!msg.message || msg.key.fromMe) return
    const text = msg.message.conversation || msg.message.extendedTextMessage?.text || ''
    if (text.toLowerCase() === 'halo') {
      await sock.sendMessage(msg.key.remoteJid, { text: 'Halo juga bro! Bot aktif' })
    }
  })
}
start()
