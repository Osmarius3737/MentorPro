import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { MessageCircle, Send, X, RotateCcw, Volume2, Lightbulb, HelpCircle } from 'lucide-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface ChatPersonality {
  name: string;
  emoji: string;
  description: string;
}

interface ChatContext {
  courseId?: number;
  lessonId?: number;
  currentContent?: string;
  userProgress?: any;
  recentErrors?: string[];
}

interface ChatCompanionProps {
  context: ChatContext;
  isOpen: boolean;
  onToggle: () => void;
  className?: string;
}

export function ChatCompanion({ context, isOpen, onToggle, className = '' }: ChatCompanionProps) {
  const [message, setMessage] = useState('');
  const [selectedPersonality, setSelectedPersonality] = useState<string>('');
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();

  // Fetch available personalities
  const { data: personalities } = useQuery({
    queryKey: ['/api/chat/personalities'],
    enabled: isOpen
  });

  // Fetch chat history
  const { data: history } = useQuery({
    queryKey: ['/api/chat/history', context.courseId, context.lessonId],
    enabled: isOpen
  });

  // Send message mutation
  const sendMessageMutation = useMutation({
    mutationFn: async (messageData: { message: string; context: ChatContext; personalityId?: string; mode?: string }) => {
      const response = await fetch('/api/chat/message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(messageData)
      });
      if (!response.ok) throw new Error('Failed to send message');
      return response.json();
    },
    onSuccess: (response) => {
      // Add both user message and AI response to chat history
      const userMessage: ChatMessage = {
        id: `${Date.now()}_user`,
        role: 'user',
        content: message,
        timestamp: new Date()
      };
      
      const assistantMessage: ChatMessage = {
        id: `${Date.now()}_assistant`,
        role: 'assistant',
        content: response.response,
        timestamp: new Date()
      };

      setChatHistory(prev => [...prev, userMessage, assistantMessage]);
      setMessage('');
      
      // Invalidate chat history to sync with server
      queryClient.invalidateQueries({
        queryKey: ['/api/chat/history', context.courseId, context.lessonId]
      });
    }
  });

  // Update chat history when data loads
  useEffect(() => {
    if (history && Array.isArray(history)) {
      setChatHistory(history);
    }
  }, [history]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory]);

  const handleSendMessage = () => {
    if (!message.trim()) return;
    
    sendMessageMutation.mutate({
      message: message.trim(),
      context,
      personalityId: selectedPersonality
    });
  };

  const handleModeMessage = (mode: string, content?: string) => {
    const modeMessages = {
      rephrase: 'Please rephrase that in simpler terms',
      simplify: 'Can you explain this more simply?',
      expand: 'Tell me more about this topic',
      example: 'Give me a real-world example',
      quiz: 'Create a quiz about this topic'
    };

    const messageText = content || modeMessages[mode as keyof typeof modeMessages];
    
    sendMessageMutation.mutate({
      message: messageText,
      context,
      personalityId: selectedPersonality,
      mode
    });
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  if (!isOpen) {
    return (
      <div className={`fixed bottom-6 right-6 z-50 ${className}`}>
        <Button
          onClick={onToggle}
          className="w-14 h-14 rounded-full shadow-lg bg-blue-600 hover:bg-blue-700"
          size="icon"
        >
          <MessageCircle className="w-6 h-6 text-white" />
        </Button>
      </div>
    );
  }

  return (
    <Card className={`fixed bottom-6 right-6 w-96 h-[600px] shadow-xl z-50 flex flex-col ${className}`}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            <MessageCircle className="w-5 h-5" />
            Ask Mentor
          </CardTitle>
          <Button variant="ghost" size="icon" onClick={onToggle}>
            <X className="w-4 h-4" />
          </Button>
        </div>
        
        {/* Personality Selector */}
        {personalities && Object.keys(personalities).length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {Object.entries(personalities as Record<string, ChatPersonality>).map(([id, personality]) => (
              <Badge
                key={id}
                variant={selectedPersonality === id ? "default" : "outline"}
                className="cursor-pointer text-xs"
                onClick={() => setSelectedPersonality(selectedPersonality === id ? '' : id)}
              >
                {personality.emoji} {personality.name}
              </Badge>
            ))}
          </div>
        )}
      </CardHeader>

      <Separator />

      <CardContent className="flex-1 flex flex-col p-0">
        {/* Chat Messages */}
        <ScrollArea className="flex-1 p-4">
          {chatHistory.length === 0 ? (
            <div className="text-center text-gray-500 mt-8">
              <HelpCircle className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">Ask me anything about this lesson!</p>
              <div className="mt-4 space-y-2">
                <Button variant="outline" size="sm" onClick={() => handleModeMessage('example')}>
                  <Lightbulb className="w-3 h-3 mr-1" />
                  Give me an example
                </Button>
                <Button variant="outline" size="sm" onClick={() => handleModeMessage('quiz')}>
                  <HelpCircle className="w-3 h-3 mr-1" />
                  Create a quiz
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {chatHistory.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] p-3 rounded-lg ${
                      msg.role === 'user'
                        ? 'bg-blue-500 text-white'
                        : 'bg-gray-100 text-gray-900'
                    }`}
                  >
                    {msg.role === 'assistant' && selectedPersonality && personalities && (personalities as any)[selectedPersonality] && (
                      <div className="text-xs opacity-75 mb-1">
                        {(personalities as any)[selectedPersonality].emoji} {(personalities as any)[selectedPersonality].name}
                      </div>
                    )}
                    <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                    {msg.role === 'assistant' && (
                      <div className="flex gap-1 mt-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 text-xs"
                          onClick={() => handleModeMessage('rephrase', msg.content)}
                        >
                          <RotateCcw className="w-3 h-3 mr-1" />
                          Rephrase
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 text-xs"
                          onClick={() => handleModeMessage('example')}
                        >
                          <Lightbulb className="w-3 h-3 mr-1" />
                          Example
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
          )}
        </ScrollArea>

        {/* Input Area */}
        <div className="p-4 border-t">
          <div className="flex gap-2">
            <Input
              placeholder="Ask about this lesson..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              disabled={sendMessageMutation.isPending}
              className="flex-1"
            />
            <Button
              onClick={handleSendMessage}
              disabled={!message.trim() || sendMessageMutation.isPending}
              size="icon"
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
          
          {/* Quick Action Buttons */}
          <div className="flex gap-1 mt-2">
            <Button
              variant="ghost"
              size="sm"
              className="text-xs"
              onClick={() => handleModeMessage('simplify')}
            >
              Simplify
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="text-xs"
              onClick={() => handleModeMessage('example')}
            >
              Example
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="text-xs"
              onClick={() => handleModeMessage('quiz')}
            >
              Quiz
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}