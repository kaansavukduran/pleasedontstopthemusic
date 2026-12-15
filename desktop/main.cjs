'use strict';

const { app, BrowserWindow, Menu, net, protocol, session } = require('electron');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { assetPath, offlineURL, contentPolicy } = require('./policy.cjs');

const root = path.resolve(__dirname, app.isPackaged ? 'web' : '../web');
const home = 'music://app/';
protocol.registerSchemesAsPrivileged([{
  scheme: 'music',
  privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true }
}]);

async function loadAsset(request) {
  const file = assetPath(root, request.url);
  if (!file || !['GET', 'HEAD'].includes(request.method)) return new Response(null, { status: 403 });
  const range = request.headers.get('range');
  try {
    // The default session reads only the resolved package path. The renderer
    // runs in its own partition without file: or network access.
    const result = await net.fetch(pathToFileURL(file).href, {
      method: request.method, headers: range ? { range } : {}
    });
    const headers = new Headers(result.headers);
    const mime = {
      '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript',
      '.json': 'application/json', '.css': 'text/css', '.svg': 'image/svg+xml'
    }[path.extname(file)];
    if (mime) headers.set('Content-Type', mime + '; charset=utf-8');
    headers.set('Content-Security-Policy', contentPolicy);
    return new Response(result.body, { headers, status: result.status });
  } catch {
    return new Response(null, { status: 404 });
  }
}

app.whenReady().then(() => {
  const offline = session.fromPartition('persist:score');
  offline.protocol.handle('music', loadAsset);
  offline.setPermissionRequestHandler((_wc, _permission, done) => done(false));
  offline.setPermissionCheckHandler(() => false);
  offline.webRequest.onBeforeRequest((request, done) => done({ cancel: !offlineURL(request.url) }));
  offline.on('will-download', (_event, item) => {
    item.setSaveDialogOptions({ defaultPath: path.join(app.getPath('downloads'), path.basename(item.getFilename())) });
  });

  Menu.setApplicationMenu(null);
  const main = new BrowserWindow({
    title: 'Please Don’t Stop the Music',
    width: 1330, height: 830, minWidth: 640, minHeight: 440,
    backgroundColor: '#191b20',
    icon: path.join(__dirname, 'icon.png'),
    webPreferences: {
      sandbox: true, nodeIntegration: false, contextIsolation: true,
      webSecurity: true, session: offline
    }
  });
  main.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  main.webContents.on('will-navigate', (event, url) => {
    if (!url.startsWith(home)) event.preventDefault();
  });
  main.loadURL(home);
});

app.on('window-all-closed', () => app.quit());
