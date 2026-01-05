import { ipcMain } from 'electron';
import * as dbService from './services/dbService';
import * as llmService from './services/llmService';
import { NodeData } from '../shared/types';

export function setupIpcHandlers() {
  
  // Clear existing handlers to prevent duplicates during HMR
  ipcMain.removeHandler('get-default-canvas');
  ipcMain.removeHandler('get-canvases');
  ipcMain.removeHandler('create-canvas');
  ipcMain.removeHandler('delete-canvas');
  ipcMain.removeHandler('get-setting');
  ipcMain.removeHandler('save-setting');
  ipcMain.removeHandler('get-nodes');
  ipcMain.removeHandler('create-node');
  ipcMain.removeHandler('delete-node');
  ipcMain.removeHandler('update-node-position');
  ipcMain.removeHandler('chat-stream');
  ipcMain.removeHandler('generate-summary');
  
  // --- Canvas Handlers ---
  ipcMain.handle('get-default-canvas', () => {
    return dbService.getOrCreateDefaultCanvas();
  });

  ipcMain.handle('get-canvases', () => {
    return dbService.getCanvases();
  });

  ipcMain.handle('create-canvas', (_, name: string) => {
    return dbService.createCanvas(name);
  });

  ipcMain.handle('delete-canvas', (_, id: string) => {
    return dbService.deleteCanvas(id);
  });

  // --- Settings Handlers ---
  ipcMain.handle('get-setting', (_, key: string) => {
    return dbService.getSetting(key);
  });

  ipcMain.handle('save-setting', (_, { key, value }) => {
    return dbService.saveSetting(key, value);
  });

  // --- Node Handlers ---
  ipcMain.handle('get-nodes', (_, canvasId: string) => {
    return dbService.getNodesByCanvas(canvasId);
  });

  ipcMain.handle('create-node', (_, node: NodeData) => {
    return dbService.createNode(node);
  });

  ipcMain.handle('delete-node', (_, id: string) => {
    return dbService.deleteNode(id);
  });

  ipcMain.handle('update-node-position', (_, { id, x, y }) => {
    return dbService.updateNodePosition(id, x, y);
  });

  // --- LLM Handlers ---
  ipcMain.handle('chat-stream', async (event, { messages, parentNodeId, model }) => {
    try {
      // 1. Create a placeholder node for the AI response
      // We don't save it to DB yet, just return an ID so frontend can show a loading state
      // (Actually, let's just stream the text and let frontend create the node for now?
      //  Better approach for this architecture: Frontend creates "Empty Assistant Node", 
      //  then we update it. But for MVP let's just stream text back.)
      
      let fullText = '';
      
      await llmService.streamChatCompletion(messages, (chunk) => {
        // Send chunk to renderer
        event.sender.send('stream-chunk', chunk);
        fullText += chunk;
      }, model);

      return fullText;
    } catch (error: any) {
      console.error('LLM Error:', error);
      throw error; // Will be caught in renderer
    }
  });

  ipcMain.handle('generate-summary', (_, text) => {
    return llmService.generateSummary(text);
  });
}
