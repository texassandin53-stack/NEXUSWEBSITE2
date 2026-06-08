const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron')
const path = require('path')
const fs = require('fs')
const os = require('os')
const https = require('https')

let win

function createWindow() {
  win = new BrowserWindow({
    width: 1380,
    height: 900,
    minWidth: 1060,
    minHeight: 700,
    backgroundColor: '#050a14',
    frame: false,
    titleBarStyle: 'hidden',
    titleBarOverlay: process.platform === 'win32' ? {
      color: '#050a14', symbolColor: '#4a7cff', height: 40
    } : false,
    trafficLightPosition: { x: 16, y: 14 },
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  })
  win.loadFile(path.join(__dirname, 'index.html'))
}

app.whenReady().then(createWindow)
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit() })
app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow() })

// Window controls
ipcMain.on('win-min',   () => win?.minimize())
ipcMain.on('win-max',   () => win?.isMaximized() ? win.unmaximize() : win.maximize())
ipcMain.on('win-close', () => win?.close())

// Read files/folders
ipcMain.handle('pick-files', async () => {
  const { filePaths } = await dialog.showOpenDialog(win, {
    title: 'Select source files or project folder',
    properties: ['openFile', 'openDirectory', 'multiSelections'],
    filters: [
      { name: 'Source Files', extensions: ['java','kt','gradle','kts','toml','json','properties','yml','yaml','md','txt'] },
      { name: 'All Files', extensions: ['*'] }
    ]
  })
  if (!filePaths?.length) return []
  const out = []
  for (const p of filePaths) collect(p, out, path.dirname(p))
  return out
})

ipcMain.handle('read-paths', async (_, paths) => {
  const out = []
  for (const p of paths) { try { collect(p, out, path.dirname(p)) } catch(_) {} }
  return out
})

function collect(p, out, root) {
  try {
    const stat = fs.statSync(p)
    if (stat.isDirectory()) {
      for (const n of fs.readdirSync(p)) collect(path.join(p, n), out, root)
    } else if (/\.(java|kt|gradle|kts|json|toml|properties|yml|yaml|md|txt)$/i.test(p)) {
      const content = fs.readFileSync(p, 'utf-8')
      // Skip binary-like or very large files
      if (content.length > 500_000) return
      out.push({ path: p, name: path.basename(p), rel: path.relative(root, p), content })
    }
  } catch(_) {}
}

// Save output project
ipcMain.handle('save-output', async (_, files) => {
  const { filePath } = await dialog.showSaveDialog(win, {
    title: 'Export ported project',
    defaultPath: path.join(os.homedir(), 'ported-project'),
    buttonLabel: 'Export here'
  })
  if (!filePath) return null
  fs.mkdirSync(filePath, { recursive: true })
  for (const f of files) {
    const dest = path.join(filePath, f.rel || f.name)
    fs.mkdirSync(path.dirname(dest), { recursive: true })
    fs.writeFileSync(dest, f.content, 'utf-8')
  }
  shell.openPath(filePath)
  return filePath
})

// Save single file
ipcMain.handle('save-file', async (_, { path: p, content }) => {
  try { fs.writeFileSync(p, content, 'utf-8'); return true } catch(_) { return false }
})

// Claude API — native https, streaming, retry support
ipcMain.handle('claude', async (event, { key, system, userMsg, model }) => {
  return new Promise((resolve, reject) => {
    const body = JSON.stringify({
      model: model || 'claude-sonnet-4-5',
      max_tokens: 8192,
      system,
      messages: [{ role: 'user', content: userMsg }],
      stream: true
    })
    const req = https.request({
      hostname: 'api.anthropic.com',
      path: '/v1/messages',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(body),
        'x-api-key': key,
        'anthropic-version': '2023-06-01'
      }
    }, res => {
      if (res.statusCode !== 200) {
        let e = ''
        res.on('data', d => e += d)
        res.on('end', () => {
          try { reject(new Error(JSON.parse(e).error?.message || `HTTP ${res.statusCode}`)) }
          catch { reject(new Error(`HTTP ${res.statusCode}`)) }
        })
        return
      }
      let full = '', buf = ''
      res.on('data', chunk => {
        buf += chunk.toString()
        const lines = buf.split('\n'); buf = lines.pop()
        for (const line of lines) {
          if (!line.startsWith('data: ')) continue
          const d = line.slice(6).trim()
          if (d === '[DONE]') continue
          try {
            const p = JSON.parse(d)
            if (p.delta?.text) { full += p.delta.text; event.sender.send('chunk', p.delta.text) }
          } catch(_) {}
        }
      })
      res.on('end', () => resolve(full))
      res.on('error', reject)
    })
    req.on('error', reject)
    req.write(body)
    req.end()
  })
})
