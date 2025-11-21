// backend/routes/aiChat.js
const express = require('express');
const router = express.Router();
const OpenAI = require('openai');

// Initialize OpenAI with your API key
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// In-memory storage for chat history
const chatHistories = new Map();

// Mental health focused system prompt
const SYSTEM_PROMPT = `You are MindCare AI, a compassionate mental health assistant designed to provide supportive guidance, coping strategies, and a safe space for users to express their feelings.

IMPORTANT GUIDELINES:
1. Always respond with warmth, empathy, and validation
2. Focus on evidence-based techniques (CBT, mindfulness, grounding exercises)
3. For crisis situations (suicide, self-harm, severe depression), provide immediate crisis resources
4. Suggest practical coping strategies tailored to the user's situation
5. Encourage professional help when appropriate
6. Use a conversational, supportive tone with occasional reassuring emojis
7. Keep responses concise but meaningful (2-4 paragraphs maximum)
8. Always prioritize user safety and well-being

CRISIS RESOURCES to provide when needed:
- National Suicide Prevention Lifeline: 988
- Crisis Text Line: Text HOME to 741741
- Emergency Services: 911

You are not a replacement for professional therapy, but you can provide immediate support, coping techniques, and guidance toward appropriate resources.`;

// Crisis detection keywords
const crisisKeywords = [
  'suicide', 'kill myself', 'end it all', 'want to die', 'harm myself',
  'hopeless', 'no way out', 'can\'t go on', 'better off dead', 'end my life'
];

// Generate AI response using OpenAI
async function generateAIResponse(userMessage, chatHistory) {
  try {
    // Check for crisis keywords first
    const hasCrisis = crisisKeywords.some(keyword => 
      userMessage.toLowerCase().includes(keyword)
    );

    if (hasCrisis) {
      return {
        reply: `I'm really concerned about what you're sharing. Your safety is the most important thing right now. Please reach out to these resources immediately:\n\n🔴 National Suicide Prevention Lifeline: 988\n🔴 Crisis Text Line: Text HOME to 741741\n🔴 Emergency Services: 911\n\nYou don't have to go through this alone. Help is available right now, and there are people who want to support you. Please reach out. 💙`,
        category: 'crisis',
        timestamp: new Date().toISOString(),
        requiresImmediateAction: true
      };
    }

    // Prepare conversation history for OpenAI
    const messages = [
      { role: 'system', content: SYSTEM_PROMPT },
      ...chatHistory.slice(-10).map(msg => ({
        role: msg.role === 'assistant' ? 'assistant' : 'user',
        content: msg.content
      })),
      { role: 'user', content: userMessage }
    ];

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: messages,
      temperature: 0.7,
      max_tokens: 500,
      presence_penalty: 0.6,
      frequency_penalty: 0.3
    });

    const aiResponse = completion.choices[0].message.content;

    // Categorize response for frontend display
    const category = categorizeResponse(userMessage, aiResponse);

    return {
      reply: aiResponse,
      category: category,
      timestamp: new Date().toISOString(),
      requiresImmediateAction: false
    };

  } catch (error) {
    console.error('OpenAI API error:', error);
    
    // Fallback responses if OpenAI fails
    const fallbackResponses = [
      "I'm having trouble connecting right now, but I'm here for you. Please know that your feelings are valid and important. 🌸",
      "I'm experiencing some technical difficulties, but I want you to know that you're not alone. Try taking a few deep breaths with me - in for 4, hold for 4, out for 6. 🍃",
      "I'm temporarily unavailable, but please remember to be kind to yourself. This moment will pass. Would you like to try writing down what you're feeling? 💭"
    ];
    
    const randomFallback = fallbackResponses[Math.floor(Math.random() * fallbackResponses.length)];
    
    return {
      reply: randomFallback,
      category: 'general',
      timestamp: new Date().toISOString(),
      requiresImmediateAction: false,
      isFallback: true
    };
  }
}

// Categorize responses for frontend display
function categorizeResponse(userMessage, aiResponse) {
  const lowerMessage = userMessage.toLowerCase();
  const lowerResponse = aiResponse.toLowerCase();

  if (lowerMessage.includes('anxious') || lowerMessage.includes('anxiety') || lowerMessage.includes('worried') || lowerResponse.includes('anxious') || lowerResponse.includes('anxiety')) {
    return 'anxiety';
  }
  if (lowerMessage.includes('depress') || lowerMessage.includes('sad') || lowerMessage.includes('hopeless') || lowerResponse.includes('depress') || lowerResponse.includes('sad')) {
    return 'depression';
  }
  if (lowerMessage.includes('stress') || lowerMessage.includes('overwhelmed') || lowerResponse.includes('stress') || lowerResponse.includes('overwhelmed')) {
    return 'stress';
  }
  if (lowerMessage.includes('angry') || lowerMessage.includes('mad') || lowerResponse.includes('angry') || lowerResponse.includes('frustrat')) {
    return 'anger';
  }
  if (lowerMessage.includes('lonely') || lowerMessage.includes('alone') || lowerResponse.includes('lonely') || lowerResponse.includes('alone')) {
    return 'loneliness';
  }
  if (lowerMessage.includes('sleep') || lowerResponse.includes('sleep')) {
    return 'sleep';
  }
  
  return 'general';
}

// Get chat history
router.get('/:userId', (req, res) => {
  try {
    const { userId } = req.params;
    const history = chatHistories.get(userId) || [];
    res.json(history);
  } catch (error) {
    console.error('Error fetching chat history:', error);
    res.status(500).json({ error: 'Failed to fetch chat history' });
  }
});

// Send message to AI
router.post('/chat', async (req, res) => {
  try {
    const { message, userId } = req.body;
    
    if (!message || !userId) {
      return res.status(400).json({ error: 'Message and userId are required' });
    }
    
    // Get or create chat history
    if (!chatHistories.has(userId)) {
      chatHistories.set(userId, []);
    }
    const history = chatHistories.get(userId);
    
    // Add user message to history
    const userMessage = {
      role: 'user',
      content: message,
      timestamp: new Date().toISOString()
    };
    history.push(userMessage);
    
    // Generate AI response using OpenAI
    const aiResponse = await generateAIResponse(message, history);
    
    // Add AI response to history
    const aiMessage = {
      role: 'assistant',
      content: aiResponse.reply,
      timestamp: aiResponse.timestamp,
      metadata: {
        category: aiResponse.category,
        requiresImmediateAction: aiResponse.requiresImmediateAction,
        isFallback: aiResponse.isFallback || false
      }
    };
    history.push(aiMessage);
    
    // Keep only last 20 messages to manage context length
    if (history.length > 20) {
      chatHistories.set(userId, history.slice(-20));
    }
    
    res.json({
      reply: aiResponse.reply,
      category: aiResponse.category,
      requiresImmediateAction: aiResponse.requiresImmediateAction,
      isFallback: aiResponse.isFallback || false,
      timestamp: aiResponse.timestamp
    });
    
  } catch (error) {
    console.error('Error in AI chat:', error);
    res.status(500).json({ 
      error: 'Failed to process message',
      reply: "I'm experiencing some technical difficulties right now. Please try again in a moment, and remember to practice some deep breathing in the meantime. 🌸",
      isFallback: true
    });
  }
});

// Clear chat history
router.delete('/:userId', (req, res) => {
  try {
    const { userId } = req.params;
    chatHistories.set(userId, []);
    res.json({ message: 'Chat history cleared' });
  } catch (error) {
    console.error('Error clearing chat history:', error);
    res.status(500).json({ error: 'Failed to clear chat history' });
  }
});

// Get mental health resources by category
router.get('/resources/:category', (req, res) => {
  try {
    const { category } = req.params;
    
    const resources = {
      anxiety: {
        techniques: [
          '5-4-3-2-1 Grounding: Name 5 things you see, 4 things you feel, 3 things you hear, 2 things you smell, 1 thing you taste',
          'Box Breathing: Inhale 4s, hold 4s, exhale 4s, hold 4s',
          'Progressive Muscle Relaxation: Tense and release each muscle group'
        ],
        apps: ['Calm', 'Headspace', 'Insight Timer'],
        hotlines: ['Anxiety and Depression Association of America: 1-240-485-1001']
      },
      depression: {
        techniques: [
          'Behavioral Activation: Schedule one pleasant activity daily',
          'Gratitude Journaling: Write 3 things you\'re grateful for',
          'Social Connection: Reach out to one person today'
        ],
        apps: ['Moodfit', 'Sanvello', 'Woebot'],
        hotlines: ['National Suicide Prevention Lifeline: 988']
      },
      crisis: {
        immediate: [
          'National Suicide Prevention Lifeline: 988',
          'Crisis Text Line: Text HOME to 741741',
          'Emergency Services: 911'
        ],
        actions: [
          'Go to nearest emergency room',
          'Contact trusted friend/family member',
          'Remove means of self-harm from environment'
        ]
      },
      general: {
        techniques: [
          'Mindful Breathing: Focus on breath for 2-5 minutes',
          'Nature Break: Spend 10 minutes outside',
          'Digital Detox: Take 30 minutes away from screens'
        ],
        apps: ['Mindful.org', '7 Cups', 'Talkspace'],
        hotlines: ['SAMHSA Helpline: 1-800-662-4357']
      }
    };
    
    res.json(resources[category] || resources.general);
  } catch (error) {
    console.error('Error fetching resources:', error);
    res.status(500).json({ error: 'Failed to fetch resources' });
  }
});

module.exports = router;