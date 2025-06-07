import React, { useState, useEffect } from 'react';
import { useParams, useLocation } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { 
  ArrowLeft, 
  Play, 
  Pause, 
  RotateCcw, 
  CheckCircle, 
  Circle,
  MessageCircle,
  X,
  Send,
  BookOpen,
  Brain,
  Trophy,
  Clock,
  ChevronLeft,
  ChevronRight,
  Sparkles
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
// Import removed - using custom flashcard component

interface ContentBlock {
  id: string;
  type: string;
  content: any;
  order?: number;
  sectionId?: string;
}

interface LessonSection {
  id: string;
  title: string;
  blocks: ContentBlock[];
}

interface Lesson {
  id: number;
  title: string;
  content: {
    sections?: LessonSection[];
    blocks?: ContentBlock[];
  };
  courseId: number;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export default function ModernLessonView() {
  const { lessonId } = useParams();
  const [, setLocation] = useLocation();
  
  // Lesson state
  const [currentSectionIndex, setCurrentSectionIndex] = useState(0);
  const [currentBlockIndex, setCurrentBlockIndex] = useState(0);
  const [completedBlocks, setCompletedBlocks] = useState<Set<string>>(new Set());
  const [isPlaying, setIsPlaying] = useState(false);
  
  // Chat state
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      role: 'assistant',
      content: 'Cześć! Jestem twoim asystentem nauki. Mogę pomóc ci zrozumieć materiał, odpowiedzieć na pytania i sprawdzić twoją wiedzę. O czym chciałbyś porozmawiać?',
      timestamp: new Date()
    }
  ]);
  const [newMessage, setNewMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  // Fetch lesson data
  const { data: lesson, isLoading } = useQuery({
    queryKey: ['lesson', lessonId],
    queryFn: async () => {
      const response = await fetch(`/api/lessons/${lessonId}`);
      if (!response.ok) throw new Error('Failed to fetch lesson');
      return response.json();
    },
    enabled: !!lessonId,
  });

  // Fetch course data for context
  const { data: course } = useQuery({
    queryKey: ['course', lesson?.courseId],
    queryFn: async () => {
      const response = await fetch(`/api/courses/${lesson.courseId}`);
      if (!response.ok) throw new Error('Failed to fetch course');
      return response.json();
    },
    enabled: !!lesson?.courseId,
  });

  // Process lesson content into a unified structure
  const processedContent = React.useMemo(() => {
    if (!lesson?.content) return { sections: [], allBlocks: [] };

    const allBlocks: ContentBlock[] = [];
    const sections: LessonSection[] = [];

    // Handle sectioned content (new format)
    if (lesson.content.sections && lesson.content.sections.length > 0) {
      lesson.content.sections.forEach((section: LessonSection) => {
        sections.push(section);
        section.blocks.forEach((block: ContentBlock) => {
          allBlocks.push({ ...block, sectionId: section.id });
        });
      });
    }

    // Handle flat blocks (legacy format and AI-generated content)
    if (lesson.content.blocks && lesson.content.blocks.length > 0) {
      lesson.content.blocks.forEach((block: ContentBlock) => {
        allBlocks.push(block);
      });

      // Group blocks into logical sections for better navigation
      const groupedSections: LessonSection[] = [];
      let currentSection: LessonSection = {
        id: 'section-0',
        title: 'Introduction',
        blocks: []
      };

      lesson.content.blocks.forEach((block: ContentBlock, index: number) => {
        // Start new section for different content types
        if ((block.type === 'flashcard-pack' || block.type === 'interactive-quiz') && currentSection.blocks.length > 0) {
          groupedSections.push(currentSection);
          currentSection = {
            id: `section-${groupedSections.length}`,
            title: block.type === 'flashcard-pack' ? 'Study Materials' : 'Knowledge Check',
            blocks: []
          };
        }
        
        currentSection.blocks.push(block);
      });

      // Add the last section
      if (currentSection.blocks.length > 0) {
        groupedSections.push(currentSection);
      }

      if (sections.length === 0) {
        sections.push(...groupedSections);
      }
    }

    return { sections, allBlocks };
  }, [lesson]);

  const currentSection = processedContent.sections[currentSectionIndex];
  const currentBlock = currentSection?.blocks[currentBlockIndex];
  const totalBlocks = processedContent.allBlocks.length;
  const completedCount = Array.from(completedBlocks).length;
  const progress = totalBlocks > 0 ? (completedCount / totalBlocks) * 100 : 0;

  // Navigation functions
  const goToNextBlock = () => {
    if (currentBlockIndex < currentSection.blocks.length - 1) {
      setCurrentBlockIndex(prev => prev + 1);
    } else if (currentSectionIndex < processedContent.sections.length - 1) {
      setCurrentSectionIndex(prev => prev + 1);
      setCurrentBlockIndex(0);
    }
  };

  const goToPrevBlock = () => {
    if (currentBlockIndex > 0) {
      setCurrentBlockIndex(prev => prev - 1);
    } else if (currentSectionIndex > 0) {
      setCurrentSectionIndex(prev => prev - 1);
      const prevSection = processedContent.sections[currentSectionIndex - 1];
      setCurrentBlockIndex(prevSection.blocks.length - 1);
    }
  };

  const markBlockComplete = (blockId: string) => {
    setCompletedBlocks(prev => new Set([...Array.from(prev), blockId]));
  };

  // Chat functions
  const sendMessage = async () => {
    if (!newMessage.trim()) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: newMessage,
      timestamp: new Date()
    };

    setChatMessages(prev => [...prev, userMessage]);
    setNewMessage('');
    setIsTyping(true);

    try {
      const response = await fetch('/api/chat/message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: newMessage,
          context: {
            courseId: lesson?.courseId,
            lessonId: lesson?.id,
            currentContent: currentBlock?.content,
            lessonTitle: lesson?.title,
            courseTitle: course?.title
          }
        })
      });

      if (response.ok) {
        const data = await response.json();
        const assistantMessage: ChatMessage = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: data.response,
          timestamp: new Date()
        };
        setChatMessages(prev => [...prev, assistantMessage]);
      }
    } catch (error) {
      console.error('Chat error:', error);
    } finally {
      setIsTyping(false);
    }
  };

  // Render content block based on type
  const renderContentBlock = (block: ContentBlock) => {
    switch (block.type) {
      case 'text':
        return (
          <div className="prose prose-lg max-w-none">
            <div dangerouslySetInnerHTML={{ __html: block.content.text || block.content }} />
          </div>
        );

      case 'flashcard-pack':
        return (
          <FlashcardPackComponent 
            pack={block.content}
            onComplete={() => markBlockComplete(block.id)}
          />
        );

      case 'interactive-quiz':
        return (
          <InteractiveQuizComponent 
            quiz={block.content}
            onComplete={() => markBlockComplete(block.id)}
          />
        );

      case 'multiple-choice':
        return (
          <MultipleChoiceComponent 
            question={block.content}
            onComplete={() => markBlockComplete(block.id)}
          />
        );

      case 'quiz':
        return (
          <QuizComponent 
            quiz={block.content}
            onComplete={() => markBlockComplete(block.id)}
          />
        );

      case 'flashcards':
        return (
          <FlashcardsComponent 
            cards={block.content.cards}
            onComplete={() => markBlockComplete(block.id)}
          />
        );

      default:
        return (
          <div className="p-4 bg-gray-100 rounded-lg">
            <p className="text-gray-600">Unsupported content type: {block.type}</p>
            <pre className="mt-2 text-xs">{JSON.stringify(block.content, null, 2)}</pre>
          </div>
        );
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-lg font-medium text-gray-700">Loading lesson...</p>
        </div>
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <BookOpen className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-700">Lesson not found</h2>
          <Button onClick={() => setLocation('/')} className="mt-4">
            Return Home
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => setLocation(`/courses/${lesson.courseId}`)}
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Course
              </Button>
              <Separator orientation="vertical" className="h-6" />
              <div>
                <h1 className="text-lg font-semibold text-gray-900">{lesson.title}</h1>
                <p className="text-sm text-gray-500">{course?.title}</p>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <div className="text-sm text-gray-600">
                {completedCount} / {totalBlocks} completed
              </div>
              <div className="w-32">
                <Progress value={progress} className="h-2" />
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsChatOpen(true)}
                className="relative"
              >
                <MessageCircle className="h-4 w-4 mr-2" />
                AI Assistant
                <Sparkles className="h-3 w-3 ml-1 text-yellow-500" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Lesson Navigation Sidebar */}
          <div className="lg:col-span-1">
            <Card className="sticky top-24">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center">
                  <BookOpen className="h-5 w-5 mr-2" />
                  Lesson Progress
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  {processedContent.sections.map((section, sectionIdx) => (
                    <div key={section.id} className="space-y-1">
                      <h4 className="font-medium text-sm text-gray-800">{section.title}</h4>
                      {section.blocks.map((block, blockIdx) => (
                        <button
                          key={block.id}
                          className={`w-full text-left p-2 rounded text-xs transition-colors ${
                            sectionIdx === currentSectionIndex && blockIdx === currentBlockIndex
                              ? 'bg-blue-100 text-blue-700 border border-blue-200'
                              : completedBlocks.has(block.id)
                              ? 'bg-green-50 text-green-700'
                              : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                          }`}
                          onClick={() => {
                            setCurrentSectionIndex(sectionIdx);
                            setCurrentBlockIndex(blockIdx);
                          }}
                        >
                          <div className="flex items-center justify-between">
                            <span className="truncate">
                              {block.type.charAt(0).toUpperCase() + block.type.slice(1).replace('-', ' ')}
                            </span>
                            {completedBlocks.has(block.id) && (
                              <CheckCircle className="h-3 w-3 text-green-600" />
                            )}
                          </div>
                        </button>
                      ))}
                    </div>
                  ))}
                </div>

                <Separator />

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span>Progress</span>
                    <span>{Math.round(progress)}%</span>
                  </div>
                  <Progress value={progress} className="h-2" />
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs text-gray-600">
                  <div className="flex items-center">
                    <Clock className="h-3 w-3 mr-1" />
                    ~{Math.ceil(totalBlocks * 2)} min
                  </div>
                  <div className="flex items-center">
                    <Trophy className="h-3 w-3 mr-1" />
                    +{totalBlocks * 5} XP
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content Area */}
          <div className="lg:col-span-3">
            <Card className="min-h-[600px]">
              <CardHeader className="border-b">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-xl">{currentSection?.title}</CardTitle>
                    <p className="text-sm text-gray-500 mt-1">
                      Section {currentSectionIndex + 1} of {processedContent.sections.length} • 
                      Block {currentBlockIndex + 1} of {currentSection?.blocks.length}
                    </p>
                  </div>
                  <Badge variant="outline">
                    {currentBlock?.type.replace('-', ' ')}
                  </Badge>
                </div>
              </CardHeader>

              <CardContent className="p-8">
                {currentBlock && (
                  <div className="space-y-6">
                    {renderContentBlock(currentBlock)}
                  </div>
                )}

                {/* Navigation Controls */}
                <div className="flex items-center justify-between mt-8 pt-6 border-t">
                  <Button
                    variant="outline"
                    onClick={goToPrevBlock}
                    disabled={currentSectionIndex === 0 && currentBlockIndex === 0}
                  >
                    <ChevronLeft className="h-4 w-4 mr-2" />
                    Previous
                  </Button>

                  <div className="flex items-center space-x-2">
                    {!completedBlocks.has(currentBlock?.id || '') && (
                      <Button
                        variant="outline"
                        onClick={() => markBlockComplete(currentBlock?.id || '')}
                      >
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Mark Complete
                      </Button>
                    )}
                  </div>

                  <Button
                    onClick={goToNextBlock}
                    disabled={
                      currentSectionIndex === processedContent.sections.length - 1 &&
                      currentBlockIndex === currentSection?.blocks.length - 1
                    }
                  >
                    Next
                    <ChevronRight className="h-4 w-4 ml-2" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* AI Chat Sidebar */}
      {isChatOpen && (
        <div className="fixed inset-y-0 right-0 w-96 bg-white shadow-2xl z-50 flex flex-col">
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-4 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Brain className="h-5 w-5" />
              <h3 className="font-semibold">AI Learning Assistant</h3>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsChatOpen(false)}
              className="text-white hover:bg-white/20"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          <ScrollArea className="flex-1 p-4">
            <div className="space-y-4">
              {chatMessages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] p-3 rounded-lg ${
                      message.role === 'user'
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 text-gray-800'
                    }`}
                  >
                    <p className="text-sm">{message.content}</p>
                    <p className="text-xs opacity-70 mt-1">
                      {message.timestamp.toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-gray-100 p-3 rounded-lg">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>

          <div className="p-4 border-t">
            <div className="flex space-x-2">
              <Input
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Ask about the lesson..."
                onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                className="flex-1"
              />
              <Button onClick={sendMessage} size="sm">
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Quiz Components
function FlashcardPackComponent({ pack, onComplete }: { pack: any; onComplete: () => void }) {
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [completedCards, setCompletedCards] = useState<Set<number>>(new Set());

  const cards = pack.cards || [];
  const currentCard = cards[currentCardIndex];

  const nextCard = () => {
    setCompletedCards(prev => new Set([...Array.from(prev), currentCardIndex]));
    if (currentCardIndex < cards.length - 1) {
      setCurrentCardIndex(prev => prev + 1);
      setShowAnswer(false);
    } else {
      onComplete();
    }
  };

  const prevCard = () => {
    if (currentCardIndex > 0) {
      setCurrentCardIndex(prev => prev - 1);
      setShowAnswer(false);
    }
  };

  if (!cards || cards.length === 0) {
    return (
      <div className="text-center p-8">
        <p className="text-gray-500">Brak dostępnych fiszek</p>
      </div>
    );
  }

  if (!currentCard) {
    return (
      <div className="text-center p-8">
        <p className="text-gray-500">Fiszka nie została znaleziona</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-semibold">{pack.title}</h3>
        <Badge variant="outline">
          {currentCardIndex + 1} / {cards.length}
        </Badge>
      </div>
      
      <Card 
        className="min-h-[300px] cursor-pointer transition-all hover:shadow-lg bg-gradient-to-br from-white to-blue-50" 
        onClick={() => setShowAnswer(!showAnswer)}
      >
        <CardContent className="flex items-center justify-center h-full p-8">
          <div className="text-center space-y-6">
            <div className="flex items-center justify-center space-x-2">
              <div className={`w-3 h-3 rounded-full ${showAnswer ? 'bg-green-500' : 'bg-blue-500'}`}></div>
              <div className="text-sm font-medium text-gray-600 uppercase tracking-wide">
                {showAnswer ? 'Odpowiedź' : 'Pytanie'}
              </div>
            </div>
            <div className="text-xl font-medium leading-relaxed text-gray-800">
              {showAnswer ? currentCard.back : currentCard.front}
            </div>
            {!showAnswer && (
              <div className="text-sm text-gray-500 flex items-center justify-center space-x-2">
                <span>Kliknij aby zobaczyć odpowiedź</span>
                <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="text-blue-600 text-xs">👁</span>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-between items-center">
        <Button variant="outline" onClick={prevCard} disabled={currentCardIndex === 0}>
          <ChevronLeft className="h-4 w-4 mr-2" />
          Poprzednia
        </Button>
        
        <div className="text-center">
          <div className="text-sm text-gray-500 mb-1">
            Postęp: {Array.from(completedCards).length} / {cards.length} ukończone
          </div>
          <div className="w-32 bg-gray-200 rounded-full h-2">
            <div 
              className="bg-blue-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${(Array.from(completedCards).length / cards.length) * 100}%` }}
            ></div>
          </div>
        </div>

        <div className="space-x-2">
          <Button variant="outline" onClick={() => setShowAnswer(!showAnswer)}>
            {showAnswer ? 'Pokaż pytanie' : 'Pokaż odpowiedź'}
          </Button>
          <Button onClick={nextCard} className="bg-blue-600 hover:bg-blue-700">
            {currentCardIndex < cards.length - 1 ? 'Następna fiszka' : 'Zakończ'}
            <ChevronRight className="h-4 w-4 ml-2" />
          </Button>
        </div>
      </div>
    </div>
  );
}

function InteractiveQuizComponent({ quiz, onComplete }: { quiz: any; onComplete: () => void }) {
  const [selectedAnswers, setSelectedAnswers] = useState<string[]>([]);
  const [showResults, setShowResults] = useState(false);

  const handleSubmit = () => {
    setShowResults(true);
    onComplete();
  };

  // Handle both quiz formats
  const questions = quiz.questions || [];
  const title = quiz.title || 'Interactive Quiz';

  if (questions.length === 0) {
    return (
      <div className="text-center p-8">
        <p className="text-gray-500">No quiz questions available</p>
        <p className="text-xs text-gray-400 mt-2">Quiz: {JSON.stringify(quiz)}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h3 className="text-2xl font-bold">{title}</h3>
        <p className="text-gray-600 mt-2">{questions.length} pytań</p>
      </div>

      {questions.map((question: any, idx: number) => (
        <Card key={idx} className="p-6">
          <h4 className="font-semibold text-lg mb-4">Pytanie {idx + 1}</h4>
          <p className="text-gray-800 mb-4">{question.question}</p>
          
          <div className="space-y-3">
            {question.options?.map((option: string, optIdx: number) => (
              <button
                key={optIdx}
                className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
                  selectedAnswers[idx] === option
                    ? 'bg-blue-50 border-blue-300 shadow-sm'
                    : 'bg-white border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                }`}
                onClick={() => {
                  const newAnswers = [...selectedAnswers];
                  newAnswers[idx] = option;
                  setSelectedAnswers(newAnswers);
                }}
                disabled={showResults}
              >
                <div className="flex items-center">
                  <div className={`w-4 h-4 rounded-full border-2 mr-3 ${
                    selectedAnswers[idx] === option
                      ? 'bg-blue-500 border-blue-500'
                      : 'border-gray-300'
                  }`}>
                    {selectedAnswers[idx] === option && (
                      <div className="w-2 h-2 bg-white rounded-full mx-auto mt-0.5"></div>
                    )}
                  </div>
                  <span>{option}</span>
                </div>
              </button>
            ))}
          </div>

          {showResults && question.explanation && (
            <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
              <h5 className="font-medium text-green-800 mb-2">Wyjaśnienie:</h5>
              <p className="text-sm text-green-700">{question.explanation}</p>
            </div>
          )}
        </Card>
      ))}

      {!showResults && (
        <div className="text-center">
          <Button 
            onClick={handleSubmit} 
            size="lg"
            disabled={selectedAnswers.length < questions.length}
            className="px-8"
          >
            Sprawdź odpowiedzi
          </Button>
        </div>
      )}

      {showResults && (
        <div className="text-center p-6 bg-gradient-to-r from-green-50 to-blue-50 rounded-lg">
          <h4 className="text-xl font-bold text-green-800 mb-2">Quiz ukończony!</h4>
          <p className="text-green-700">Świetna robota! Przejdź do następnej sekcji.</p>
        </div>
      )}
    </div>
  );
}

function MultipleChoiceComponent({ question, onComplete }: { question: any; onComplete: () => void }) {
  const [selectedAnswer, setSelectedAnswer] = useState<string>('');
  const [showResult, setShowResult] = useState(false);

  const handleSubmit = () => {
    setShowResult(true);
    onComplete();
  };

  const options = question.options || [];
  const correctAnswer = question.correct_answer?.[0] || question.correctAnswer;

  return (
    <Card className="p-6">
      <div className="mb-6">
        <h3 className="text-xl font-semibold mb-2">{question.question}</h3>
        <Badge variant="outline" className="mb-4">Pytanie jednokrotnego wyboru</Badge>
      </div>
      
      <div className="space-y-3 mb-6">
        {options.map((option: string, idx: number) => {
          const isSelected = selectedAnswer === option;
          const isCorrect = showResult && option === correctAnswer;
          const isWrong = showResult && isSelected && option !== correctAnswer;
          
          return (
            <button
              key={idx}
              className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
                isCorrect
                  ? 'bg-green-50 border-green-300 text-green-800'
                  : isWrong
                  ? 'bg-red-50 border-red-300 text-red-800'
                  : isSelected
                  ? 'bg-blue-50 border-blue-300'
                  : 'bg-white border-gray-200 hover:border-gray-300 hover:bg-gray-50'
              }`}
              onClick={() => !showResult && setSelectedAnswer(option)}
              disabled={showResult}
            >
              <div className="flex items-center">
                <div className={`w-4 h-4 rounded-full border-2 mr-3 ${
                  isCorrect
                    ? 'bg-green-500 border-green-500'
                    : isWrong
                    ? 'bg-red-500 border-red-500'
                    : isSelected
                    ? 'bg-blue-500 border-blue-500'
                    : 'border-gray-300'
                }`}>
                  {(isSelected || isCorrect) && (
                    <div className="w-2 h-2 bg-white rounded-full mx-auto mt-0.5"></div>
                  )}
                </div>
                <span>{option}</span>
              </div>
            </button>
          );
        })}
      </div>

      {!showResult && (
        <div className="text-center">
          <Button onClick={handleSubmit} disabled={!selectedAnswer} size="lg">
            Sprawdź odpowiedź
          </Button>
        </div>
      )}

      {showResult && (
        <div className="space-y-4">
          {question.explanation && (
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <h5 className="font-medium text-blue-800 mb-2">Wyjaśnienie:</h5>
              <p className="text-sm text-blue-700">{question.explanation}</p>
            </div>
          )}
          <div className="text-center p-4 bg-gradient-to-r from-green-50 to-blue-50 rounded-lg">
            <p className="text-green-700 font-medium">
              {selectedAnswer === correctAnswer ? 'Poprawna odpowiedź!' : 'Spróbuj ponownie następnym razem!'}
            </p>
          </div>
        </div>
      )}
    </Card>
  );
}

function QuizComponent({ quiz, onComplete }: { quiz: any; onComplete: () => void }) {
  return <MultipleChoiceComponent question={quiz} onComplete={onComplete} />;
}

function FlashcardsComponent({ cards, onComplete }: { cards: any[]; onComplete: () => void }) {
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);

  const nextCard = () => {
    if (currentCardIndex < cards.length - 1) {
      setCurrentCardIndex(prev => prev + 1);
      setShowAnswer(false);
    } else {
      onComplete();
    }
  };

  const card = cards[currentCardIndex];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-semibold">Flashcards</h3>
        <Badge variant="outline">
          {currentCardIndex + 1} / {cards.length}
        </Badge>
      </div>
      
      <Card className="min-h-[200px] cursor-pointer" onClick={() => setShowAnswer(!showAnswer)}>
        <CardContent className="flex items-center justify-center h-full p-8">
          <div className="text-center">
            {!showAnswer ? (
              <div>
                <h4 className="text-lg font-medium mb-2">Question</h4>
                <p className="text-gray-700">{card.front}</p>
              </div>
            ) : (
              <div>
                <h4 className="text-lg font-medium mb-2">Answer</h4>
                <p className="text-gray-700">{card.back}</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-between">
        <Button variant="outline" onClick={() => setShowAnswer(!showAnswer)}>
          {showAnswer ? 'Show Question' : 'Show Answer'}
        </Button>
        <Button onClick={nextCard}>
          {currentCardIndex < cards.length - 1 ? 'Next Card' : 'Complete'}
        </Button>
      </div>
    </div>
  );
}