import React, { useState, useRef, useEffect } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '../ui/card';
import { Textarea } from '../ui/textarea';
import { ScrollArea } from '../ui/scroll-area';
import { Avatar } from '../ui/avatar';
import { Separator } from '../ui/separator';
import { useToast } from '@/hooks/use-toast';
import { Spinner } from '../ui/spinner';
import { apiRequest } from '@/lib/queryClient';
import { useAuth } from '@/hooks/useAuth';

// Message type definition
interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
}

// Study companion props
interface StudyCompanionProps {
  courseContext?: string;
  lessonContext?: string;
  className?: string;
}

export function StudyCompanion({ courseContext, lessonContext, className = '' }: StudyCompanionProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: 'Hello! I\'m your AI study companion. How can I help you with your learning today?',
      timestamp: new Date(),
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messageEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const { isAuthenticated } = useAuth();
  
  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messageEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Handle sending a message
  const handleSendMessage = async () => {
    if (!inputValue.trim() || isLoading) return;
    
    // Check authentication
    if (!isAuthenticated) {
      toast({
        title: "Authentication required",
        description: "Please log in to use the study companion",
        variant: "destructive"
      });
      return;
    }

    // Add user message to state
    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: inputValue,
      timestamp: new Date(),
    };
    
    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      // Prepare chat history for the API
      const chatHistory = messages
        .filter(msg => msg.role !== 'system')
        .map(msg => ({
          role: msg.role,
          content: msg.content
        }));

      // Make API request
      const response = await apiRequest<{response: string}>('/api/ai/study-companion', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          message: inputValue,
          chatHistory,
          courseContext,
          lessonContext
        })
      });

      // Add assistant response to state
      const assistantMessage: Message = {
        id: Date.now().toString(),
        role: 'assistant',
        content: response.response,
        timestamp: new Date(),
      };
      
      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Error communicating with study companion:', error);
      toast({
        title: "Communication Error",
        description: "Unable to connect to the study companion. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Enter key press
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Format the message timestamp
  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <Card className={`flex flex-col h-[600px] ${className}`}>
      <CardHeader className="pb-3">
        <CardTitle className="text-xl font-semibold flex items-center">
          <span className="bg-gradient-to-r from-indigo-500 to-indigo-700 bg-clip-text text-transparent">
            AI Study Companion
          </span>
        </CardTitle>
        <CardDescription>
          Ask questions about your course material or get help with your learning
        </CardDescription>
        <Separator />
      </CardHeader>
      
      <CardContent className="flex-grow overflow-hidden p-0 pt-2">
        <ScrollArea className="h-full px-4">
          <div className="space-y-4">
            {messages.map((message) => (
              <div 
                key={message.id} 
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div 
                  className={`flex max-w-[80%] ${
                    message.role === 'user' 
                      ? 'flex-row-reverse' 
                      : 'flex-row'
                  }`}
                >
                  <Avatar 
                    className={`h-8 w-8 ${
                      message.role === 'user' 
                        ? 'ml-2 bg-indigo-100' 
                        : 'mr-2 bg-indigo-700'
                    }`}
                  />
                  <div>
                    <div 
                      className={`rounded-lg px-3 py-2 text-sm ${
                        message.role === 'user'
                          ? 'bg-indigo-100 text-gray-800'
                          : 'bg-indigo-700 text-white'
                      }`}
                    >
                      {message.content}
                    </div>
                    <div 
                      className={`text-xs mt-1 text-gray-500 ${
                        message.role === 'user' ? 'text-right' : 'text-left'
                      }`}
                    >
                      {formatTime(message.timestamp)}
                    </div>
                  </div>
                </div>
              </div>
            ))}
            <div ref={messageEndRef} />
          </div>
        </ScrollArea>
      </CardContent>
      
      <CardFooter className="pt-1">
        <div className="flex w-full items-center space-x-2">
          <Textarea
            placeholder="Ask a question..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            className="flex-grow h-10 min-h-10 max-h-40 py-2"
            disabled={isLoading}
          />
          <Button 
            onClick={handleSendMessage} 
            disabled={isLoading || !inputValue.trim()}
            size="icon"
            className="flex-shrink-0 h-10 w-10"
          >
            {isLoading ? <Spinner size="sm" /> : 
              <svg 
                xmlns="http://www.w3.org/2000/svg" 
                viewBox="0 0 24 24" 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="2" 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                className="h-5 w-5"
              >
                <path d="m3 3 3 9-3 9 19-9Z" />
                <path d="M6 12h16" />
              </svg>
            }
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}