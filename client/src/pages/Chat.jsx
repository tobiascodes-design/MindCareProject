import { useEffect, useState, useCallback, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../integrations/api';
import { initSocket, disconnectSocket } from '../integrations/socket';
import { Loader2, Send, X, Reply } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { Button } from '../components/ui/button';
import EmojiPicker from '../components/EmojiPicker';
import Navbar from '../components/Navbar';

const Chat = () => {
  const { chatId } = useParams();
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [replyTo, setReplyTo] = useState(null);
  const messagesEndRef = useRef(null);
  const socketRef = useRef(null);
  const touchStartX = useRef({});
  const chatTextareaRef = useRef(null);

  const insertEmoji = (emoji) => {
    const el = chatTextareaRef.current;
    if (el) {
      const start = el.selectionStart;
      const end = el.selectionEnd;
      const newVal = input.slice(0, start) + emoji + input.slice(end);
      setInput(newVal);
      setTimeout(() => { el.selectionStart = el.selectionEnd = start + emoji.length; el.focus(); }, 0);
    } else {
      setInput((c) => c + emoji);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleNewMessage = useCallback((msg) => {
    setMessages(prev => [...prev, msg]);
  }, []);

  useEffect(() => {
    if (!chatId || !user) return;

    const fetchChatMessages = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/chat/${chatId}/messages`);
        setMessages(res.data.data || []);
      } catch (err) {
        console.error('Failed to load chat:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchChatMessages();
    socketRef.current = initSocket(chatId, user._id, handleNewMessage);

    return () => disconnectSocket();
  }, [chatId, user, handleNewMessage]);

  useEffect(() => scrollToBottom(), [messages]);

  const sendMessage = async () => {
    if (!input.trim()) return;

    const content = input.trim();
    const isBotReply = replyTo && (replyTo.sender?._id === 'bot' || replyTo._id?.startsWith('bot-'));
    const replyToId = replyTo && !isBotReply ? replyTo._id : null;
    const replyPreviewData = isBotReply ? { sender: replyTo.sender, content: replyTo.content } : null;

    setInput('');
    setReplyTo(null);

    try {
      const payload = { chatId, content };
      if (replyToId) payload.replyTo = replyToId;
      if (replyPreviewData) payload._localReply = replyPreviewData;

      const res = await api.post('/chat/message', payload);

      let newMsg = res.data.data;
      if (replyPreviewData && newMsg && !newMsg.replyTo) {
        newMsg = { ...newMsg, replyTo: { sender: replyPreviewData.sender, content: replyPreviewData.content } };
      }

      setMessages(prev => {
        const exists = prev.some(m => m._id === newMsg._id);
        if (exists) return prev;
        return [...prev, newMsg];
      });
    } catch (err) {
      console.error('Failed to send message via API:', err);

      if (socketRef.current?.connected) {
        socketRef.current.emit('sendMessage', { chatId, content, replyTo: replyToId });
      }
    }

    scrollToBottom();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleTouchStart = (e, msg) => {
    touchStartX.current[msg._id] = e.touches[0].clientX;
  };

  const handleTouchEnd = (e, msg) => {
    const startX = touchStartX.current[msg._id];
    if (startX === undefined) return;
    const endX = e.changedTouches[0].clientX;
    const diff = startX - endX;
    if (diff > 80) {
      setReplyTo(msg);
    }
    delete touchStartX.current[msg._id];
  };

  const getReplyPreview = (msg) => {
    if (!msg.replyTo) return null;
    const replied = typeof msg.replyTo === 'object' ? msg.replyTo : null;
    return replied;
  };

  const formatMessageDate = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return '';
    const now = new Date();
    const isToday = date.toDateString() === now.toDateString();
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    const isYesterday = date.toDateString() === yesterday.toDateString();

    const time = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    if (isToday) return `Today ${time}`;
    if (isYesterday) return `Yesterday ${time}`;
    return date.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' }) + ' ' + time;
  };

  const shouldShowDateSeparator = (msg, prevMsg) => {
    if (!prevMsg) return true;
    const d1 = new Date(msg.createdAt || msg.timestamp).toDateString();
    const d2 = new Date(prevMsg.createdAt || prevMsg.timestamp).toDateString();
    return d1 !== d2;
  };

  const isBotMessage = (msg) => {
    return msg.sender?._id === 'bot' || msg._id?.startsWith('bot-');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f8fafc]">
      <Navbar />
      <div className="flex-1 overflow-y-auto p-6 space-y-4 pt-20">
        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-purple-600" />
          </div>
        ) : messages.length === 0 ? (
          <p className="text-center text-gray-500 mt-12">No messages yet. Say hi!</p>
        ) : (
          messages.map((msg, idx) => {
            const replyPreview = getReplyPreview(msg);
            const isOwn = msg.sender?._id === user._id;
            const bot = isBotMessage(msg);

            return (
              <div key={msg._id}>
                {shouldShowDateSeparator(msg, messages[idx - 1]) && (
                  <div className="flex items-center gap-3 my-4">
                    <div className="flex-1 h-px bg-gray-300" />
                    <span className="text-xs text-gray-400 whitespace-nowrap">
                      {new Date(msg.createdAt || msg.timestamp).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                    <div className="flex-1 h-px bg-gray-300" />
                  </div>
                )}

                <div
                  className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
                  onTouchStart={(e) => !bot && handleTouchStart(e, msg)}
                  onTouchEnd={(e) => !bot && handleTouchEnd(e, msg)}
                >
                  <div className={`group relative max-w-xs ${isOwn ? 'items-end' : 'items-start'}`}>
                    {!bot && (
                      <div className={`absolute top-1 ${isOwn ? '-left-8' : '-right-8'} opacity-0 group-hover:opacity-100 transition-opacity`}>
                        <button
                          onClick={() => setReplyTo(msg)}
                          className="p-1 rounded-full bg-white shadow hover:bg-purple-100"
                        >
                          <Reply className="w-3 h-3 text-purple-600" />
                        </button>
                      </div>
                    )}

                    {replyPreview && (
                      <div className={`mb-1 px-2 py-1 rounded-t-xl text-xs border-l-2 ${isOwn ? 'bg-purple-50 border-purple-400' : 'bg-gray-50 border-gray-300'}`}>
                        <span className="font-medium text-purple-600">{replyPreview.sender?.anonymousName || 'Someone'}</span>
                        <p className="truncate text-gray-500">{replyPreview.content}</p>
                      </div>
                    )}

                    <div className={`p-3 rounded-2xl ${bot ? 'bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200' : isOwn ? 'bg-purple-600 text-white rounded-br-sm' : 'bg-white border border-gray-200 rounded-bl-sm'}`}>
                      {!isOwn && (
                        <p className={`text-xs font-medium mb-1 ${bot ? 'text-blue-500' : 'text-purple-500'}`}>
                          {msg.sender?.anonymousName || 'Someone'}
                        </p>
                      )}
                      <p className={`text-sm ${bot ? 'text-gray-700' : ''}`}>{msg.content}</p>
                      <span className={`block text-xs mt-1 ${isOwn ? 'text-purple-200' : bot ? 'text-blue-400' : 'text-gray-400'}`}>
                        {formatMessageDate(msg.createdAt || msg.timestamp)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Reply preview bar */}
      {replyTo && (
        <div className="px-4 py-2 bg-purple-50 border-t border-purple-200 flex items-center justify-between">
          <div className="flex items-center gap-2 min-w-0">
            <Reply className="w-4 h-4 text-purple-600 flex-shrink-0" />
            <div className="min-w-0">
              <p className="text-xs font-medium text-purple-600">
                Replying to {replyTo.sender?.anonymousName || 'Someone'}
              </p>
              <p className="text-xs text-gray-500 truncate">{replyTo.content}</p>
            </div>
          </div>
          <button
            onClick={() => setReplyTo(null)}
            className="p-1 hover:bg-purple-100 rounded-full flex-shrink-0"
          >
            <X className="w-4 h-4 text-gray-500" />
          </button>
        </div>
      )}

      {/* Input */}
      <div className="p-4 bg-white border-t border-gray-200">
        <div className="flex gap-2 items-end">
          <textarea
            ref={chatTextareaRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            className="flex-1 p-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-purple-200 resize-none"
            rows={1}
            placeholder={replyTo ? 'Write a reply...' : 'Type a message...'}
          />
          <EmojiPicker onSelect={insertEmoji} />
          <Button onClick={sendMessage} className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700">
            <Send className="w-5 h-5" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Chat;
