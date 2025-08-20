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
  Sparkles,
  Languages,
  Eye,
  FileText
} from 'lucide-react';
import UnifiedLessonReader from '@/components/UnifiedLessonReader';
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
  const [viewMode, setViewMode] = useState<'lesson' | 'reader'>('reader');
  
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

  // Check if this is a language learning lesson and redirect
  useEffect(() => {
    if (lesson && lesson.content?.type === 'lesson' && lesson.content?.lessonText) {
      setLocation(`/lessons/${lesson.id}`);
      return;
    }
  }, [lesson, setLocation]);

  // Process lesson content into a unified structure
  const processedContent = React.useMemo(() => {
    if (!lesson?.content) return { sections: [], allBlocks: [] };
    
    // Prevent error for language learning lessons by returning empty structure
    if (lesson.content?.type === 'lesson' && lesson.content?.lessonText) {
      return { sections: [], allBlocks: [] };
    }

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

  // Extract text content from current section only
  const extractSectionTextContent = (sectionIndex: number): string => {
    if (!lesson?.content?.sections || !lesson.content.sections[sectionIndex]) return '';
    
    const section = lesson.content.sections[sectionIndex];
    let sectionText = '';
    
    section.blocks.forEach((block: ContentBlock) => {
      if (block.type === 'text') {
        const textContent = block.content.text || block.content;
        // Strip HTML tags for pure text
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = textContent;
        sectionText += tempDiv.textContent || tempDiv.innerText || '';
        sectionText += '\n\n';
      }
    });
    
    return sectionText.trim();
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
        const textContent = block.content?.text || 
          (typeof block.content === 'string' ? block.content : 'No content available');
        
        // Clean up HTML tags from text content
        const cleanText = textContent.replace(/<[^>]*>/g, '').replace(/&[^;]+;/g, ' ');
        
        return (
          <div className="prose prose-lg max-w-none">
            <div className="whitespace-pre-wrap">
              {cleanText}
            </div>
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

      case 'dictation':
        // Handle dictation practice content
        const dictationContent = block.content || {};
        const exercises = dictationContent.exercises || [];
        
        return (
          <div className="p-6 bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-200 rounded-lg">
            <div className="flex items-center mb-6">
              <div className="bg-purple-100 rounded-full p-2 mr-3">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-purple-900">Dictation Practice</h3>
            </div>
            
            <div className="space-y-4">
              {exercises.length > 0 ? (
                exercises.map((exercise: any, index: number) => (
                  <div key={index} className="bg-white/80 rounded-lg p-4">
                    <div className="space-y-3">
                      <h4 className="font-medium text-purple-800">Exercise {index + 1}</h4>
                      {exercise.targetText && (
                        <div>
                          <label className="text-sm font-medium text-gray-700">Target Text:</label>
                          <p className="text-gray-900 mt-1">{exercise.targetText}</p>
                        </div>
                      )}
                      {exercise.difficulty && (
                        <div>
                          <label className="text-sm font-medium text-gray-700">Difficulty:</label>
                          <span className="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                            {exercise.difficulty}
                          </span>
                        </div>
                      )}
                      {exercise.hints && exercise.hints.length > 0 && (
                        <div>
                          <label className="text-sm font-medium text-gray-700">Hints:</label>
                          <ul className="mt-1 space-y-1">
                            {exercise.hints.map((hint: string, hintIndex: number) => (
                              <li key={hintIndex} className="text-sm text-gray-600 ml-4">
                                • {hint}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {exercise.vocabulary && exercise.vocabulary.length > 0 && (
                        <div>
                          <label className="text-sm font-medium text-gray-700">Key Vocabulary:</label>
                          <div className="mt-1 flex flex-wrap gap-2">
                            {exercise.vocabulary.map((word: string, wordIndex: number) => (
                              <span key={wordIndex} className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-blue-100 text-blue-700">
                                {word}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="bg-white/80 rounded-lg p-4">
                  <div className="text-sm text-gray-600">
                    {typeof dictationContent === 'string' ? dictationContent : 'Dictation practice content generated...'}
                  </div>
                </div>
              )}
            </div>
          </div>
        );

      case 'shadowing-practice':
        // Handle shadowing practice content
        const shadowingContent = block.content || {};
        
        return (
          <div className="p-6 bg-gradient-to-r from-green-50 to-teal-50 border border-green-200 rounded-lg">
            <div className="flex items-center mb-6">
              <div className="bg-green-100 rounded-full p-2 mr-3">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-green-900">Shadowing Practice</h3>
            </div>
            
            <div className="space-y-4">
              {shadowingContent.sentences && Array.isArray(shadowingContent.sentences) ? (
                shadowingContent.sentences.map((sentence: any, index: number) => (
                  <div key={index} className="bg-white/80 rounded-lg p-4">
                    <div className="space-y-2">
                      <h4 className="font-medium text-green-800">Sentence {index + 1}</h4>
                      <p className="text-gray-900">{sentence.text || sentence}</p>
                    </div>
                  </div>
                ))
              ) : shadowingContent.phrases && Array.isArray(shadowingContent.phrases) ? (
                shadowingContent.phrases.map((phrase: any, index: number) => (
                  <div key={index} className="bg-white/80 rounded-lg p-4">
                    <div className="space-y-2">
                      <h4 className="font-medium text-green-800">Phrase {index + 1}</h4>
                      <p className="text-gray-900">{phrase.text || phrase}</p>
                    </div>
                  </div>
                ))
              ) : shadowingContent.targetText ? (
                <div className="bg-white/80 rounded-lg p-4">
                  <div className="space-y-2">
                    <h4 className="font-medium text-green-800">Target Text</h4>
                    <p className="text-gray-900">{shadowingContent.targetText}</p>
                    {shadowingContent.difficulty && (
                      <p className="text-sm text-green-700">Difficulty: {shadowingContent.difficulty}</p>
                    )}
                  </div>
                </div>
              ) : (
                <div className="bg-white/80 rounded-lg p-4">
                  <div className="text-sm text-gray-600">
                    {typeof shadowingContent === 'string' ? shadowingContent : 'Shadowing practice content generated...'}
                  </div>
                </div>
              )}
            </div>
          </div>ounded-lg p-4">
                  <div className="text-sm text-gray-600">
                    {typeof shadowingContent === 'string' ? shadowingContent : 'Shadowing practice content generated...'}
                  </div>
                </div>
              )}
            </div>
          </div>
        );

      case 'rephrase-builder':
        // Handle rephrase builder content
        const rephraseContent = block.content || {};
        const challenges = rephraseContent.challenges || [];
        
        return (
          <div className="p-6 bg-gradient-to-r from-orange-50 to-yellow-50 border border-orange-200 rounded-lg">
            <div className="flex items-center mb-6">
              <div className="bg-orange-100 rounded-full p-2 mr-3">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-orange-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-orange-900">Rephrase Builder</h3>
            </div>
            
            <div className="space-y-4">
              {challenges.length > 0 ? (
                challenges.map((challenge: any, index: number) => (
                  <div key={index} className="bg-white/80 rounded-lg p-4">
                    <div className="space-y-2">
                      <h4 className="font-medium text-orange-800">Challenge {index + 1}</h4>
                      <p className="text-gray-900">{challenge.text || challenge}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="bg-white/80 rounded-lg p-4">
                  <div className="text-sm text-gray-600">
                    {typeof rephraseContent === 'string' ? rephraseContent : 'Rephrase builder content generated...'}
                  </div>
                </div>
              )}
            </div>
          </div>
        );

      default:
        return (
          <div className="p-4 bg-gray-100 rounded-lg">
            <p className="text-gray-600">Unsupported content type: {block.type}</p>
            <div className="mt-2 text-xs text-gray-500">
              <details>
                <summary className="cursor-pointer">Debug Info</summary>
                <pre className="mt-2 overflow-auto bg-gray-50 p-2 rounded text-xs">
                  {JSON.stringify(block.content, null, 2)}
                </pre>
              </details>
            </div>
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
              {/* View Mode Toggle */}
              <div className="flex items-center space-x-2">
                <div className="flex items-center text-sm text-gray-600">
                  <BookOpen className="h-4 w-4 mr-1" />
                  Interactive Lesson
                </div>
              </div>
              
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
            <Card className="sticky top-24 shadow-sm">
              <CardHeader className="pb-4">
                <CardTitle className="text-base font-semibold text-gray-800 flex items-center">
                  <BookOpen className="h-4 w-4 mr-2" />
                  Lesson Progress
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Current Lesson Title */}
                <div className="p-3 bg-blue-50 rounded-lg border border-blue-100">
                  <h3 className="font-medium text-sm text-gray-900 mb-1">
                    {lesson?.title && lesson.title.length > 60 
                      ? lesson.title.substring(0, 60) + '...' 
                      : lesson?.title || 'Current Lesson'
                    }
                  </h3>
                  <p className="text-xs text-gray-600">{course?.title || 'Course'}</p>
                </div>

                {/* Core Learning Material Section */}
                <div className="space-y-2">
                  <h4 className="font-medium text-xs text-gray-700 uppercase tracking-wide">
                    Core Learning Material
                  </h4>
                  <div className="space-y-1">
                    {processedContent.sections.map((section, sectionIdx) => (
                      <div key={section.id}>
                        {section.blocks.map((block, blockIdx) => (
                          <button
                            key={block.id}
                            className={`w-full text-left p-2.5 rounded-md text-sm transition-all ${
                              sectionIdx === currentSectionIndex && blockIdx === currentBlockIndex
                                ? 'bg-blue-100 text-blue-800 border border-blue-200 shadow-sm'
                                : completedBlocks.has(block.id)
                                ? 'bg-green-50 text-green-700 border border-green-100'
                                : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-100'
                            }`}
                            onClick={() => {
                              setCurrentSectionIndex(sectionIdx);
                              setCurrentBlockIndex(blockIdx);
                            }}
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-medium">
                                {section.title}
                              </span>
                              {completedBlocks.has(block.id) && (
                                <CheckCircle className="h-4 w-4 text-green-600" />
                              )}
                            </div>
                          </button>
                        ))}
                      </div>
                    ))}
                    
                    {/* Text indicator as shown in screenshot */}
                    <div className="px-2.5 py-1.5 bg-gray-50 rounded-md">
                      <span className="text-xs text-gray-500">Text</span>
                    </div>
                  </div>
                </div>

                {/* Progress Section */}
                <div className="space-y-3 pt-2">
                  <h4 className="font-medium text-xs text-gray-700 uppercase tracking-wide">
                    Progress
                  </h4>
                  
                  <div className="flex items-center text-xs text-gray-600">
                    <Clock className="h-3 w-3 mr-1" />
                    <span>~12 min</span>
                    <Circle className="h-1 w-1 mx-2 fill-current" />
                    <span>+30 XP</span>
                  </div>
                  
                  <div className="text-xs text-gray-500">
                    {completedCount} / {totalBlocks} completed
                  </div>
                  
                  <Progress value={progress} className="h-1.5" />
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
                    <CardTitle className="text-xl">
                      {currentSection?.title && currentSection.title !== lesson?.title 
                        ? currentSection.title 
                        : lesson?.title || 'Lesson Content'
                      }
                    </CardTitle>
                    <p className="text-sm text-gray-500 mt-1">
                      Section {currentSectionIndex + 1} of {processedContent.sections.length}
                      {currentSection?.blocks.length > 1 && (
                        <> • Block {currentBlockIndex + 1} of {currentSection?.blocks.length}</>
                      )}
                    </p>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    {currentBlock?.type.replace('-', ' ') || 'content'}
                  </Badge>
                </div>
              </CardHeader>

              <CardContent className="p-8">
                {/* Render content based on block type */}
                {currentBlock?.type === 'flashcard-pack' ? (
                  <FlashcardPackComponent 
                    pack={currentBlock.content} 
                    onComplete={() => markBlockComplete(currentBlock.id)}
                  />
                ) : currentBlock?.type === 'interactive-quiz' ? (
                  <InteractiveQuizComponent 
                    quiz={currentBlock.content} 
                    onComplete={() => markBlockComplete(currentBlock.id)}
                  />
                ) : currentBlock?.type === 'multiple-choice' ? (
                  <MultipleChoiceComponent 
                    question={currentBlock.content} 
                    onComplete={() => markBlockComplete(currentBlock.id)}
                  />
                ) : (
                  <UnifiedLessonReader
                    content={extractSectionTextContent(currentSectionIndex)}
                    lessonId={lesson.id}
                    language="english"
                    sectionTitle={currentSection?.title}
                    currentSectionIndex={currentSectionIndex}
                    totalSections={processedContent.sections.length}
                    courseTheme={course?.lessonTheme}
                  />
                )}

                {/* Navigation Controls */}
                <div className="flex items-center justify-between mt-8 pt-6 border-t">
                  <Button
                    variant="outline"
                    onClick={goToPrevBlock}
                    disabled={currentSectionIndex === 0 && currentBlockIndex === 0}
                  >
                    <ChevronLeft className="h-4 w-4 mr-2" />
                    Previous Section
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

                    <Button
                      onClick={goToNextBlock}
                      disabled={
                        currentSectionIndex === processedContent.sections.length - 1 &&
                        currentBlockIndex === currentSection?.blocks.length - 1
                      }
                    >
                      Next Section
                      <ChevronRight className="h-4 w-4 ml-2" />
                    </Button>
                  </div>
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
        <p className="text-gray-500">No flashcards available</p>
        <p className="text-xs text-gray-400 mt-2">Pack: {JSON.stringify(pack)}</p>
      </div>
    );
  }

  if (!currentCard) {
    return (
      <div className="text-center p-8">
        <p className="text-gray-500">Card not found</p>
        <p className="text-xs text-gray-400 mt-2">Index: {currentCardIndex}, Total: {cards.length}</p>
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
        className="min-h-[300px] cursor-pointer transition-all hover:shadow-lg" 
        onClick={() => setShowAnswer(!showAnswer)}
      >
        <CardContent className="flex items-center justify-center h-full p-8">
          <div className="text-center space-y-4">
            <div className="text-sm text-gray-500 uppercase tracking-wide">
              {showAnswer ? 'Answer' : 'Question'}
            </div>
            <div className="text-lg">
              {showAnswer ? currentCard.back : currentCard.front}
            </div>
            {!showAnswer && (
              <p className="text-sm text-gray-400">Click to reveal answer</p>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-between items-center">
        <Button variant="outline" onClick={prevCard} disabled={currentCardIndex === 0}>
          <ChevronLeft className="h-4 w-4 mr-2" />
          Previous
        </Button>
        
        <div className="text-sm text-gray-500">
          Progress: {Array.from(completedCards).length} / {cards.length} completed
        </div>

        <div className="space-x-2">
          <Button variant="outline" onClick={() => setShowAnswer(!showAnswer)}>
            {showAnswer ? 'Show Question' : 'Show Answer'}
          </Button>
          <Button onClick={nextCard}>
            {currentCardIndex < cards.length - 1 ? 'Next Card' : 'Complete'}
            <ChevronRight className="h-4 w-4 ml-2" />
          </Button>
        </div>
      </div>
    </div>
  );
}

function InteractiveQuizComponent({ quiz, onComplete }: { quiz: any; onComplete: () => void }) {
  const [selectedAnswers, setSelectedAnswers] = useState<string[]>([]);
  const [fillInAnswers, setFillInAnswers] = useState<string[]>([]);
  const [showResults, setShowResults] = useState(false);

  const handleSubmit = () => {
    setShowResults(true);
    onComplete();
  };

  const isAnswerCorrect = (question: any, answerIndex: number): boolean => {
    if (!showResults) return false;
    
    const userAnswer = selectedAnswers[answerIndex];
    if (!userAnswer) return false;
    
    // Check if the question has a correctAnswer field
    if (question.correctAnswer !== undefined) {
      if (typeof question.correctAnswer === 'number') {
        return question.options && question.options[question.correctAnswer] === userAnswer;
      }
      return question.correctAnswer === userAnswer;
    }
    
    // For true/false questions, check against common patterns
    const questionText = question.question?.toLowerCase() || '';
    if (questionText.includes('true or false')) {
      // Simple heuristic: if question contains positive words, likely true
      const positiveWords = ['is', 'are', 'correct', 'true', 'valid'];
      const hasPositive = positiveWords.some(word => questionText.includes(word));
      const expectedAnswer = hasPositive ? 'True' : 'False';
      return userAnswer === expectedAnswer;
    }
    
    return false;
  };

  const hasAnswer = (answerIndex: number): boolean => {
    return !!(selectedAnswers[answerIndex] && selectedAnswers[answerIndex].trim() !== '');
  };

  const detectQuestionType = (question: any): 'true-false' | 'fill-in-blank' | 'multiple-choice' => {
    const questionText = question.question?.toLowerCase() || '';
    
    // Check for true/false patterns
    if (questionText.includes('true or false') || 
        (question.options && question.options.length === 2 && 
         question.options.some((opt: string) => opt.toLowerCase().includes('true')) &&
         question.options.some((opt: string) => opt.toLowerCase().includes('false')))) {
      return 'true-false';
    }
    
    // Check for fill-in-the-blank patterns
    if (questionText.includes('fill in the blank') || 
        questionText.includes('complete the sentence') ||
        questionText.includes('____') ||
        questionText.includes('___')) {
      return 'fill-in-blank';
    }
    
    return 'multiple-choice';
  };

  const renderQuestion = (question: any, idx: number) => {
    const questionType = detectQuestionType(question);
    
    switch (questionType) {
      case 'true-false':
        return (
          <Card key={idx} className={`p-4 ${showResults && (!hasAnswer(idx) || !isAnswerCorrect(question, idx)) ? 'border-red-300 bg-red-50' : ''}`}>
            <div className="flex items-center justify-between mb-4">
              <h4 className="font-medium">{question.question}</h4>
              {showResults && (
                <div className="flex items-center space-x-2">
                  {!hasAnswer(idx) ? (
                    <div className="flex items-center text-red-600">
                      <span className="text-xl">⚠️</span>
                      <span className="text-sm ml-1">No answer</span>
                    </div>
                  ) : isAnswerCorrect(question, idx) ? (
                    <div className="flex items-center text-green-600">
                      <span className="text-xl">✅</span>
                      <span className="text-sm ml-1">Correct</span>
                    </div>
                  ) : (
                    <div className="flex items-center text-red-600">
                      <span className="text-xl">❌</span>
                      <span className="text-sm ml-1">Wrong</span>
                    </div>
                  )}
                </div>
              )}
            </div>
            <div className="flex space-x-4">
              <button
                className={`flex-1 p-4 rounded-lg border-2 transition-all ${
                  selectedAnswers[idx] === 'True'
                    ? 'border-green-500 bg-green-50 text-green-700'
                    : 'border-gray-200 bg-gray-50 hover:bg-gray-100'
                }`}
                onClick={() => {
                  const newAnswers = [...selectedAnswers];
                  newAnswers[idx] = 'True';
                  setSelectedAnswers(newAnswers);
                }}
                disabled={showResults}
              >
                <div className="text-center">
                  <div className="text-2xl mb-2">✓</div>
                  <div className="font-medium">True</div>
                </div>
              </button>
              <button
                className={`flex-1 p-4 rounded-lg border-2 transition-all ${
                  selectedAnswers[idx] === 'False'
                    ? 'border-red-500 bg-red-50 text-red-700'
                    : 'border-gray-200 bg-gray-50 hover:bg-gray-100'
                }`}
                onClick={() => {
                  const newAnswers = [...selectedAnswers];
                  newAnswers[idx] = 'False';
                  setSelectedAnswers(newAnswers);
                }}
                disabled={showResults}
              >
                <div className="text-center">
                  <div className="text-2xl mb-2">✗</div>
                  <div className="font-medium">False</div>
                </div>
              </button>
            </div>
            {showResults && question.explanation && (
              <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded">
                <p className="text-sm text-blue-800">{question.explanation}</p>
              </div>
            )}
          </Card>
        );
        
      case 'fill-in-blank':
        return (
          <Card key={idx} className={`p-4 ${showResults && (!hasAnswer(idx) || !isAnswerCorrect(question, idx)) ? 'border-red-300 bg-red-50' : ''}`}>
            <div className="flex items-center justify-between mb-4">
              <h4 className="font-medium">{question.question}</h4>
              {showResults && (
                <div className="flex items-center space-x-2">
                  {!hasAnswer(idx) ? (
                    <div className="flex items-center text-red-600">
                      <span className="text-xl">⚠️</span>
                      <span className="text-sm ml-1">No answer</span>
                    </div>
                  ) : isAnswerCorrect(question, idx) ? (
                    <div className="flex items-center text-green-600">
                      <span className="text-xl">✅</span>
                      <span className="text-sm ml-1">Correct</span>
                    </div>
                  ) : (
                    <div className="flex items-center text-red-600">
                      <span className="text-xl">❌</span>
                      <span className="text-sm ml-1">Wrong</span>
                    </div>
                  )}
                </div>
              )}
            </div>
            <div className="space-y-3">
              <input
                type="text"
                className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  showResults && !hasAnswer(idx) ? 'border-red-300 bg-red-50' : 'border-gray-300'
                }`}
                placeholder="Type your answer here..."
                value={fillInAnswers[idx] || ''}
                onChange={(e) => {
                  const newAnswers = [...fillInAnswers];
                  newAnswers[idx] = e.target.value;
                  setFillInAnswers(newAnswers);
                  // Also update selectedAnswers for consistency
                  const newSelected = [...selectedAnswers];
                  newSelected[idx] = e.target.value;
                  setSelectedAnswers(newSelected);
                }}
                disabled={showResults}
              />
              {question.options && question.options.length > 0 && (
                <div className="mt-3">
                  <p className="text-sm text-gray-600 mb-2">Or choose from options:</p>
                  <div className="grid grid-cols-2 gap-2">
                    {question.options.map((option: string, optIdx: number) => (
                      <button
                        key={optIdx}
                        className={`p-2 text-sm rounded border transition-colors ${
                          selectedAnswers[idx] === option
                            ? 'bg-blue-50 border-blue-200'
                            : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                        }`}
                        onClick={() => {
                          const newAnswers = [...selectedAnswers];
                          newAnswers[idx] = option;
                          setSelectedAnswers(newAnswers);
                          // Also update fillInAnswers
                          const newFillIn = [...fillInAnswers];
                          newFillIn[idx] = option;
                          setFillInAnswers(newFillIn);
                        }}
                        disabled={showResults}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
            {showResults && question.explanation && (
              <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded">
                <p className="text-sm text-blue-800">{question.explanation}</p>
              </div>
            )}
          </Card>
        );
        
      default: // multiple-choice
        return (
          <Card key={idx} className={`p-4 ${showResults && (!hasAnswer(idx) || !isAnswerCorrect(question, idx)) ? 'border-red-300 bg-red-50' : ''}`}>
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-medium">{question.question}</h4>
              {showResults && (
                <div className="flex items-center space-x-2">
                  {!hasAnswer(idx) ? (
                    <div className="flex items-center text-red-600">
                      <span className="text-xl">⚠️</span>
                      <span className="text-sm ml-1">No answer</span>
                    </div>
                  ) : isAnswerCorrect(question, idx) ? (
                    <div className="flex items-center text-green-600">
                      <span className="text-xl">✅</span>
                      <span className="text-sm ml-1">Correct</span>
                    </div>
                  ) : (
                    <div className="flex items-center text-red-600">
                      <span className="text-xl">❌</span>
                      <span className="text-sm ml-1">Wrong</span>
                    </div>
                  )}
                </div>
              )}
            </div>
            <div className="space-y-2">
              {question.options?.map((option: string, optIdx: number) => (
                <button
                  key={optIdx}
                  className={`w-full text-left p-3 rounded border transition-colors flex items-center ${
                    selectedAnswers[idx] === option
                      ? 'bg-blue-50 border-blue-200'
                      : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                  }`}
                  onClick={() => {
                    const newAnswers = [...selectedAnswers];
                    newAnswers[idx] = option;
                    setSelectedAnswers(newAnswers);
                  }}
                  disabled={showResults}
                >
                  <span className="inline-block w-8 h-8 rounded-full bg-gray-200 text-gray-700 text-sm flex items-center justify-center mr-3 flex-shrink-0">
                    {String.fromCharCode(65 + optIdx)}
                  </span>
                  <span className="flex-1">{option}</span>
                </button>
              ))}
            </div>
            {showResults && question.explanation && (
              <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded">
                <p className="text-sm text-blue-800">{question.explanation}</p>
              </div>
            )}
          </Card>
        );
    }
  };

  return (
    <div className="space-y-4">
      <h3 className="text-xl font-semibold">{quiz.title}</h3>
      {quiz.questions?.map((question: any, idx: number) => renderQuestion(question, idx))}
      {!showResults && (
        <Button onClick={handleSubmit} className="w-full">
          Submit Quiz
        </Button>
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

  return (
    <Card className="p-6">
      <h3 className="text-xl font-semibold mb-4">{question.question}</h3>
      <div className="space-y-3 mb-4">
        {question.options?.map((option: string, idx: number) => (
          <button
            key={idx}
            className={`w-full text-left p-3 rounded border transition-colors ${
              selectedAnswer === option
                ? 'bg-blue-50 border-blue-200'
                : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
            }`}
            onClick={() => setSelectedAnswer(option)}
          >
            {option}
          </button>
        ))}
      </div>
      {!showResult && (
        <Button onClick={handleSubmit} disabled={!selectedAnswer}>
          Submit Answer
        </Button>
      )}
      {showResult && question.explanation && (
        <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded">
          <p className="text-sm text-green-800">{question.explanation}</p>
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