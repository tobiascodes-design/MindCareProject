// src/pages/AIChatbot.jsx
import { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardDescription, CardFooter } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { ScrollArea } from '../components/ui/scroll-area';
import { Loader2, Bot, User, RefreshCcw, ArrowLeft, Send } from 'lucide-react';
import { cn } from '../lib/utils';
import { fetchMessages, sendMessage } from '../integrations/api';
import { useAuth } from '../hooks/useAuth';

const AIChatbot = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollAreaRef = useRef(null);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!authLoading && !user) navigate('/login');
  }, [authLoading, user, navigate]);

  // Load chat messages from backend
  const loadChat = async () => {
    try {
      const data = await fetchMessages();
      // Assuming backend returns an array of messages with content and role
      setMessages(data || []);
    } catch (err) {
      console.error('Failed to load chat messages', err);
    }
  };

  useEffect(() => {
    if (user) loadChat();
  }, [user]);

  // Scroll to bottom when messages update
  useEffect(() => {
    if (scrollAreaRef.current) {
      const viewport = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (viewport) viewport.scrollTop = viewport.scrollHeight;
    }
  }, [messages]);

  // Handle sending a user message
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    try {
      setLoading(true);
      // Add user message locally
      setMessages(prev => [...prev, { content: input, role: 'user' }]);
      setInput('');

      // Send message to backend and get AI response
      const data = await sendMessage(input);
      if (data) {
        // Assuming backend returns an object like { content: "AI response" }
        setMessages(prev => [...prev, { content: data.content, role: 'assistant' }]);
      }
    } catch (err) {
      console.error('Error sending message', err);
    } finally {
      setLoading(false);
    }
  };

  // Clear chat locally
  const handleClearChat = () => {
    setMessages([]);
  };

  if (authLoading) return <Loader2 className="animate-spin w-8 h-8" />;

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-accent/20 to-background">
      <nav className="border-b border-border/50 backdrop-blur-sm bg-card/50">
        <div className="container mx-auto px-4 py-4 flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate('/')}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div className="flex items-center gap-2">
            <Bot className="w-6 h-6 text-primary" />
            <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              AI Mental Health Assistant
            </h1>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-6 max-w-4xl">
        <Card className="min-h-[calc(100vh-12rem)] shadow-medium flex flex-col">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardDescription>Your supportive companion for mental well-being</CardDescription>
              <Button variant="ghost" size="icon" onClick={handleClearChat}>
                <RefreshCcw className="w-4 h-4" />
              </Button>
            </div>
          </CardHeader>

          <CardContent className="flex-1 h-[calc(100vh-20rem)]">
            <ScrollArea className="h-full pr-4" ref={scrollAreaRef}>
              <div className="space-y-4">
                {messages.length === 0 ? (
                  <div className="text-center text-muted-foreground py-8">
                    <Bot className="w-12 h-12 mx-auto mb-4 text-primary/50" />
                    <p>Hi! I'm your mental health assistant.</p>
                    <p className="text-sm">How can I help you today?</p>
                  </div>
                ) : (
                  messages.map((msg, idx) => (
                    <div
                      key={idx}
                      className={cn(
                        'flex gap-3 p-4 rounded-lg',
                        msg.role === 'assistant' ? 'bg-muted/50' : 'bg-primary/5'
                      )}
                    >
                      {msg.role === 'assistant' ? (
                        <Bot className="w-6 h-6 text-primary" />
                      ) : (
                        <User className="w-6 h-6 text-primary" />
                      )}
                      <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                    </div>
                  ))
                )}
              </div>
            </ScrollArea>
          </CardContent>

          <CardFooter>
            <form onSubmit={handleSendMessage} className="w-full flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type your message..."
                className="flex-1 min-h-10 rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                disabled={loading}
              />
              <Button type="submit" disabled={loading || !input.trim()}>
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              </Button>
            </form>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
};

export default AIChatbot;
