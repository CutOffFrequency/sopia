import { app, BrowserWindow } from "electron";
import path from "node:path";
import started from "electron-squirrel-startup";

import {
  connectToLocal as OBSWebSocketConnect,
  disconnect as OBSWebSocketDisconnect,
} from "./obs-websocket";
import type { ConnectionResult } from "./obs-websocket";

let mainWindow: BrowserWindow | null = null;
let pendingProtocolUrl: string | null = null;

// OBS WebSocket connection singleton
let OBSWebSocketConnection: Promise<ConnectionResult> | null = null;

const isProtocolUrl = (value: string) => value.startsWith("sopia://");

const focusMainWindow = () => {
  if (!mainWindow || mainWindow.isDestroyed()) {
    createWindow();
    return;
  }

  if (mainWindow.isMinimized()) {
    mainWindow.restore();
  }

  mainWindow.show();
  mainWindow.focus();
};

const handleProtocolUrl = (url: string) => {
  console.log("Protocol URL:", url);

  if (!mainWindow || mainWindow.isDestroyed()) {
    pendingProtocolUrl = url;
    createWindow();
    return;
  }

  focusMainWindow();

  if (mainWindow.webContents.isLoadingMainFrame()) {
    pendingProtocolUrl = url;
    return;
  }

  mainWindow.webContents.send("protocol-url", url);
};

// Handle creating/removing shortcuts on Windows when installing/uninstalling
if (started) {
  app.quit();
}

/**
 * Windows / Linux:
 * Set app as the default protocol client for "sopia" protocol
 */
if (process.defaultApp) {
  if (process.argv.length >= 2) {
    app.setAsDefaultProtocolClient("sopia", process.execPath, [
      path.resolve(process.argv[1]),
    ]);
  } else {
    app.setAsDefaultProtocolClient("sopia");
  }
}

/**
 * Windows:
 * Focus main window if a second instance is launched
 */
const hasLock = app.requestSingleInstanceLock();
if (!hasLock) {
  app.quit();
} else {
  app.on("second-instance", (_event, commandLine) => {
    const protocolArg = commandLine.find((arg) => isProtocolUrl(arg));

    if (protocolArg) {
      handleProtocolUrl(protocolArg);
      return;
    }

    console.log("Second instance launched without protocol link");
    focusMainWindow();
  });
}

/**
 * macOS / Linux:
 * Handle protocol links when the app is already running
 */
app.on("open-url", (event, url) => {
  event.preventDefault();
  handleProtocolUrl(url);
});

const createWindow = () => {
  if (mainWindow && !mainWindow.isDestroyed()) {
    focusMainWindow();
    return;
  }

  // Create the browser window.
  mainWindow = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
    },
  });

  mainWindow.webContents.on("did-finish-load", () => {
    if (pendingProtocolUrl) {
      mainWindow?.webContents.send("protocol-url", pendingProtocolUrl);
      pendingProtocolUrl = null;
    }
  });

  // and load the index.html of the app.
  if (MAIN_WINDOW_VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(MAIN_WINDOW_VITE_DEV_SERVER_URL);
  } else {
    mainWindow.loadFile(
      path.join(__dirname, `../renderer/${MAIN_WINDOW_VITE_NAME}/index.html`),
    );
  }

  // Open the DevTools
  mainWindow.webContents.openDevTools();
};

// This method will be called when Electron has finished
// initialization and is ready to create browser windows
// Some APIs can only be used after this event occurs
app.on("ready", createWindow);

// Connect to the OBS WebSocket when the app is ready
// Store the connection promise in a singleton variable to prevent multiple connections
app.whenReady().then(() => {
  if (!OBSWebSocketConnection) {
    OBSWebSocketConnection = OBSWebSocketConnect()
      .then((connection) => {
        console.log("OBS WebSocket connection established");
        return connection;
      })
      .catch((error) => {
        console.error("Failed to connect to OBS WebSocket:", error);
        OBSWebSocketConnection = null; // reset connection on failure
        throw error;
      });
  }
});

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q
app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    OBSWebSocketDisconnect();
    app.quit();
  }
});

app.on("activate", () => {
  // On OS X it's common to re-create a window in the app when the
  // dock icon is clicked and there are no other windows open
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});
