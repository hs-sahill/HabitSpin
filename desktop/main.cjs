const { app, BrowserWindow, net, protocol } = require('electron')
const { existsSync } = require('node:fs')
const path = require('node:path')
const { pathToFileURL } = require('node:url')

const appUrl = 'sidequest://app/'
const assetsDirectory = path.join(__dirname, 'dist')

// Keep the original profile and origin for existing desktop saves.
const legacyProfile = path.join(app.getPath('appData'), 'sidequest')
if (!app.commandLine.hasSwitch('user-data-dir') && existsSync(path.join(legacyProfile, 'Local Storage'))) {
  app.setPath('userData', legacyProfile)
}

protocol.registerSchemesAsPrivileged([
  { scheme: 'sidequest', privileges: { standard: true, secure: true } },
])

function serveAsset(request) {
  const url = new URL(request.url)
  let pathname
  try {
    pathname = decodeURIComponent(url.pathname)
  } catch {
    return new Response(null, { status: 400 })
  }

  if (url.host !== 'app' || /[\\:\0]/.test(pathname)) {
    return new Response(null, { status: 404 })
  }

  const file = path.resolve(assetsDirectory, pathname === '/' ? 'index.html' : `.${pathname}`)
  const relativePath = path.relative(assetsDirectory, file)
  if (relativePath === '..' || relativePath.startsWith(`..${path.sep}`) || path.isAbsolute(relativePath)) {
    return new Response(null, { status: 404 })
  }

  return net.fetch(pathToFileURL(file).href).catch(() => new Response(null, { status: 404 }))
}

app.whenReady().then(() => {
  app.setAppUserModelId('io.github.hs-sahill.habitspin')
  protocol.handle('sidequest', serveAsset)

  const window = new BrowserWindow({
    title: 'HabitSpin',
    width: 1050,
    height: 800,
    minWidth: 360,
    minHeight: 540,
    backgroundColor: '#09090b',
    autoHideMenuBar: true,
    icon: path.join(assetsDirectory, 'icon-512.png'),
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  })

  window.webContents.session.webRequest.onBeforeRequest(
    { urls: ['http://*/*', 'https://*/*', 'ws://*/*', 'wss://*/*'] },
    (_details, callback) => callback({ cancel: true }),
  )
  window.webContents.on('will-navigate', (event) => event.preventDefault())
  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))
  return window.loadURL(appUrl)
}).catch((error) => {
  console.error('Could not start HabitSpin:', error)
  app.exit(1)
})

app.on('window-all-closed', () => app.quit())
