// src/pages/AIChatbot.jsx
import { useEffect, useState, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardDescription, CardFooter } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { ScrollArea } from '../components/ui/scroll-area';
import { 
  Loader2, Bot, User, RefreshCcw, ArrowLeft, Send, Sparkles, Heart, 
  Shield, BookOpen, Zap, Brain, AlertTriangle, Info, Clock
} from 'lucide-react';
import { cn } from '../lib/utils';
import { api } from '../integrations/api';
import { useAuth } from '../hooks/useAuth';

const AIChatbot = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [backendOnline, setBackendOnline] = useState(true);
  const [isTyping, setIsTyping] = useState(false);
  const scrollAreaRef = useRef(null);

  // Mental health quick prompts
  const quickPrompts = [
    "I'm feeling anxious today",
    "I've been really stressed lately",
    "I'm struggling with sadness",
    "I'm feeling lonely and isolated",
    "I need coping strategies for anxiety",
    "How can I practice self-care?",
    "I'm having trouble sleeping",
    "I feel overwhelmed with everything",
    "I'm dealing with negative thoughts",
    "How can I improve my mood?"
  ];

  // Crisis resources
  const crisisResources = [
    { name: "National Suicide Prevention Lifeline", number: "988", type: "crisis" },
    { name: "Crisis Text Line", number: "Text HOME to 741741", type: "crisis" },
    { name: "Emergency Services", number: "911", type: "emergency" },
    { name: "SAMHSA Helpline", number: "1-800-662-4357", type: "support" }
  ];

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!authLoading && !user) navigate('/login');
  }, [authLoading, user, navigate]);

  // Check if backend is online
  const checkBackend = async () => {
    try {
      await api.get('/health');
      setBackendOnline(true);
    } catch (err) {
      setBackendOnline(false);
    }
  };

  // Load chat history from backend
  const loadChatHistory = useCallback(async () => {
    try {
      const response = await api.get(`/ai/${user._id}`);
      if (response.data && Array.isArray(response.data)) {
        setMessages(response.data);
      }
    } catch (err) {
      console.log('No existing chat history');
      // Start with welcome message if no history
      if (messages.length === 0) {
        setMessages([
          {
            role: 'assistant',
            content: "Hello! I'm your Mindcare AI assistant. I'm here to provide mental health support, coping strategies, and a safe space to talk. Everything you share is confidential. How are you feeling today? 💭",
            timestamp: new Date().toISOString(),
            metadata: {
              category: 'welcome',
              isFallback: !backendOnline
            }
          }
        ]);
      }
    }
  }, [user, messages.length, backendOnline]);

  useEffect(() => {
    if (user) {
      checkBackend();
      loadChatHistory();
    }
  }, [user, loadChatHistory]);

  // Scroll to bottom when messages update
  useEffect(() => {
    if (scrollAreaRef.current) {
      const viewport = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (viewport) {
        viewport.scrollTop = viewport.scrollHeight;
      }
    }
  }, [messages]);

  // Send message to AI
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    
    try {
      setLoading(true);
      setIsTyping(true);
      
      // Add user message immediately
      const userMsg = { 
        content: userMessage, 
        role: 'user', 
        timestamp: new Date().toISOString() 
      };
      setMessages(prev => [...prev, userMsg]);
      setInput('');

      // Send message to AI endpoint
      const response = await api.post('/ai/chat', {
        message: userMessage,
        userId: user._id
      });

      // Add AI response
      const aiMsg = { 
        content: response.data.reply, 
        role: 'assistant', 
        timestamp: response.data.timestamp,
        metadata: {
          category: response.data.category,
          requiresImmediateAction: response.data.requiresImmediateAction,
          isFallback: response.data.isFallback || false
        }
      };
      setMessages(prev => [...prev, aiMsg]);

    } catch (err) {
      console.error('Error sending message to AI:', err);
      
      // Enhanced fallback response
      const errorMsg = { 
        content: "I'm having trouble connecting right now. Please try again in a moment. In the meantime, remember to practice deep breathing or reach out to a trusted person. You're not alone. 🌸", 
        role: 'assistant', 
        timestamp: new Date().toISOString(),
        metadata: { 
          category: 'error',
          isFallback: true 
        }
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setLoading(false);
      setIsTyping(false);
    }
  };

  // Demo version that works without backend
  const handleSendMessageDemo = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = input.trim().toLowerCase();
    
    setLoading(true);
    setIsTyping(true);
    
    // Add user message immediately
    const userMsg = { 
      content: input.trim(), 
      role: 'user', 
      timestamp: new Date().toISOString() 
    };
    setMessages(prev => [...prev, userMsg]);
    setInput('');

    // Simulate AI thinking delay
    setTimeout(() => {
      let aiResponse = "";
      let category = "general";
      let requiresImmediateAction = false;

      // Enhanced response logic
      if (userMessage.includes('suicide') || userMessage.includes('kill myself') || userMessage.includes('end it all') || userMessage.includes('want to die')) {
        aiResponse = `I'm really concerned about what you're sharing. Your safety is the most important thing right now. Please reach out to these resources immediately:\n\n🔴 National Suicide Prevention Lifeline: 988\n🔴 Crisis Text Line: Text HOME to 741741\n🔴 Emergency Services: 911\n\nYou don't have to go through this alone. Help is available right now, and there are people who want to support you. Please reach out. 💙`;
        category = "crisis";
        requiresImmediateAction = true;
      } else if (userMessage.includes('anxious') || userMessage.includes('anxiety') || userMessage.includes('worried') || userMessage.includes('panic')) {
        aiResponse = "I hear that you're feeling anxious. That's completely valid. 🌿 Let's try the 5-4-3-2-1 grounding technique: Name 5 things you can see, 4 things you can touch, 3 things you can hear, 2 things you can smell, and 1 thing you can taste. This can help bring you back to the present moment when anxiety feels overwhelming.";
        category = "anxiety";
      } else if (userMessage.includes('sad') || userMessage.includes('depress') || userMessage.includes('hopeless') || userMessage.includes('empty')) {
        aiResponse = "I'm sorry you're feeling this way. It takes courage to acknowledge these feelings. 💙 Remember, this feeling is temporary. Even when it doesn't feel like it, there are people who care about you. Would you like to talk more about what's been going on?";
        category = "depression";
      } else if (userMessage.includes('stress') || userMessage.includes('stressed') || userMessage.includes('overwhelmed')) {
        aiResponse = "Stress can feel overwhelming. Remember to take things one step at a time. 🍃 What's been the main source of stress for you lately? Sometimes breaking it down into smaller pieces can make it feel more manageable. Try taking three deep breaths with me right now.";
        category = "stress";
      } else if (userMessage.includes('lonely') || userMessage.includes('alone') || userMessage.includes('isolated')) {
        aiResponse = "Feeling lonely can be really difficult. You're not alone in feeling this way. 🤗 Would you like me to suggest some ways to connect with others or find community support? Sometimes joining a support group or reaching out to an old friend can make a big difference.";
        category = "loneliness";
      } else if (userMessage.includes('sleep') || userMessage.includes('insomnia')) {
        aiResponse = "Sleep issues can really impact your mental health. Let's talk about establishing a relaxing bedtime routine. 😴 Try avoiding screens an hour before bed, creating a comfortable sleep environment, and practicing some gentle stretches. Consistency is key when it comes to improving sleep.";
        category = "sleep";
      } else if (userMessage.includes('angry') || userMessage.includes('mad') || userMessage.includes('frustrated')) {
        aiResponse = "Anger is a normal emotion, and it's okay to feel this way. 🧘 Let's try some healthy ways to process these feelings. You could try writing in a journal, going for a walk, or practicing some deep breathing. What's triggering these feelings for you right now?";
        category = "anger";
      } else {
        aiResponse = "Thank you for sharing. I'm listening and I care about what you're going through. 🌟 Could you tell me more about how you're feeling? Remember, whatever you're experiencing is valid, and you don't have to face it alone.";
        category = "general";
      }

      const aiMsg = { 
        content: aiResponse, 
        role: 'assistant', 
        timestamp: new Date().toISOString(),
        metadata: {
          category: category,
          requiresImmediateAction: requiresImmediateAction,
          isFallback: true
        }
      };
      setMessages(prev => [...prev, aiMsg]);
      setLoading(false);
      setIsTyping(false);
    }, 2000);
  };

  // Clear chat history
  const handleClearChat = async () => {
    try {
      if (backendOnline) {
        await api.delete(`/ai/${user._id}`);
      }
      setMessages([
        {
          role: 'assistant',
          content: "Hello! I'm your Mindcare AI assistant. I'm here to provide mental health support, coping strategies, and a safe space to talk. Everything you share is confidential. How are you feeling today? 💭",
          timestamp: new Date().toISOString(),
          metadata: {
            category: 'welcome',
            isFallback: !backendOnline
          }
        }
      ]);
    } catch (err) {
      console.error('Error clearing chat:', err);
    }
  };

  // Quick prompt handler
  const handleQuickPrompt = (prompt) => {
    setInput(prompt);
    // Auto-send after a short delay
    setTimeout(() => {
      if (backendOnline) handleSendMessage({ preventDefault: () => {} });
      else handleSendMessageDemo({ preventDefault: () => {} });
    }, 100);
  };

  // Format message content with line breaks
  const formatMessageContent = (content) => {
    return content.split('\n').map((line, index) => (
      <span key={index}>
        {line}
        {index < content.split('\n').length - 1 && <br />}
      </span>
    ));
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
        <div className="text-center">
          <div className="relative">
            <Loader2 className="w-12 h-12 animate-spin text-purple-600 mx-auto" />
            <Heart className="w-6 h-6 text-pink-500 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
          </div>
          <span className="ml-2 text-gray-600 mt-4 block">Loading your Mindcare assistant...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      <nav className="border-b border-purple-200/50 backdrop-blur-lg bg-white/70 shadow-sm">
        <div className="container mx-auto px-4 py-4 flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate('/community')} className="hover:bg-purple-100 transition-colors">
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Bot className="w-8 h-8 text-purple-600" />
              <Sparkles className="w-4 h-4 text-yellow-500 absolute -top-1 -right-1" />
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                Mindcare AI Assistant
              </h1>
              <p className="text-xs text-gray-500">
                {backendOnline ? 'AI-powered mental health support' : 'Demo mode - basic support'}
              </p>
            </div>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-6 max-w-6xl">
        <div className="grid lg:grid-cols-4 gap-6">
          {/* Sidebar with Resources */}
          <div className="lg:col-span-1 space-y-6">
            {/* Quick Prompts */}
            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader className="pb-3">
                <CardDescription className="flex items-center gap-2 text-purple-600 font-semibold">
                  <Zap className="w-4 h-4" />
                  Quick Prompts
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                {quickPrompts.map((prompt, idx) => (
                  <Button
                    key={idx}
                    variant="outline"
                    className="w-full text-xs h-auto py-2 px-3 text-left justify-start hover:bg-purple-50 hover:border-purple-200 transition-all border-gray-200"
                    onClick={() => handleQuickPrompt(prompt)}
                  >
                    {prompt}
                  </Button>
                ))}
              </CardContent>
            </Card>

            {/* Crisis Resources */}
            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader className="pb-3">
                <CardDescription className="flex items-center gap-2 text-red-600 font-semibold">
                  <AlertTriangle className="w-4 h-4" />
                  Crisis Support
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {crisisResources.map((resource, idx) => (
                  <div key={idx} className="text-sm">
                    <p className="font-medium text-gray-800">{resource.name}</p>
                    <p className={`text-xs ${
                      resource.type === 'crisis' ? 'text-red-600 font-semibold' : 
                      resource.type === 'emergency' ? 'text-red-700 font-bold' : 
                      'text-blue-600'
                    }`}>
                      {resource.number}
                    </p>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Mental Health Resources */}
            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader className="pb-3">
                <CardDescription className="flex items-center gap-2 text-blue-600 font-semibold">
                  <BookOpen className="w-4 h-4" />
                  Wellness Resources
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-2">
                  <p className="text-xs font-medium text-gray-700">Coping Tools</p>
                  <div className="text-xs text-gray-600 space-y-1">
                    <p className="flex items-center gap-1">🌬️ Deep Breathing Exercises</p>
                    <p className="flex items-center gap-1">📝 Journaling Prompts</p>
                    <p className="flex items-center gap-1">🧘 Mindfulness Techniques</p>
                    <p className="flex items-center gap-1">🚶‍♂️ Grounding Exercises</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Safety Notice */}
            <Card className="shadow-lg border-0 bg-green-50 border-green-200">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <Shield className="w-5 h-5 text-green-600 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-green-800">Your Safety Matters</p>
                    <p className="text-xs text-green-700 mt-1">
                      This AI provides support but is not a replacement for professional help. In crisis, contact emergency services immediately.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Chat Area */}
          <div className="lg:col-span-3">
            <Card className="min-h-[calc(100vh-12rem)] shadow-lg border-0 bg-white/80 backdrop-blur-sm flex flex-col overflow-hidden">
              <CardHeader className="bg-gradient-to-r from-purple-600 to-pink-600 text-white pb-4">
                <div className="flex items-center justify-between">
                  <div>
                    <CardDescription className="text-purple-100">
                      {backendOnline ? 'Connected to AI assistant' : 'Demo mode - basic responses'}
                      {backendOnline && ' • Powered by OpenAI'}
                    </CardDescription>
                    <p className="text-purple-100 text-sm mt-1">Always here to listen • 24/7 Support</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="icon" onClick={handleClearChat} title="Clear chat" className="text-white hover:bg-white/20">
                      <RefreshCcw className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="flex-1 h-[calc(100vh-20rem)] p-0">
                <ScrollArea className="h-full px-6" ref={scrollAreaRef}>
                  <div className="space-y-6 py-6">
                    {messages.length === 0 ? (
                      <div className="text-center text-gray-500 py-12">
                        <div className="w-20 h-20 bg-gradient-to-br from-purple-100 to-pink-100 rounded-full flex items-center justify-center mx-auto mb-6">
                          <Brain className="w-10 h-10 text-purple-600" />
                        </div>
                        <p className="text-lg font-semibold text-gray-700">Hello! I'm your Mindcare assistant</p>
                        <p className="text-sm mt-2">How can I support your mental wellness today?</p>
                        <div className="mt-4 flex items-center justify-center gap-2 text-xs text-gray-400">
                          <Shield className="w-3 h-3" />
                          <span>Safe, confidential, and compassionate support</span>
                        </div>
                      </div>
                    ) : (
                      messages.map((msg, idx) => (
                        <div
                          key={idx}
                          className={cn(
                            'flex gap-4 p-4 rounded-2xl max-w-[85%] transition-all duration-300 hover:shadow-sm',
                            msg.role === 'assistant' 
                              ? 'bg-gradient-to-br from-purple-50 to-blue-50 mr-auto border border-purple-100' 
                              : 'bg-gradient-to-br from-gray-50 to-white ml-auto border border-gray-200 shadow-sm',
                            // Highlight crisis messages
                            msg.metadata?.requiresImmediateAction && 'border-2 border-red-300 bg-red-50 animate-pulse'
                          )}
                        >
                          <div className={cn(
                            'w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 shadow-sm',
                            msg.role === 'assistant' 
                              ? msg.metadata?.requiresImmediateAction
                                ? 'bg-red-500 text-white'
                                : 'bg-gradient-to-br from-purple-500 to-pink-500 text-white'
                              : 'bg-gradient-to-br from-gray-600 to-gray-700 text-white'
                          )}>
                            {msg.role === 'assistant' ? (
                              msg.metadata?.requiresImmediateAction ? (
                                <AlertTriangle className="w-4 h-4" />
                              ) : (
                                <Bot className="w-4 h-4" />
                              )
                            ) : (
                              <User className="w-4 h-4" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            {/* Crisis Alert */}
                            {msg.metadata?.requiresImmediateAction && (
                              <div className="mb-3 p-3 bg-red-100 border border-red-300 rounded-lg">
                                <div className="flex items-center gap-2 text-red-800 font-semibold text-sm">
                                  <AlertTriangle className="w-4 h-4" />
                                  Immediate Support Needed
                                </div>
                                <p className="text-xs text-red-700 mt-1">
                                  Please contact emergency services if you're in immediate danger
                                </p>
                              </div>
                            )}
                            
                            {/* Fallback Notice */}
                            {msg.metadata?.isFallback && (
                              <div className="mb-2 text-xs text-amber-600 flex items-center gap-1">
                                <Info className="w-3 h-3" />
                                Basic support mode - some features limited
                              </div>
                            )}
                            
                            <p className="text-sm whitespace-pre-wrap break-words leading-relaxed">
                              {formatMessageContent(msg.content)}
                            </p>
                            
                            {/* Message Metadata */}
                            <div className="flex items-center gap-2 mt-2 text-xs text-gray-400">
                              <Clock className="w-3 h-3" />
                              <span>
                                {msg.timestamp ? new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Just now'}
                              </span>
                              {msg.metadata?.category && (
                                <>
                                  <span>•</span>
                                  <span className="capitalize">{msg.metadata.category}</span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                    
                    {/* Typing Indicator */}
                    {isTyping && (
                      <div className="flex gap-4 p-4 rounded-2xl bg-gradient-to-br from-purple-50 to-blue-50 max-w-[85%] mr-auto border border-purple-100">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 text-white flex items-center justify-center flex-shrink-0 shadow-sm">
                          <Bot className="w-4 h-4" />
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="flex gap-1">
                            <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce"></div>
                            <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                            <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                          </div>
                          <span className="text-sm text-gray-600">
                            {backendOnline ? 'Thinking of supportive response...' : 'Processing your message...'}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </ScrollArea>
              </CardContent>

              <CardFooter className="bg-gradient-to-r from-gray-50 to-white border-t border-gray-200 p-6">
                <form 
                  onSubmit={backendOnline ? handleSendMessage : handleSendMessageDemo} 
                  className="w-full flex gap-3"
                >
                  <div className="flex-1 relative">
                    <input
                      type="text"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      placeholder="Share how you're feeling or what's on your mind... 💭"
                      className="w-full min-h-12 rounded-2xl border border-gray-300 bg-white px-4 py-3 text-sm shadow-sm placeholder:text-gray-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 focus-visible:border-transparent transition-all"
                      disabled={loading}
                    />
                  </div>
                  <Button 
                    type="submit" 
                    disabled={loading || !input.trim()}
                    className="flex-shrink-0 rounded-2xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 shadow-sm transition-all duration-200 px-6 disabled:opacity-50"
                  >
                    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  </Button>
                </form>
              </CardFooter>
            </Card>

            {/* Connection Status */}
            <div className="mt-4 text-center">
              <p className="text-xs text-gray-500 flex items-center justify-center gap-2">
                {backendOnline ? (
                  <>
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    Connected to AI assistant • Powered by OpenAI
                  </>
                ) : (
                  <>
                    <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
                    Demo mode • Connect to backend for full AI features
                  </>
                )}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIChatbot;