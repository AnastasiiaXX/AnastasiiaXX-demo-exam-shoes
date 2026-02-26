import { app, shell, BrowserWindow, ipcMain, dialog } from 'electron';
import fs from 'fs';
import { join } from 'path';
import path from 'path';
import { electronApp, optimizer, is } from '@electron-toolkit/utils';

import connectDB from './db';

const IMAGES_DIR = is.dev 
  ? path.join(__dirname, '../../src/renderer/public/assets/products')
  : path.join(__dirname, '../renderer/public/assets/products');

async function saveImage(base64, fileName) {
  if (!base64) return 'picture.png';
  const buffer = Buffer.from(base64, 'base64');
  const filePath = path.join(IMAGES_DIR, fileName);
  fs.writeFileSync(filePath, buffer);
  return fileName;
}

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
        fullname: user.fullname,
        role: user.role
      };
    } 
    dialog.showErrorBox('пользователь не найден', 'попробуйте ввести другой логин и/или пароль');
  } catch (e) {
    dialog.showErrorBox('error','неверный логин или пароль');
    return 'error';
  }
}

async function getItems() {
  try {
  const response = await global.dbclient.query(
    `SELECT p.id, p.article, p.unit, p.price, s.name AS supplier, p.supplier_id, p.manufacturer_id, m.name AS manufacturer, 
    c.category_name AS category, p.category_id, p.type_id,
    t.name AS type, p.discount, p.count_left AS count, p.description, p.photo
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

async function addItem(event, item) {
  const {supplier_id, type_id, manufacturer_id, category_id, description, unit, price, discount,
      count_left, base64Image, fileName
     } = item;
  try {
    const imageName = await saveImage(base64Image, fileName);

    await global.dbclient.query(`
      INSERT INTO products (supplier_id, type_id, manufacturer_id, category_id, description, unit, price, discount,
      count_left, photo) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      `, [supplier_id, type_id, manufacturer_id, category_id, description, unit, price, discount,
      count_left, imageName]);
      dialog.showMessageBox({message: 'Товар успешно добавлен'});
      return 'success';
  } catch (e) {
    console.error(e);
    dialog.showErrorBox('Ошибка добавления', e.message || 'Не удалось добавить товар');
    return 'error';
  }
}

async function deleteItem(event, id, article) {
  try {
    const checkOrder = await global.dbclient.query(
      `SELECT id FROM order_items_count WHERE article = $1 LIMIT 1`, [article]
    );

    if (checkOrder.rows.length > 0) {
      dialog.showErrorBox('error', 'item is in an order, cannot delete');
      return 'error';
    }

    const imageQuery = await global.dbclient.query(
      `SELECT photo FROM products WHERE id = $1`, [id]
    );

    const image = imageQuery.rows[0]?.photo;

    await global.dbclient.query('DELETE FROM products WHERE id = $1', [id]);

    if (image && image !== 'picture.png') {
      const filePath = path.join(IMAGES_DIR, image);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }
    dialog.showMessageBox({message: 'Item deleted'});
    return 'success';
  } catch (e) {
    dialog.showErrorBox('Error deleting item', e.message);
    return 'error';
  }
}

async function updateItem(event, item) {
  const { id, type_id, category_id, supplier_id, manufacturer_id,
          description, unit, price, discount, count_left,
          base64Image, fileName, currentPhoto } = item;
  try {
    let imageName = currentPhoto;

    if (base64Image && fileName) {
      imageName = await saveImage(base64Image, fileName);
      if (currentPhoto && currentPhoto !== 'picture.png') {
        const oldPath = path.join(IMAGES_DIR, currentPhoto);
        if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      }
    }

    await global.dbclient.query(`
      UPDATE products SET
        type_id = $1,
        category_id = $2,
        supplier_id = $3,
        manufacturer_id = $4,
        description = $5,
        unit = $6,
        price = $7,
        discount = $8,
        count_left = $9,
        photo = $10
      WHERE id = $11
    `, [type_id, category_id, supplier_id, manufacturer_id,
        description, unit, price, discount, count_left, imageName, id]);

    dialog.showMessageBox({ message: 'Товар успешно обновлён' });
    return 'success';
  } catch(e) {
    console.error(e);
    dialog.showErrorBox('Ошибка обновления', e.message);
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
  ipcMain.handle('addItem', addItem);
  ipcMain.handle('deleteItem', deleteItem);
  ipcMain.handle('updateItem', updateItem);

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
