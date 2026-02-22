import { app, shell, BrowserWindow, ipcMain, dialog } from 'electron'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'

import connectDB from './db';


async function authorizeUser(event, user) {
  const { login, password } = user;

  try {
    const response = await global.dbclient.query(
      `SELECT u.login, u.password, u.fullname, ur.role_name AS role
      FROM users u
      JOIN user_roles ur
      ON u.role_id = ur.id`
    );

    const user = response.rows.find(u =>
      u.login.trim().toLowerCase() === login.trim().toLowerCase() &&
      u.password.trim() === password.trim()
    );

    if (user) {
      return {
        login: user.login,
        fullname: user.fullname,
        role: user.role
      };
    } dialog.showErrorBox('пользователь не найден', 'попробуйте ввести другой логин и/или пароль');
  } catch (e) {
    dialog.showErrorBox('error','неверный логин или пароль');
    return 'error';
  }
}

async function getItems() {
  try {
  const response = await global.dbclient.query(
    `SELECT p.id, p.unit, p.price, s.name AS supplier, m.name AS manufacturer, 
    c.category_name AS category, t.name AS type, p.discount, p.count_left AS count, p.description, p.photo
    FROM products p
    JOIN types t
    ON p.type_id = t.id
    JOIN manufacturers m
    ON p.manufacturer_id = m.id
    JOIN suppliers s 
    ON p.supplier_id = s.id
    JOIN categories c
    ON p.category_id = c.id
    ORDER BY p.id
    `
  );
  return response.rows;
  }
  catch (e) {
    dialog.showErrorBox("Ошибка", "Не удалось загрузить данные");
    return 'error';
  }
  
}


async function foo(event, data) {
  try {
    console.log(data)
    dialog.showMessageBox({ message: 'message back' })
  } catch (e) {
    dialog.showErrorBox('Ошибка', e)
  }
}

function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 900,
    height: 670,
    show: false,
    autoHideMenuBar: true,
    ...(process.platform === 'linux' ? { icon } : {}),
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false
    }
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow.show()
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

app.whenReady().then(async () => {
  electronApp.setAppUserModelId('com.electron')

  global.dbclient = await connectDB();

  ipcMain.handle('authorizeUser', authorizeUser);
  ipcMain.handle('getItems', getItems);

  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  createWindow()

  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
