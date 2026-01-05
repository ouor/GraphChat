import Database from 'better-sqlite3';
import { NodeData, CanvasData } from '../../shared/types';
import { getDB } from '../database';
import { nanoid } from 'nanoid';

// --- Settings Operations ---

export function getSetting(key: string): string | null {
  const db = getDB();
  // Ensure table exists (it's created in initDB but good to be safe or if adding new)
  // Actually initDB handles creation.
  
  const row = db.prepare('SELECT value FROM app_settings WHERE key = ?').get(key) as any;
  return row ? row.value : null;
}

export function saveSetting(key: string, value: string) {
  const db = getDB();
  db.prepare(`
    INSERT INTO app_settings (key, value) VALUES (@key, @value)
    ON CONFLICT(key) DO UPDATE SET value = @value
  `).run({ key, value });
}

// --- Canvas Operations ---

export function getCanvases(): CanvasData[] {
  const db = getDB();
  const rows = db.prepare('SELECT * FROM canvases ORDER BY created_at DESC').all() as any[];
  
  return rows.map(row => ({
    id: row.id,
    name: row.name,
    viewport: { x: row.viewport_x, y: row.viewport_y, zoom: row.zoom_level }
  }));
}

export function createCanvas(name: string): CanvasData {
  const db = getDB();
  const id = nanoid();
  
  db.prepare(`
    INSERT INTO canvases (id, name, viewport_x, viewport_y, zoom_level)
    VALUES (?, ?, ?, ?, ?)
  `).run(id, name, 0, 0, 1.0);
  
  return { id, name, viewport: { x: 0, y: 0, zoom: 1.0 } };
}

export function deleteCanvas(id: string) {
  const db = getDB();
  db.prepare('DELETE FROM canvases WHERE id = ?').run(id);
}

export function getOrCreateDefaultCanvas(): CanvasData {
  const db = getDB();
  
  // Try to find ANY canvas
  const canvas = db.prepare('SELECT * FROM canvases LIMIT 1').get() as any;
  
  if (canvas) {
    return {
      id: canvas.id,
      name: canvas.name,
      viewport: { x: canvas.viewport_x, y: canvas.viewport_y, zoom: canvas.zoom_level }
    };
  }
  
  // Create default canvas if none exists
  return createCanvas('Default Project');
}

// --- Node Operations ---

export function getNodesByCanvas(canvasId: string): NodeData[] {
  const db = getDB();
  const rows = db.prepare('SELECT * FROM nodes WHERE canvas_id = ?').all(canvasId) as any[];
  
  return rows.map(row => ({
    id: row.id,
    canvasId: row.canvas_id,
    parentId: row.parent_id,
    type: row.type || 'chat',
    question: row.question,
    content: row.content,
    summary: row.summary,
    position: { x: row.position_x, y: row.position_y },
    modelProvider: row.model_provider,
    modelName: row.model_name,
    createdAt: row.created_at
  }));
}

export function createNode(node: NodeData): NodeData {
  const db = getDB();
  
  try {
    db.prepare(`
    INSERT INTO nodes (
      id, canvas_id, parent_id, type, question, content, summary, 
      position_x, position_y, model_provider, model_name
    ) VALUES (
      @id, @canvasId, @parentId, @type, @question, @content, @summary,
      @position_x, @position_y, @modelProvider, @modelName
    )
  `).run({
    id: node.id,
    canvasId: node.canvasId,
    parentId: node.parentId,
    type: node.type,
    question: node.question || null,
    content: node.content,
    summary: node.summary || node.content.slice(0, 50),
    position_x: node.position.x,
    position_y: node.position.y,
    modelProvider: node.modelProvider || null,
    modelName: node.modelName || null
  });
  } catch (err: any) {
    console.error('[dbService] Insert Failed:', err);
    throw err;
  }
  
  return node;
}

export function updateNodePosition(id: string, x: number, y: number) {
  const db = getDB();
  db.prepare('UPDATE nodes SET position_x = ?, position_y = ? WHERE id = ?').run(x, y, id);
}

export function deleteNode(id: string) {
  const db = getDB();
  db.prepare('DELETE FROM nodes WHERE id = ?').run(id);
}
