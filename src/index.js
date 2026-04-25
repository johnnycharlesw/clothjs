import { app, BrowserWindow } from 'electron';
import path from 'path';
import * as fs from 'fs';
import * as readline from 'readline';
import {fileURLToPath} from 'url';
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
async function listDirectories(pth) {
  const directories = (await fs.readdir(pth, {withFileTypes: true}))
    .filter(dirent => dirent.isDirectory())
    .map(dir => dir.name);

  return directories;
}
// Handle creating/removing shortcuts on Windows when installing/uninstalling.
/*
if (require('electron-squirrel-startup')) {
  app.quit();
}
*/

function repl(){
  
  let rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });
    
    rl.question('>>> ', function (command) {
                          
      eval(command);
      repl()
                        });
}

const createWindow = async () => {
  // Create the browser window.
  let mainWindow = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
    
    },
    title: "Minecraft",
    autoHideMenuBar: true
  });
  

  // and load the Minecraft Classic JS build
  mainWindow.loadURL("http://classic.minecraft.net");
  
  // Open the DevTools.


  // Then, load mods
  
  
        let modlist = await listDirectories('./mods');
        
        (modlist).forEach(mod => {
          mainWindow.webContents.debugger.attach('1.3');
          let mainCode = fs.readFileSync('./mods/'+mod+'/main.js');
          let browserCode = fs.readFileSync('./mods/'+mod+'/browser.js');
          mainCode=mainCode.toString();
          browserCode=browserCode.toString();
          eval(mainCode);
          mainWindow.webContents.debugger.sendCommand('Debugger.evaluateOnCallFrame', {
            'expression': browserCode,
            'callFrameId': 'eval'
          });
          mainWindow.webContents.debugger.sendCommand('')
          mainWindow.webContents.debugger.detach();
        });
      
  
  

  // Now, start REPL
}

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
// Some APIs can only be used after this event occurs.
app.whenReady().then(() => {
  createWindow();

  // On OS X it's common to re-create a window in the app when the
  // dock icon is clicked and there are no other windows open.
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// In this file you can include the rest of your app's specific main process
// code. You can also put them in separate files and import them here.
