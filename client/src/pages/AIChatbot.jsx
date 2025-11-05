import { useEffect, useState, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardDescription, CardFooter } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { ScrollArea } from '../components/ui/scroll-area';
import { useAuth } from '../hooks/useAuth';
import { supabase } from '../integrations/supabase/client';
import { 
  Send, 
  Loader2, 
  Bot,
  User,
  RefreshCcw,
  ArrowLeft
} from 'lucide-react';
import { cn } from '../lib/utils';
import { generateAIResponse } from '../lib/ai';

const AIChatbot = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const scrollAreaRef = useRef(null);

  const fetchChatHistory = useCallback(() => {
    const fetchData = async () => {
      try {
        const { data, error } = await supabase
          .from('ai_chat_messages')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: true });

        if (error) throw error;
        setMessages(data || []);
      } catch (error) {
        console.error('Error fetching chat history:', error);
      }
    };
    fetchData();
  }, [user?.id]);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/login');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (user) {
      fetchChatHistory();
    }
  }, [user, fetchChatHistory]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    if (scrollAreaRef.current) {
      const scrollContainer = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (scrollContainer) {
        scrollContainer.scrollTop = scrollContainer.scrollHeight;
      }
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = {
      content: input.trim(),
      role: 'user',
      user_id: user.id,
    };

    try {
      setLoading(true);
      setInput('');
      setMessages(prev => [...prev, userMessage]);

      // Save user message to Supabase
      const { error: userMsgError } = await supabase
        .from('ai_chat_messages')
        .insert(userMessage);

      if (userMsgError) throw userMsgError;

      // Generate AI response
      const aiContent = await generateAIResponse(messages.concat([userMessage]));
      
      const aiResponse = {
        content: aiContent,
        role: 'assistant',
        user_id: user.id,
      };

      // Save AI response to Supabase
      const { error: aiMsgError } = await supabase
        .from('ai_chat_messages')
        .insert(aiResponse);

      if (aiMsgError) throw aiMsgError;

      setMessages(prev => [...prev, aiResponse]);
    } catch (error) {
      console.error('Error sending message:', error);
    } finally {
      setLoading(false);
    }
  };

  const clearChat = async () => {
    try {
      const { error } = await supabase
        .from('ai_chat_messages')
        .delete()
        .eq('user_id', user.id);

      if (error) throw error;
      setMessages([]);
    } catch (error) {
      console.error('Error clearing chat:', error);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-accent/20 to-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-accent/20 to-background">
      <nav className="border-b border-border/50 backdrop-blur-sm bg-card/50">
        <div className="container mx-auto px-4 py-4 flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate('/')}
          >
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
        <Card className="min-h-[calc(100vh-12rem)] shadow-medium">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardDescription>
                Your supportive companion for mental well-being
              </CardDescription>
              <Button
                variant="ghost"
                size="icon"
                onClick={clearChat}
                title="Clear chat history"
              >
                <RefreshCcw className="w-4 h-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="flex-1 h-[calc(100vh-20rem)]">
            <ScrollArea className="h-full pr-4" ref={scrollAreaRef}>
              <div className="space-y-4" ref={messagesEndRef}>
                {messages.length === 0 ? (
                  <div className="text-center text-muted-foreground py-8">
                    <Bot className="w-12 h-12 mx-auto mb-4 text-primary/50" />
                    <p>Hi! I'm your mental health assistant.</p>
                    <p className="text-sm">How can I help you today?</p>
                  </div>
                ) : (
                  messages.map((message, index) => (
                    <div
                      key={index}
                      className={cn(
                        "flex gap-3 p-4 rounded-lg",
                        message.role === 'assistant' 
                          ? "bg-muted/50" 
                          : "bg-primary/5"
                      )}
                    >
                      {message.role === 'assistant' ? (
                        <Bot className="w-6 h-6 text-primary flex-shrink-0" />
                      ) : (
                        <User className="w-6 h-6 text-primary flex-shrink-0" />
                      )}
                      <p className="text-sm leading-relaxed whitespace-pre-wrap">
                        {message.content}
                      </p>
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
                placeholder="Type your message here..."
                className="flex-1 min-h-10 rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                disabled={loading}
              />
              <Button type="submit" disabled={loading || !input.trim()}>
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
              </Button>
            </form>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
};

export default AIChatbot;