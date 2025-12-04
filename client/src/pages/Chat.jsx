import { useEffect, useState, useCallback, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../integrations/api';
import { initSocket, disconnectSocket } from '../integrations/socket';
import { Loader2, Send } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { Button } from '../components/ui/button';

const Chat = () => {
  const { chatId } = useParams();
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef(null);
  const socketRef = useRef(null);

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
        const res = await api.get(`/chat/${chatId}`);
        setMessages(res.data.messages || []);
      } catch (err) {
        console.error('Failed to load chat:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchChatMessages();

    // Initialize socket
    socketRef.current = initSocket(chatId, user._id, handleNewMessage);

    return () => disconnectSocket();
  }, [chatId, user, handleNewMessage]);

  useEffect(() => scrollToBottom(), [messages]);

  const sendMessage = async () => {
    if (!input.trim()) return;

    const newMsg = {
      _id: `local-${Date.now()}`,
      content: input.trim(),
      sender: { _id: user._id, name: user.name },
      createdAt: new Date().toISOString(),
    };

    // Optimistic update
    setMessages(prev => [...prev, newMsg]);

    // Send via socket
    socketRef.current.emit('sendMessage', {
      chatId,
      message: newMsg,
    });

    setInput('');
    scrollToBottom();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-purple-600" />
          </div>
        ) : messages.length === 0 ? (
          <p className="text-center text-gray-500 mt-12">No messages yet. Say hi!</p>
        ) : (
          messages.map(msg => (
            <div key={msg._id} className={`flex ${msg.sender._id === user._id ? 'justify-end' : 'justify-start'}`}>
              <div className={`p-3 rounded-2xl max-w-xs ${msg.sender._id === user._id ? 'bg-purple-600 text-white' : 'bg-white border border-gray-200'}`}>
                <p className="text-sm">{msg.content}</p>
                <span className="block text-xs mt-1 text-gray-400">{new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 bg-white border-t border-gray-200 flex gap-2">
        <textarea
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          className="flex-1 p-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-purple-200 resize-none"
          rows={1}
          placeholder="Type a message..."
        />
        <Button onClick={sendMessage} className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700">
          <Send className="w-5 h-5" />
        </Button>
      </div>
    </div>
  );
};

export default Chat;
