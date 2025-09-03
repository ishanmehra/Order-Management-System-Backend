const WebSocket = require('ws');

let wss;

const initWebSocket = (server) => {
  wss = new WebSocket.Server({ server });

  wss.on('connection', (ws) => {
    console.log('New client connected');

    ws.on('close', () => {
      console.log('Client disconnected');
    });
  });
};

const notifyOrderStatusChange = (orderId, status) => {
  if (!wss) return;

  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(JSON.stringify({
        type: 'ORDER_STATUS_CHANGE',
        data: { orderId, status }
      }));
    }
  });
};

module.exports = {
  initWebSocket,
  notifyOrderStatusChange
};
