import { io } from 'socket.io-client';

const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000';

let socket = null;
let botInterval = null;

const BOT_MESSAGES = [
  "🌟 Keep going! Every step forward counts.",
  "💪 You are stronger than you think.",
  "🌱 Take a deep breath, you're doing great.",
  "💖 Remember to be kind to yourself.",
  "✨ Small progress is still progress.",
  "🌈 Every day is a new opportunity.",
  "😊 You are not alone in this journey.",
];

const getRandomBotMessage = () =>
  BOT_MESSAGES[Math.floor(Math.random() * BOT_MESSAGES.length)];

/**
 * Initialize socket connection for chat
 * @param {string} chatId
 * @param {string} userId
 * @param {function} onNewMessage
 * @returns {Socket} socket
 */
export const initSocket = (chatId, userId, onNewMessage) => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
  if (botInterval) clearInterval(botInterval);

  const token = localStorage.getItem('token');

  socket = io(SOCKET_URL, {
    auth: { token },
    query: { chatId, userId },
    transports: ['websocket'],
    reconnectionAttempts: 5,
    timeout: 30000,
  });

  socket.on('connect', () => {
    console.log('Socket connected:', socket.id);
    socket.emit('joinChat', chatId);
  });
  socket.on('disconnect', (reason) => console.log('Socket disconnected:', reason));
  socket.on('connect_error', (err) => {
    console.error('Socket error:', err.message);
  });

  socket.on('newMessage', (msg) => {
    if (onNewMessage) onNewMessage(msg);
  });

  // Bot messages every 2–5 minutes
  botInterval = setInterval(() => {
    const botMsg = {
      _id: `bot-${Date.now()}`,
      content: getRandomBotMessage(),
      sender: { _id: 'bot', anonymousName: 'MindCare Bot' },
      createdAt: new Date().toISOString(),
    };
    if (onNewMessage) onNewMessage(botMsg);
  }, 2 * 60 * 1000 + Math.random() * 3 * 60 * 1000);

  return socket;
};

export const disconnectSocket = () => {
  if (socket) socket.disconnect();
  socket = null;
  if (botInterval) clearInterval(botInterval);
  botInterval = null;
};
