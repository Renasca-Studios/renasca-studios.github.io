'use strict'

const statusLine = document.querySelector('#status')
const button = document.querySelector('#download')
const details = document.querySelector('#details')
const hex = bytes => Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, '0')).join('')

async function decrypt(key, bytes, type) {
  return crypto.subtle.decrypt({
    name: 'AES-GCM',
    iv: bytes.slice(0, 12),
    additionalData: new TextEncoder().encode('neofactum/' + type + '/v1')
  }, key, bytes.slice(12))
}

async function request(path) {
  const response = await fetch(path, {cache: 'no-store', credentials: 'omit', redirect: 'error'})
  if (!response.ok) throw new Error('Unavailable')
  return response
}

async function download(key, pack) {
  const label = button.textContent
  button.disabled = true
  button.textContent = 'Downloading…'
  statusLine.textContent = ''
  try {
    const reader = (await request(pack.path)).body.getReader()
    const encrypted = new Uint8Array(pack.size + 28)
    let offset = 0
    while (true) {
      const {done, value} = await reader.read()
      if (done) break
      encrypted.set(value, offset)
      offset += value.length
      button.textContent = 'Downloading ' + Math.floor(100 * offset / encrypted.length) + '%'
    }
    button.textContent = 'Verifying…'
    const file = await decrypt(key, encrypted, 'pack')
    if (file.byteLength !== pack.size || hex(await crypto.subtle.digest('SHA-256', file)) !== pack.sha256) {
      throw new Error('Invalid file')
    }
    const a = document.createElement('a')
    a.download = pack.filename
    a.href = URL.createObjectURL(new Blob([file], {type: 'application/octet-stream'}))
    document.body.append(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(a.href), 60000)
    statusLine.textContent = 'File verified. Check your browser downloads.'
  } catch {
    statusLine.textContent = 'Download interrupted. Refresh the page and try again.'
  } finally {
    button.textContent = label
    button.disabled = false
  }
}

async function start() {
  const fragment = location.hash.slice(1)
  if (!/^[0-9a-f]{64}$/i.test(fragment)) return
  statusLine.textContent = 'Checking for the latest version…'
  try {
    const secret = Uint8Array.from(fragment.match(/../g), pair => parseInt(pair, 16))
    const key = await crypto.subtle.importKey('raw', secret, 'AES-GCM', false, ['decrypt'])
    const response = await request('current.bin?v=' + Date.now())
    const metadata = await decrypt(key, await response.arrayBuffer(), 'meta')
    const pack = JSON.parse(new TextDecoder().decode(metadata))
    if (!/^pack-[0-9a-f]{24}\.bin$/.test(pack.path)) throw new Error('Invalid path')
    document.querySelector('#version').textContent = pack.version + ' for Minecraft ' + pack.game
    button.textContent = 'Download .mrpack (' + (pack.size / 1e6).toFixed(1) + ' MB)'
    button.onclick = () => download(key, pack)
    details.hidden = false
    statusLine.textContent = ''
  } catch (error) {
    statusLine.textContent = error.name === 'OperationError'
      ? 'This link is invalid. Copy the full link from Discord and try again.'
      : 'Couldn’t load the pack. Refresh the page to try again.'
  }
}

window.addEventListener('hashchange', () => location.reload())
start()
