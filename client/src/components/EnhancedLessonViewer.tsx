import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import AnkiFlashcardReader from './AnkiFlashcardReader';
import { 
  Play, 
  Pause, 
  BookOpen, 
  Brain, 
  CheckCircle, 
  Circle,
  ArrowLeft,
  ArrowRight,
  Eye,
  Clock,
  Target,
  Award,
  Volume2,
  Download,
  Share2,
  MoreVertical,
  ChevronDown,
  ChevronRight,
  Lightbulb,
  MessageSquare,
  FileText,
  Users,
  Star,
  RotateCcw
} from 'lucide-react';

interface LessonBlock {
  id: string;
  type: string;
  content: any;
  order?: number;
}

interface LessonData {
  id: number;
  title: string;
  content: {
    blocks: LessonBlock[];
    metadata?: any;
  };
  courseId: number;
}

interface EnhancedLessonViewerProps {
  lesson: LessonData;
  onComplete?: () => void;
  onExit?: () => void;
}

const EnhancedLessonViewer = ({ lesson, onComplete, onExit }: EnhancedLessonViewerProps) => {
  const [currentBlockIndex, setCurrentBlockIndex] = useState(0);
  const [completedBlocks, setCompletedBlocks] = useState<Set<string>>(new Set());
  const [showFlashcardReader, setShowFlashcardReader] = useState(false);
  const [activeFlashcardPack, setActiveFlashcardPack] = useState<any>(null);
  const [lessonStartTime] = useState(new Date());
  const [isAutoPlay, setIsAutoPlay] = useState(false);
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set());

  const blocks = lesson.content.blocks || [];
  const progress = blocks.length > 0 ? (Array.from(completedBlocks).length / blocks.length) * 100 : 0;

  useEffect(() => {
    if (isAutoPlay && currentBlockIndex < blocks.length - 1) {
      const timer = setTimeout(() => {
        setCurrentBlockIndex(prev => prev + 1);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [currentBlockIndex, isAutoPlay, blocks.length]);

  const markBlockComplete = (blockId: string) => {
    setCompletedBlocks(prev => new Set([...Array.from(prev), blockId]));
  };

  const handleFlashcardOpen = (flashcardPack: any) => {
    setActiveFlashcardPack(flashcardPack);
    setShowFlashcardReader(true);
  };

  const handleFlashcardComplete = () => {
    setShowFlashcardReader(false);
    setActiveFlashcardPack(null);
    if (activeFlashcardPack) {
      markBlockComplete(activeFlashcardPack.id);
    }
  };

  const nextBlock = () => {
    if (currentBlockIndex < blocks.length - 1) {
      setCurrentBlockIndex(currentBlockIndex + 1);
    }
  };

  const previousBlock = () => {
    if (currentBlockIndex > 0) {
      setCurrentBlockIndex(currentBlockIndex - 1);
    }
  };

  const jumpToBlock = (index: number) => {
    setCurrentBlockIndex(index);
  };

  const toggleSection = (sectionId: string) => {
    setExpandedSections(prev => {
      const newSet = new Set(Array.from(prev));
      if (newSet.has(sectionId)) {
        newSet.delete(sectionId);
      } else {
        newSet.add(sectionId);
      }
      return newSet;
    });
  };

  const getSessionDuration = () => {
    const now = new Date();
    const duration = Math.floor((now.getTime() - lessonStartTime.getTime()) / 1000);
    const minutes = Math.floor(duration / 60);
    const seconds = duration % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const renderBlock = (block: LessonBlock) => {
    const isCompleted = completedBlocks.has(block.id);

    switch (block.type) {
      case 'text':
        return (
          <Card className="mb-6">
            <CardContent className="p-6">
              <div 
                className="prose prose-lg max-w-none leading-relaxed"
                dangerouslySetInnerHTML={{ 
                  __html: typeof block.content === 'string' ? block.content : block.content.text || ''
                }}
              />
              <div className="mt-6 flex justify-end">
                <Button 
                  onClick={() => markBlockComplete(block.id)}
                  disabled={isCompleted}
                  variant={isCompleted ? "outline" : "default"}
                >
                  {isCompleted ? (
                    <>
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Completed
                    </>
                  ) : (
                    <>
                      <Circle className="h-4 w-4 mr-2" />
                      Mark as Read
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        );

      case 'flashcard-pack':
        return (
          <Card className="mb-6 bg-gradient-to-r from-purple-50 to-indigo-50 border-purple-200">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-purple-900 flex items-center gap-2">
                    <Brain className="h-5 w-5" />
                    {block.content.title}
                  </CardTitle>
                  <p className="text-purple-700 text-sm mt-1">
                    Interactive flashcard learning with spaced repetition
                  </p>
                </div>
                <Badge variant="secondary" className="text-purple-600">
                  {block.content.cards?.length || 0} cards
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-4 text-sm text-purple-600">
                  <span className="flex items-center gap-1">
                    <Target className="h-4 w-4" />
                    Study Mode: {block.content.studyMode || 'Standard'}
                  </span>
                  <span className="flex items-center gap-1">
                    <Award className="h-4 w-4" />
                    Spaced Repetition
                  </span>
                </div>
                {isCompleted && (
                  <Badge variant="outline" className="text-green-600 border-green-600">
                    <CheckCircle className="h-3 w-3 mr-1" />
                    Completed
                  </Badge>
                )}
              </div>
              
              {block.content.cards && block.content.cards.length > 0 && (
                <div className="bg-white p-4 rounded-lg border mb-4">
                  <h5 className="text-sm font-medium text-gray-700 mb-2">Preview</h5>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="p-3 bg-gray-50 rounded">
                      <span className="text-xs text-gray-500">Front:</span>
                      <div className="text-sm font-medium">{block.content.cards[0].front}</div>
                    </div>
                    <div className="p-3 bg-gray-50 rounded">
                      <span className="text-xs text-gray-500">Back:</span>
                      <div className="text-sm">{block.content.cards[0].back}</div>
                    </div>
                  </div>
                </div>
              )}
              
              <Button 
                onClick={() => handleFlashcardOpen({ ...block.content, id: block.id })}
                className="w-full bg-purple-600 hover:bg-purple-700"
                disabled={!block.content.cards || block.content.cards.length === 0}
              >
                <Brain className="h-4 w-4 mr-2" />
                Start Flashcard Study
              </Button>
            </CardContent>
          </Card>
        );

      case 'quiz':
      case 'interactive-quiz':
        return (
          <Card className="mb-6 bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
            <CardHeader>
              <CardTitle className="text-green-900 flex items-center gap-2">
                <Target className="h-5 w-5" />
                {block.content.title || 'Knowledge Check'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {block.content.question && (
                <div className="mb-4">
                  <h4 className="font-medium mb-3">{block.content.question}</h4>
                  {block.content.options && (
                    <div className="space-y-2">
                      {block.content.options.map((option: string, index: number) => (
                        <div 
                          key={index}
                          className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                            index === block.content.correctAnswer 
                              ? 'bg-green-100 border-green-300' 
                              : 'bg-white border-gray-200 hover:bg-gray-50'
                          }`}
                        >
                          <label className="flex items-center space-x-2 cursor-pointer">
                            <input 
                              type="radio" 
                              name={`quiz-${block.id}`}
                              className="h-4 w-4"
                            />
                            <span>{option}</span>
                            {index === block.content.correctAnswer && (
                              <Badge variant="secondary" className="ml-auto">Correct</Badge>
                            )}
                          </label>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
              
              {block.content.questions && (
                <div className="space-y-4">
                  <p className="text-green-700 text-sm">
                    Interactive quiz with {block.content.questions.length} questions
                  </p>
                  <div className="bg-white p-4 rounded-lg border">
                    <div className="flex items-center justify-between text-sm text-gray-600">
                      <span>Passing Score: {block.content.passingScore || 70}%</span>
                      <span>Time Limit: {block.content.questions[0]?.timeLimit || 30}s per question</span>
                    </div>
                  </div>
                </div>
              )}
              
              <div className="mt-4 flex justify-end">
                <Button 
                  onClick={() => markBlockComplete(block.id)}
                  disabled={isCompleted}
                  variant={isCompleted ? "outline" : "default"}
                  className="bg-green-600 hover:bg-green-700"
                >
                  {isCompleted ? (
                    <>
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Completed
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4 mr-2" />
                      Start Quiz
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        );

      case 'image':
        return (
          <Card className="mb-6">
            <CardContent className="p-6">
              {block.content.url ? (
                <div className="text-center">
                  <img 
                    src={block.content.url} 
                    alt={block.content.alt || ''} 
                    className="max-w-full h-auto rounded-lg mx-auto shadow-md"
                  />
                  {block.content.caption && (
                    <p className="text-gray-600 text-sm mt-3 italic">
                      {block.content.caption}
                    </p>
                  )}
                </div>
              ) : (
                <div className="bg-gray-100 p-8 text-center text-gray-400 rounded-lg">
                  No image available
                </div>
              )}
              <div className="mt-4 flex justify-end">
                <Button 
                  onClick={() => markBlockComplete(block.id)}
                  disabled={isCompleted}
                  variant={isCompleted ? "outline" : "default"}
                  size="sm"
                >
                  {isCompleted ? (
                    <>
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Viewed
                    </>
                  ) : (
                    <>
                      <Eye className="h-4 w-4 mr-2" />
                      Mark as Viewed
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        );

      default:
        return (
          <Card className="mb-6 border-gray-200">
            <CardContent className="p-6">
              <div className="text-center text-gray-500">
                <FileText className="h-8 w-8 mx-auto mb-2" />
                <p>Content type: {block.type}</p>
                <p className="text-sm">This content type is not yet supported in the viewer.</p>
              </div>
              <div className="mt-4 flex justify-end">
                <Button 
                  onClick={() => markBlockComplete(block.id)}
                  disabled={isCompleted}
                  variant="outline"
                  size="sm"
                >
                  Mark as Complete
                </Button>
              </div>
            </CardContent>
          </Card>
        );
    }
  };

  if (showFlashcardReader && activeFlashcardPack) {
    return (
      <AnkiFlashcardReader
        flashcardPack={activeFlashcardPack}
        onComplete={handleFlashcardComplete}
        onExit={() => setShowFlashcardReader(false)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Header */}
      <div className="bg-white border-b shadow-sm sticky top-0 z-10">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" onClick={onExit} className="p-2">
                <ArrowLeft className="h-5 w-5" />
              </Button>
              <div>
                <h1 className="text-xl font-semibold text-gray-900">{lesson.title}</h1>
                <p className="text-sm text-gray-600">
                  Block {currentBlockIndex + 1} of {blocks.length} • {getSessionDuration()}
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <Badge variant="outline" className="text-blue-600 border-blue-600">
                {Math.round(progress)}% complete
              </Badge>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsAutoPlay(!isAutoPlay)}
              >
                {isAutoPlay ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                {isAutoPlay ? 'Pause' : 'Auto Play'}
              </Button>
            </div>
          </div>
          
          <div className="mt-4">
            <Progress value={progress} className="w-full" />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>{completedBlocks.size} completed</span>
              <span>{blocks.length - completedBlocks.size} remaining</span>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-3">
            {blocks.length > 0 ? (
              <div>
                {blocks.map((block, index) => (
                  <div 
                    key={block.id} 
                    className={`transition-opacity ${
                      index === currentBlockIndex ? 'opacity-100' : 'opacity-40'
                    }`}
                    style={{ display: index === currentBlockIndex ? 'block' : 'none' }}
                  >
                    {renderBlock(block)}
                  </div>
                ))}
                
                {/* Navigation */}
                <div className="flex justify-between items-center mt-8">
                  <Button 
                    variant="outline" 
                    onClick={previousBlock} 
                    disabled={currentBlockIndex === 0}
                  >
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Previous
                  </Button>
                  
                  <span className="text-sm text-gray-600">
                    {currentBlockIndex + 1} of {blocks.length}
                  </span>
                  
                  <Button 
                    variant="outline" 
                    onClick={nextBlock}
                    disabled={currentBlockIndex === blocks.length - 1}
                  >
                    Next
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </div>
              </div>
            ) : (
              <Card className="text-center p-8">
                <BookOpen className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                <h3 className="text-lg font-medium mb-2">No content available</h3>
                <p className="text-gray-600">This lesson doesn't have any content blocks yet.</p>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Progress Overview */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Progress
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center">
                  <div className="text-3xl font-bold text-blue-600">{Math.round(progress)}%</div>
                  <div className="text-sm text-gray-600">Complete</div>
                </div>
                
                <Separator />
                
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Completed:</span>
                    <span className="font-medium">{Array.from(completedBlocks).length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Remaining:</span>
                    <span className="font-medium">{blocks.length - Array.from(completedBlocks).length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Time spent:</span>
                    <span className="font-medium">{getSessionDuration()}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Lesson Navigation */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Lesson Contents</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {blocks.map((block, index) => (
                  <div
                    key={block.id}
                    className={`p-2 rounded cursor-pointer transition-colors ${
                      index === currentBlockIndex 
                        ? 'bg-blue-100 border border-blue-300' 
                        : 'hover:bg-gray-50'
                    }`}
                    onClick={() => jumpToBlock(index)}
                  >
                    <div className="flex items-center gap-2">
                      {completedBlocks.has(block.id) ? (
                        <CheckCircle className="h-4 w-4 text-green-600" />
                      ) : (
                        <Circle className="h-4 w-4 text-gray-400" />
                      )}
                      <span className="text-sm font-medium capitalize">
                        {block.type.replace('-', ' ')} {index + 1}
                      </span>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => setCompletedBlocks(new Set())}
                >
                  <RotateCcw className="h-4 w-4 mr-2" />
                  Reset Progress
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => {/* Add note functionality */}}
                >
                  <MessageSquare className="h-4 w-4 mr-2" />
                  Add Note
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => {/* Add bookmark functionality */}}
                >
                  <Star className="h-4 w-4 mr-2" />
                  Bookmark Lesson
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EnhancedLessonViewer;