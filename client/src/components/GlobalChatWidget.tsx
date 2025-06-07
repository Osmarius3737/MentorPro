import { useState, useEffect } from 'react';
import { MessageCircle, X, Send, Bot, User } from 'lucide-react';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface ChatPersonality {
  id: string;
  name: string;
  emoji: string;
  description: string;
  greeting: string;
}

const personalities: ChatPersonality[] = [
  {
    id: 'tutor',
    name: 'Dr. Lyra',
    emoji: '🧠',
    description: 'Adaptive Learning Specialist',
    greeting: "Hi! I'm Dr. Lyra, your AI learning specialist. I'm here to help you understand complex topics step by step."
  },
  {
    id: 'scientist',
    name: 'Dr. Nova',
    emoji: '🔬',
    description: 'Research Scientist',
    greeting: "Hello! I'm Dr. Nova, a research scientist. Let's explore and discover how things work together!"
  },
  {
    id: 'creative',
    name: 'Maya',
    emoji: '🎨',
    description: 'Creative Learning Facilitator',
    greeting: "Hey there! I'm Maya, your creative learning guide. Let's make learning fun and imaginative!"
  },
  {
    id: 'tech',
    name: 'Zara',
    emoji: '💻',
    description: 'Tech Learning Guide',
    greeting: "Hi! I'm Zara, your tech mentor. Ready to dive into the digital world and learn some amazing skills?"
  },
  {
    id: 'storyteller',
    name: 'Luna',
    emoji: '📚',
    description: 'Master Storyteller',
    greeting: "Greetings! I'm Luna, your storyteller. Every lesson has a story waiting to be told. What shall we explore?"
  },
  {
    id: 'practical',
    name: 'Marcus',
    emoji: '🔧',
    description: 'Practical Skills Mentor',
    greeting: "Hello! I'm Marcus, focused on practical applications. Let's learn by doing and see how knowledge works in real life!"
  }
];

export function GlobalChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [showPersonalities, setShowPersonalities] = useState(false);
  const [currentPersonality, setCurrentPersonality] = useState<ChatPersonality>(personalities[0]);
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Initialize with greeting message when personality changes
  const initializeChat = (personality: ChatPersonality) => {
    setMessages([{
      id: '1',
      role: 'assistant',
      content: personality.greeting,
      timestamp: new Date()
    }]);
  };

  // Initialize chat when component mounts
  useEffect(() => {
    initializeChat(currentPersonality);
  }, []);

  const switchPersonality = (personality: ChatPersonality) => {
    setCurrentPersonality(personality);
    initializeChat(personality);
    setShowPersonalities(false);
  };

  const sendMessage = async () => {
    if (!message.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: message.trim(),
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setMessage('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat/message', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: userMessage.content,
          context: {
            courseId: null,
            lessonId: null,
            chatHistory: messages.slice(-5),
            personalityType: currentPersonality.id
          }
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to send message');
      }

      const data = await response.json();
      
      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.response,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Chat error:', error);
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <>
      {/* Chat Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 z-[9999] w-16 h-16 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 rounded-full shadow-xl flex items-center justify-center transition-all duration-300 hover:scale-110"
        aria-label="Toggle AI Chat Assistant"
      >
        {isOpen ? (
          <X className="w-8 h-8 text-white" />
        ) : (
          <MessageCircle className="w-8 h-8 text-white" />
        )}
        {/* Online indicator */}
        <div className="absolute -top-1 -right-1 w-5 h-5 bg-green-400 rounded-full border-2 border-white animate-bounce"></div>
        
        {/* Notification badge */}
        {!isOpen && (
          <div className="absolute -top-2 -left-2 w-6 h-6 bg-red-500 rounded-full border-2 border-white flex items-center justify-center">
            <span className="text-xs text-white font-bold">AI</span>
          </div>
        )}
      </button>

      {/* Chat Interface */}
      {isOpen && (
        <div className="fixed bottom-24 right-6 z-[9998] w-96 max-w-[calc(100vw-3rem)] h-[500px] max-h-[calc(100vh-8rem)] bg-white rounded-xl shadow-2xl border border-gray-200 flex flex-col overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
            <div className="flex items-center justify-between p-4">
              <button
                onClick={() => setShowPersonalities(!showPersonalities)}
                className="flex items-center space-x-3 hover:bg-white hover:bg-opacity-10 rounded-lg p-2 -m-2 transition-colors"
              >
                <div className="w-10 h-10 bg-white bg-opacity-20 rounded-full flex items-center justify-center text-lg">
                  {currentPersonality.emoji}
                </div>
                <div className="text-left">
                  <h3 className="font-semibold">{currentPersonality.name}</h3>
                  <p className="text-xs text-blue-100">{currentPersonality.description}</p>
                </div>
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="text-white hover:text-gray-200 transition-colors p-1 rounded"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Personality Selection */}
            {showPersonalities && (
              <div className="border-t border-white border-opacity-20 p-2 max-h-64 overflow-y-auto">
                <h4 className="text-sm font-medium mb-2 px-2">Choose Your AI Assistant:</h4>
                <div className="space-y-1">
                  {personalities.map((personality) => (
                    <button
                      key={personality.id}
                      onClick={() => switchPersonality(personality)}
                      className={`w-full flex items-center space-x-3 p-2 rounded-lg transition-colors ${
                        currentPersonality.id === personality.id
                          ? 'bg-white bg-opacity-20'
                          : 'hover:bg-white hover:bg-opacity-10'
                      }`}
                    >
                      <div className="w-8 h-8 bg-white bg-opacity-20 rounded-full flex items-center justify-center text-sm">
                        {personality.emoji}
                      </div>
                      <div className="text-left flex-1">
                        <p className="font-medium text-sm">{personality.name}</p>
                        <p className="text-xs text-blue-100">{personality.description}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gradient-to-b from-gray-50 to-white">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-2 ${
                    msg.role === 'user'
                      ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white'
                      : 'bg-white border border-gray-200 text-gray-800 shadow-sm'
                  }`}
                >
                  <div className="flex items-start space-x-2">
                    {msg.role === 'assistant' && (
                      <Bot className="w-4 h-4 mt-1 text-blue-500 flex-shrink-0" />
                    )}
                    {msg.role === 'user' && (
                      <User className="w-4 h-4 mt-1 text-white flex-shrink-0" />
                    )}
                    <div className="flex-1">
                      <p className="text-sm leading-relaxed">{msg.content}</p>
                      <p className={`text-xs mt-1 ${
                        msg.role === 'user' ? 'text-blue-200' : 'text-gray-500'
                      }`}>
                        {msg.timestamp.toLocaleTimeString([], { 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
            
            {/* Loading indicator */}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-white border border-gray-200 rounded-2xl px-4 py-2 shadow-sm">
                  <div className="flex items-center space-x-2">
                    <Bot className="w-4 h-4 text-blue-500" />
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                      <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Input */}
          <div className="p-4 border-t border-gray-200 bg-white">
            <div className="flex space-x-2">
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask me anything..."
                className="flex-1 resize-none border border-gray-300 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent max-h-20"
                rows={1}
                disabled={isLoading}
              />
              <button
                onClick={sendMessage}
                disabled={!message.trim() || isLoading}
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:from-gray-300 disabled:to-gray-400 text-white rounded-xl px-4 py-2 transition-all duration-200 flex-shrink-0 disabled:cursor-not-allowed"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
            <div className="flex items-center justify-between text-xs text-gray-500 mt-2">
              <span>Powered by OpenAI GPT-4o</span>
              <div className="flex space-x-2">
                <button
                  onClick={() => setMessages([{
                    id: Date.now().toString(),
                    role: 'assistant',
                    content: currentPersonality.greeting,
                    timestamp: new Date()
                  }])}
                  className="text-blue-600 hover:text-blue-700 font-medium"
                >
                  Clear Chat
                </button>
                <span>•</span>
                <button
                  onClick={() => setShowPersonalities(true)}
                  className="text-blue-600 hover:text-blue-700 font-medium"
                >
                  Switch AI
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}