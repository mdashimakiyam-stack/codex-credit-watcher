"use strict";
const electron = require("electron");
electron.contextBridge.exposeInMainWorld("ipcRenderer", {
  on(...args) {
    const [channel, listener] = args;
    return electron.ipcRenderer.on(channel, (event, ...args2) => listener(event, ...args2));
  },
  off(...args) {
    const [channel, ...omit] = args;
    return electron.ipcRenderer.off(channel, ...omit);
  },
  send(...args) {
    const [channel, ...omit] = args;
    return electron.ipcRenderer.send(channel, ...omit);
  },
  invoke(...args) {
    const [channel, ...omit] = args;
    return electron.ipcRenderer.invoke(channel, ...omit);
  }
  // You can expose other APTs you need here.
  // ...
});
electron.contextBridge.exposeInMainWorld("api", {
  probeUsageFromMain() {
    return electron.ipcRenderer.invoke("probe-usage-from-main");
  },
  probeUsageWithChatGPTSession() {
    return electron.ipcRenderer.invoke(
      "probe-usage-with-chatgpt-session"
    );
  },
  probeUsageInsideChatGPTWindow() {
    return electron.ipcRenderer.invoke(
      "probe-usage-inside-chatgpt-window"
    );
  },
  openChatGPTLoginWindow() {
    return electron.ipcRenderer.invoke("open-chatgpt-login-window");
  },
  inspectChatGPTCookies() {
    return electron.ipcRenderer.invoke(
      "inspect-chatgpt-cookies"
    );
  }
});
