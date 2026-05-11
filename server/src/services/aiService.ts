import OpenAI from 'openai';

const USE_MOCK = process.env.USE_MOCK_AI === 'true' || !process.env.OPENAI_API_KEY;

const openai = USE_MOCK ? null : new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const MODEL = 'gpt-4.1-mini';

interface Message {
  content: string;
  senderId: string;
  timestamp?: string;
}

interface ConversationMessage {
  role: 'user' | 'assistant';
  content: string;
}

// Mock responses for demo mode
const mockResponses = {
  greetings: [
    "Hey there! 👋 How can I help you today?",
    "Hello! Great to hear from you. What's on your mind?",
    "Hi! I'm here to help. What would you like to chat about?",
  ],
  general: [
    "That's a great question! Let me think about that... 🤔 I'd say the best approach depends on your specific situation. What are you trying to achieve?",
    "Interesting! I can definitely help with that. Could you tell me a bit more about what you're working on?",
    "Good point! There are a few ways to look at this. What matters most to you in this case?",
    "I understand what you mean. Here's what I think - it really comes down to balancing your priorities. What's most important to you right now?",
    "That makes sense! From my perspective, I'd recommend starting with the basics and building from there. Does that sound helpful?",
  ],
  questions: [
    "Great question! The short answer is: it depends on your goals. But generally speaking, I'd recommend taking a step-by-step approach. 📝",
    "Hmm, let me help you figure this out. What have you tried so far?",
    "I'd be happy to explain! In simple terms, the key is to focus on what matters most first. Want me to elaborate?",
  ],
  thanks: [
    "You're welcome! 😊 Let me know if you need anything else.",
    "Happy to help! Feel free to ask if you have more questions.",
    "Anytime! That's what I'm here for. 🙌",
  ],
  farewell: [
    "Take care! Feel free to chat anytime. 👋",
    "Goodbye! Have a great day! 🌟",
    "See you later! Don't hesitate to reach out if you need anything.",
  ],
};

const suggestionsPool = [
  ["Sounds good!", "Let me check", "I'll get back to you"],
  ["Perfect, thanks!", "Got it 👍", "Will do!"],
  ["Sure thing!", "No problem", "On it!"],
  ["Makes sense", "I agree", "Good idea!"],
  ["Thanks for letting me know", "Noted!", "I understand"],
  ["That works for me", "Count me in!", "Absolutely"],
  ["I'll think about it", "Maybe later", "Let's discuss"],
  ["Great!", "Awesome 🎉", "Love it!"],
];

function getRandomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function getMockChatResponse(message: string): string {
  const lowerMessage = message.toLowerCase();
  
  if (lowerMessage.match(/^(hi|hello|hey|howdy|greetings)/)) {
    return getRandomItem(mockResponses.greetings);
  }
  if (lowerMessage.match(/thank|thanks|thx/)) {
    return getRandomItem(mockResponses.thanks);
  }
  if (lowerMessage.match(/bye|goodbye|see you|later/)) {
    return getRandomItem(mockResponses.farewell);
  }
  if (lowerMessage.includes('?')) {
    return getRandomItem(mockResponses.questions);
  }
  return getRandomItem(mockResponses.general);
}

function getMockSuggestions(messages: Message[], currentUserId: string): string[] {
  const lastMessage = messages[messages.length - 1];
  
  if (lastMessage && lastMessage.senderId !== currentUserId) {
    const content = lastMessage.content.toLowerCase();
    
    if (content.includes('?')) {
      return ["Yes, definitely!", "I'm not sure yet", "Let me think about it"];
    }
    if (content.includes('meeting') || content.includes('call')) {
      return ["Works for me!", "Can we reschedule?", "I'll be there"];
    }
    if (content.includes('thanks') || content.includes('thank')) {
      return ["You're welcome!", "Happy to help!", "Anytime! 😊"];
    }
  }
  
  return getRandomItem(suggestionsPool);
}

function getMockSummary(messages: Message[]): string {
  const messageCount = messages.length;
  const uniqueSenders = new Set(messages.map(m => m.senderId)).size;
  
  const topics = ['general discussion', 'planning', 'updates'];
  const topic = getRandomItem(topics);
  
  return `• ${messageCount} messages exchanged between ${uniqueSenders} participants
• Main topic: ${topic} and coordination
• Action items may include follow-up discussions`;
}

class AIService {
  async chat(message: string, conversationHistory: ConversationMessage[] = []): Promise<string> {
    // Simulate network delay
    await delay(500 + Math.random() * 1000);

    if (USE_MOCK || !openai) {
      console.log('[Mock AI] Generating chat response...');
      return getMockChatResponse(message);
    }

    const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
      {
        role: 'system',
        content: `You are a helpful and friendly AI assistant in a WhatsApp-like chat application. 
Keep your responses conversational, concise, and helpful. 
Use appropriate emojis occasionally to match the casual chat environment.
If you don't know something, be honest about it.`,
      },
      ...conversationHistory.map((msg) => ({
        role: msg.role as 'user' | 'assistant',
        content: msg.content,
      })),
      { role: 'user', content: message },
    ];

    const completion = await openai.chat.completions.create({
      model: MODEL,
      messages,
      max_tokens: 500,
      temperature: 0.7,
    });

    return completion.choices[0]?.message?.content || 'Sorry, I could not generate a response.';
  }

  async suggestReplies(messages: Message[], currentUserId: string): Promise<string[]> {
    // Simulate network delay
    await delay(300 + Math.random() * 500);

    if (USE_MOCK || !openai) {
      console.log('[Mock AI] Generating suggestions...');
      return getMockSuggestions(messages, currentUserId);
    }

    const recentMessages = messages.slice(-10);
    
    const conversationContext = recentMessages
      .map((m) => {
        const sender = m.senderId === currentUserId ? 'Me' : 'Other';
        return `${sender}: ${m.content}`;
      })
      .join('\n');

    const completion = await openai.chat.completions.create({
      model: MODEL,
      messages: [
        {
          role: 'system',
          content: `You are a smart reply suggestion system for a WhatsApp-like chat app.
Based on the conversation context, generate exactly 3 short, casual, and contextually appropriate reply suggestions.
Each reply should be under 10 words.
Make the replies varied in tone - one can be enthusiastic, one neutral, one brief.
Return ONLY the 3 replies, each on a new line, without numbering or bullets.`,
        },
        {
          role: 'user',
          content: `Generate 3 short reply suggestions for this conversation:\n\n${conversationContext}`,
        },
      ],
      max_tokens: 100,
      temperature: 0.8,
    });

    const response = completion.choices[0]?.message?.content || '';
    const suggestions = response
      .split('\n')
      .map((s) => s.trim())
      .filter((s) => s.length > 0 && s.length <= 50)
      .slice(0, 3);

    if (suggestions.length < 3) {
      const defaults = ['Sounds good!', 'Got it, thanks!', "I'll get back to you"];
      while (suggestions.length < 3) {
        suggestions.push(defaults[suggestions.length]);
      }
    }

    return suggestions;
  }

  async summarize(messages: Message[]): Promise<string> {
    // Simulate network delay
    await delay(400 + Math.random() * 800);

    if (USE_MOCK || !openai) {
      console.log('[Mock AI] Generating summary...');
      return getMockSummary(messages);
    }

    const recentMessages = messages.slice(-20);
    
    const conversationText = recentMessages
      .map((m) => {
        const time = m.timestamp ? new Date(m.timestamp).toLocaleTimeString() : '';
        return `[${time}] ${m.senderId}: ${m.content}`;
      })
      .join('\n');

    const completion = await openai.chat.completions.create({
      model: MODEL,
      messages: [
        {
          role: 'system',
          content: `You are a conversation summarizer for a WhatsApp-like chat app.
Summarize the conversation in exactly 3 concise bullet points.
Focus on:
- Main topics discussed
- Key decisions or action items
- Important information shared

Format: Return exactly 3 bullet points, each starting with "•"
Keep each point under 20 words.`,
        },
        {
          role: 'user',
          content: `Summarize this conversation:\n\n${conversationText}`,
        },
      ],
      max_tokens: 200,
      temperature: 0.5,
    });

    return completion.choices[0]?.message?.content || '• Unable to generate summary\n• Please try again\n• With more messages';
  }
}

export const aiService = new AIService();
