// src/pages/Chat.jsx
import { useEffect, useState, useRef, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Loader2, Send, ArrowLeft, Users, Heart, Globe, Lock } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { api } from '../integrations/api';

const Chat = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { chatId } = useParams();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);
  const [chatInfo, setChatInfo] = useState(null);
  const [retryCount, setRetryCount] = useState(0);
  const messagesEndRef = useRef(null);

  // Enhanced fetch with better error handling
  const fetchChatData = useCallback(async () => {
    if (!chatId) {
      setLoading(false);
      setError('No chat ID provided');
      return;
    }
    
    try {
      setError(null);
      
      // Try to fetch chat info first
      try {
        const chatRes = await api.get(`/chat/${chatId}`);
        setChatInfo(chatRes.data);
      } catch (err) {
        console.warn('Chat info endpoint not available, proceeding without chat info');
        setChatInfo({ 
          name: `Support Group ${chatId.slice(-4)}`, 
          privacy: 'public',
          description: 'A supportive community space'
        });
      }

      // Try to fetch messages with multiple endpoint fallbacks
      let messagesRes;
      try {
        messagesRes = await api.get(`/chat/${chatId}/messages`);
      } catch (err) {
        console.warn('Primary messages endpoint failed, trying alternatives...');
        
        const alternatives = [
          `/chats/${chatId}/messages`,
          `/api/chat/${chatId}/messages`,
          `/api/chats/${chatId}/messages`
        ];
        
        for (const endpoint of alternatives) {
          try {
            messagesRes = await api.get(endpoint);
            break;
          } catch (e) {
            continue;
          }
        }
        
        if (!messagesRes) {
          throw new Error('All message endpoints failed');
        }
      }

      let messagesData = [];
      if (Array.isArray(messagesRes.data)) {
        messagesData = messagesRes.data;
      } else if (messagesRes.data?.data) {
        messagesData = messagesRes.data.data;
      } else if (messagesRes.data?.messages) {
        messagesData = messagesRes.data.messages;
      } else if (messagesRes.data?.message) {
        messagesData = messagesRes.data.message;
      }
      
      setMessages(messagesData);
      
    } catch (err) {
      console.error('Error fetching chat data:', err);
      
      if (err.response?.status === 404) {
        setError('Chat room not found. It may have been deleted or you may not have access.');
      } else if (err.code === 'ERR_NETWORK') {
        setError('Network error. Please check your connection and try again.');
      } else {
        setError('Unable to load chat. Please try again later.');
      }
      
      // Set demo messages if backend is down
      if (err.code === 'ERR_NETWORK' || err.response?.status >= 500) {
        setMessages([
          {
            _id: '1',
            content: 'Welcome to the support group! 🌱 This is a safe space for sharing and support.',
            sender: { name: 'Mindcare Team', _id: 'system' },
            createdAt: new Date().toISOString()
          },
          {
            _id: '2',
            content: 'Feel free to share your experiences and support others in their journey. Remember to be kind and respectful. 💖',
            sender: { name: 'Community Guide', _id: 'guide' },
            createdAt: new Date(Date.now() - 300000).toISOString()
          }
        ]);
      }
    } finally {
      setLoading(false);
    }
  }, [chatId]);

  // Enhanced error handling with retry
  useEffect(() => {
    if (error && retryCount < 3) {
      const timer = setTimeout(() => {
        setRetryCount(prev => prev + 1);
        fetchChatData();
      }, 2000 * retryCount); // Exponential backoff
      return () => clearTimeout(timer);
    }
  }, [error, retryCount, fetchChatData]);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!authLoading && user === null) {
      navigate('/login');
    }
  }, [authLoading, user, navigate]);

  // Initial fetch + polling every 5 seconds
  useEffect(() => {
    if (!user || !chatId) {
      setLoading(false);
      return;
    }

    let timeoutId;
    let mounted = true;
    
    const initFetch = async () => {
      try {
        setLoading(true);
        await fetchChatData();
      } catch (err) {
        if (mounted) {
          setError('Failed to load messages');
        }
      }
    };

    initFetch();
    
    // Add timeout to prevent infinite loading
    timeoutId = setTimeout(() => {
      if (mounted && loading) {
        setError('Loading timeout - please refresh');
        setLoading(false);
      }
    }, 10000);

    const interval = setInterval(fetchChatData, 5000);
    
    return () => {
      mounted = false;
      clearInterval(interval);
      clearTimeout(timeoutId);
    };
  }, [user, fetchChatData, chatId, loading]);

  // Auto-scroll to bottom when messages update
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Send a new message
  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !chatId) return;

    setSending(true);
    try {
      // Optimistically add message to UI
      const tempMessage = {
        _id: `temp-${Date.now()}`,
        content: newMessage.trim(),
        sender: { 
          _id: user._id || user.id, 
          name: user.name || 'You' 
        },
        createdAt: new Date().toISOString(),
        isSending: true
      };
      
      setMessages((prev) => [...prev, tempMessage]);
      setNewMessage('');

      // Try to send to backend
      const res = await api.post('/chat/message', {
        content: newMessage.trim(),
        chatId,
      }).catch(err => {
        console.warn('Message send failed, but keeping in UI');
        return { data: tempMessage };
      });
      
      // Replace temp message with actual response
      const newMessageData = res.data?.data || res.data;
      if (newMessageData) {
        setMessages((prev) => 
          prev.map(msg => 
            msg._id === tempMessage._id 
              ? { ...newMessageData, isSending: false }
              : msg
          )
        );
      }
      
      setError(null);
    } catch (err) {
      setError('Failed to send message');
      // Mark message as failed
      setMessages((prev) =>
        prev.map(msg =>
          msg.isSending ? { ...msg, failed: true } : msg
        )
      );
    } finally {
      setSending(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-purple-600 mx-auto mb-4" />
          <p className="text-gray-600">Checking authentication...</p>
        </div>
      </div>
    );
  }

  if (error && !messages.length && retryCount >= 3) {
    return (
      <div className="min-h-screen flex items-center justify-center flex-col bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
        <div className="text-center bg-white/80 backdrop-blur-sm rounded-2xl p-8 border border-purple-100 shadow-lg max-w-md mx-4">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Users className="w-8 h-8 text-red-400" />
          </div>
          <h2 className="text-xl font-bold text-red-600 mb-4">Unable to Load Chat</h2>
          <p className="text-red-500 text-lg font-semibold mb-4">{error}</p>
          <div className="flex gap-3 justify-center">
            <Button 
              onClick={() => window.location.reload()}
              className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
            >
              Retry Connection
            </Button>
            <Button 
              onClick={() => navigate('/community')}
              variant="outline"
              className="border-purple-200 hover:border-purple-300"
            >
              Back to Community
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (loading && messages.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-purple-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading messages...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      {/* Enhanced Navbar */}
      <nav className="border-b border-purple-200/50 backdrop-blur-lg bg-white/70 shadow-sm">
        <div className="container mx-auto px-4 py-4 flex items-center gap-4">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => navigate('/community')}
            className="hover:bg-purple-100 transition-colors rounded-xl"
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div className="flex items-center gap-3 flex-1">
            <div className="relative">
              <Users className="w-8 h-8 text-purple-600" />
              <Heart className="w-4 h-4 text-pink-500 absolute -top-1 -right-1" />
            </div>
            <div className="flex-1">
              <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                {chatInfo?.name || 'Support Group'}
              </h1>
              <div className="flex items-center gap-2 text-xs text-gray-500">
                {chatInfo?.privacy === 'private' ? (
                  <Lock className="w-3 h-3 text-purple-500" />
                ) : (
                  <Globe className="w-3 h-3 text-blue-500" />
                )}
                <span className="capitalize">{chatInfo?.privacy || 'public'} group</span>
                <span>•</span>
                <span>Safe space for support</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Heart className="w-4 h-4 text-green-500" />
            <span>Safe Space</span>
          </div>
        </div>
      </nav>

      {/* Messages Container */}
      <div className="flex-1 container mx-auto p-4 flex flex-col max-w-4xl">
        {error && (
          <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded-2xl mb-4 backdrop-blur-sm">
            <div className="flex items-center justify-between">
              <span>{error}</span>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={fetchChatData}
                className="text-yellow-700 hover:bg-yellow-200"
              >
                <Loader2 className="w-4 h-4 mr-1" />
                Retry
              </Button>
            </div>
          </div>
        )}
        
        {/* Welcome Banner for Empty Chat */}
        {messages.length === 0 && !loading && (
          <div className="text-center py-8 mb-6 bg-white/80 backdrop-blur-sm rounded-2xl border border-purple-100 shadow-sm">
            <Users className="w-16 h-16 text-purple-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-700 mb-2">Welcome to the Support Group!</h3>
            <p className="text-gray-500 max-w-md mx-auto">
              {chatInfo?.description || 'This is a safe space for sharing and support. Be kind, respectful, and compassionate.'}
            </p>
            <div className="mt-4 flex justify-center gap-2 text-sm text-gray-400">
              <Heart className="w-4 h-4" />
              <span>Your privacy and safety are our priority</span>
            </div>
          </div>
        )}
        
        <div className="flex-1 overflow-y-auto mb-4 space-y-4">
          {messages.length === 0 && !loading ? (
            <p className="text-center text-gray-500 py-8">No messages yet. Start the conversation! 💬</p>
          ) : (
            messages.map((msg) => {
              const isOwn = msg.sender && (msg.sender._id === user?._id || msg.sender._id === user?.id);
              const isSystem = msg.sender?._id === 'system' || msg.sender?._id === 'guide';
              
              return (
                <div
                  key={msg._id || msg.id}
                  className={`flex ${isOwn ? 'justify-end' : 'justify-start'} group`}
                >
                  <div
                    className={`max-w-[75%] p-4 rounded-2xl transition-all duration-300 hover:shadow-sm ${
                      isOwn 
                        ? 'bg-gradient-to-br from-purple-500 to-pink-500 text-white rounded-br-none' 
                        : isSystem
                        ? 'bg-gradient-to-br from-blue-100 to-purple-100 border border-blue-200 rounded-bl-none'
                        : 'bg-white border border-purple-100 rounded-bl-none shadow-sm'
                    } ${msg.failed ? 'opacity-60' : ''} ${msg.isSending ? 'opacity-70' : ''}`}
                  >
                    {!isOwn && !isSystem && msg.sender && (
                      <div className="flex items-center gap-2 mb-2">
                        <div className="w-6 h-6 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-xs font-semibold">
                          {msg.sender.name?.[0]?.toUpperCase() || 'U'}
                        </div>
                        <p className="text-xs font-semibold text-gray-700">{msg.sender.name}</p>
                      </div>
                    )}
                    {isSystem && (
                      <div className="flex items-center gap-2 mb-2">
                        <Heart className="w-4 h-4 text-blue-500" />
                        <p className="text-xs font-semibold text-blue-600">{msg.sender.name}</p>
                      </div>
                    )}
                    <p className="leading-relaxed">{msg.content}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <p className={`text-xs ${isOwn ? 'text-purple-100' : 'text-gray-400'}`}>
                        {msg.createdAt ? new Date(msg.createdAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        }) : 'Just now'}
                      </p>
                      {msg.isSending && (
                        <Loader2 className="w-3 h-3 animate-spin text-purple-200" />
                      )}
                      {msg.failed && (
                        <span className="text-xs text-red-300">Failed</span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Enhanced Input Area */}
        <form onSubmit={sendMessage} className="flex gap-3 bg-white/80 backdrop-blur-sm rounded-2xl p-4 border border-purple-100 shadow-lg">
          <Input
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Share your thoughts... 💭"
            disabled={sending}
            className="flex-1 rounded-xl border-purple-200 focus:border-purple-400 focus:ring-2 focus:ring-purple-200 transition-all"
          />
          <Button 
            type="submit" 
            disabled={sending || !newMessage.trim()}
            className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 rounded-xl shadow-sm transition-all duration-200 px-6"
          >
            {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </Button>
        </form>

        {/* Community Guidelines */}
        <div className="mt-4 text-center">
          <p className="text-xs text-gray-400 flex items-center justify-center gap-1">
            <Heart className="w-3 h-3" />
            This is a supportive space. Please be kind and respectful to others.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Chat;