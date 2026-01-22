import { Tray, Menu, nativeImage, BrowserWindow, app } from 'electron';
import * as path from 'path';
import Store from 'electron-store';

export function createTray(mainWindow: BrowserWindow, store: Store): Tray {
  // 创建托盘图标
  const iconPath = path.join(__dirname, '../../assets/tray-icon.png');
  let trayIcon: nativeImage;

  try {
    trayIcon = nativeImage.createFromPath(iconPath);
    // macOS需要较小的图标
    if (process.platform === 'darwin') {
      trayIcon = trayIcon.resize({ width: 16, height: 16 });
    }
  } catch {
    // 如果图标不存在，创建一个空图标
    trayIcon = nativeImage.createEmpty();
  }

  const tray = new Tray(trayIcon);
  tray.setToolTip('OVO AI 伴侣');

  const updateContextMenu = () => {
    const alwaysOnTop = store.get('alwaysOnTop') as boolean;
    const voiceEnabled = store.get('voiceEnabled') as boolean;

    const contextMenu = Menu.buildFromTemplate([
      {
        label: '显示 OVO',
        click: () => {
          mainWindow.show();
          mainWindow.focus();
        },
      },
      {
        label: '隐藏 OVO',
        click: () => {
          mainWindow.hide();
        },
      },
      { type: 'separator' },
      {
        label: '置顶窗口',
        type: 'checkbox',
        checked: alwaysOnTop,
        click: (menuItem) => {
          store.set('alwaysOnTop', menuItem.checked);
          mainWindow.setAlwaysOnTop(menuItem.checked);
        },
      },
      {
        label: '语音功能',
        type: 'checkbox',
        checked: voiceEnabled,
        click: (menuItem) => {
          store.set('voiceEnabled', menuItem.checked);
          mainWindow.webContents.send('voice-enabled-changed', menuItem.checked);
        },
      },
      { type: 'separator' },
      {
        label: '设置',
        click: () => {
          mainWindow.show();
          mainWindow.webContents.send('open-settings');
        },
      },
      { type: 'separator' },
      {
        label: '重新启动',
        click: () => {
          app.relaunch();
          app.exit();
        },
      },
      {
        label: '退出',
        click: () => {
          app.exit();
        },
      },
    ]);

    tray.setContextMenu(contextMenu);
  };

  updateContextMenu();

  // 点击托盘图标显示/隐藏窗口
  tray.on('click', () => {
    if (mainWindow.isVisible()) {
      mainWindow.hide();
    } else {
      mainWindow.show();
      mainWindow.focus();
    }
  });

  // 监听store变化更新菜单
  store.onDidChange('alwaysOnTop', () => updateContextMenu());
  store.onDidChange('voiceEnabled', () => updateContextMenu());

  return tray;
}
