const WebSocket = require('ws');
const { ActionType, INSERT, UPDATE, FOCUS, UNFOCUS } = require('./actions/action-events');

const STATUSES = {
  CONNECTING: 'CONNECTING',
  ONLINE: 'ONLINE',
  OFFLINE: 'OFFLINE',
};

const PORT = 8080;
const wss = new WebSocket.Server({ port: PORT });
const rooms = new Map();

console.log(`[${STATUSES.ONLINE}] WebSocket сервер запущен на порту ${PORT}`);

wss.on('headers', (headers, req) => {
  const urlParams = new URLSearchParams(req.url.split('?')[1]);
  const clientParam = urlParams.get('client');

  console.log(`[${STATUSES.CONNECTING}] Попытка подключения клиента: ${clientParam || 'Unknown'}`);
});

wss.on('connection', (ws, req) => {
  const urlParams = new URLSearchParams(req.url.split('?')[1]);
  const clientParam = urlParams.get('client');
  const boardParam = urlParams.get('board');

  if (!clientParam || !boardParam) {
    ws.close(1008, 'Параметры client и board обязательны');
    return;
  }

  const boardId = String(boardParam);
  ws.clientId = clientParam;
  ws.boardId = boardId;

  if (!rooms.has(boardId)) rooms.set(boardId, new Set());
  rooms.get(boardId).add(ws);

  console.log(`[${STATUSES.ONLINE}] Подключен клиент: ${clientParam} (Доска: ${boardId})`);

  ws.on('message', (message) => {
    try {
      const msg = JSON.parse(message);

      switch (msg.type) {
        case ActionType.INSERT:
          broadcastToBoard(ws.boardId, INSERT(msg.payload));
          break;

        case ActionType.UPDATE:
          broadcastToBoard(ws.boardId, UPDATE(msg.payload));
          break;

        case ActionType.FOCUS:
          broadcastToBoard(ws.boardId, FOCUS(msg.payload));
          break;

        case ActionType.UNFOCUS:
          broadcastToBoard(ws.boardId, UNFOCUS(msg.payload));
          break;
        case 'pencil_draw':
          broadcastToBoard(ws.boardId, {
            type: 'pencil_draw',
            payload: msg.payload
          });
          break;

        case 'pencil_end':
          broadcastToBoard(ws.boardId, {
            type: 'pencil_end'
          });
          break;
        case 'delete':
          broadcastToBoard(ws.boardId, {
            type: 'delete',
            payload: msg.payload
          })
          break

        default:
          console.warn('Неизвестный тип:', msg.type);
      }

    } catch (err) {
      console.error('Ошибка обработки сообщения:', err);
    }
  });

  ws.on('close', () => {
    const boardRooms = rooms.get(ws.boardId);
    if (boardRooms) {
      boardRooms.delete(ws);
      if (boardRooms.size === 0) rooms.delete(ws.boardId);
    }
    console.log(`[${STATUSES.OFFLINE}] Отключен клиент: ${ws.clientId}`);
  });

  ws.on('error', (err) => console.error('Ошибка сокета:', err.message));
});

/**
 * Рассылка сообщения всем участникам доски
 * @param {string} boardId - ID доски
 * @param action
 */
function broadcastToBoard(boardId, action) {
  const clients = rooms.get(boardId);
  if (!clients) return;

  const message = JSON.stringify(action);

  clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(message);
    }
  });
}