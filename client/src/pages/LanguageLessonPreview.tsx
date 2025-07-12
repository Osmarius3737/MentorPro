import { useEffect, useState } from 'react';
import { useRoute, Link, useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/components/AuthProvider';
import { 
  BookOpen, 
  User as UserIcon, 
  Star, 
  AlertCircle,
  PlayCircle,
  CheckCircle2,
  Lock,
  Trophy,
  ArrowRight,
  ArrowLeft,
  Brain,
  Globe,
  Languages,
  MessageCircle,
  Volume2,
  FileText,
  Users,
  Clock,
  Headphones,
  Mic,
  PenTool,
  Award,
  Calendar,
  Flag,
  BookMarked,
  Zap,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Settings,
  Info,
  Layers,
  Image,
  RefreshCw,
  Video,
  Eye,
  Target,
  Play,
  Pause,
  VolumeX,
  Volume1,
  Maximize,
  SkipBack,
  SkipForward,
  Repeat,
  Download,
  Share,
  Bookmark,
  Heart,
  MessageSquare,
  Lightbulb,
  GraduationCap,
  Compass,
  Map,
  Navigation,
  Rocket,
  Gem,
  Shield,
  Wand2
} from 'lucide-react';

interface ContentBlock {
  id: string;
  type: string;
  title: string;
  content: any;
}

interface Lesson {
  id: number;
  title: string;
  description?: string;
  content: {
    blocks: ContentBlock[];
  };
  courseId: number;
  order: number;
}

interface Course {
  id: number;
  title: string;
  description: string;
  lessonTheme: string;
  tags?: string[];
}

export default function LanguageLessonPreview() {
  const [match, params] = useRoute('/courses/:courseId/lessons/:lessonId/preview');
  const courseId = parseInt(params?.courseId || '0');
  const lessonId = parseInt(params?.lessonId || '0');
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const { user } = useAuth();

  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentBlockIndex, setCurrentBlockIndex] = useState(0);
  const [completedBlocks, setCompletedBlocks] = useState<string[]>([]);
  const [progress, setProgress] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioVolume, setAudioVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [showVocabulary, setShowVocabulary] = useState(false);
  const [showTranslations, setShowTranslations] = useState(false);
  const [userNotes, setUserNotes] = useState('');
  const [selectedText, setSelectedText] = useState('');
  const [showDefinition, setShowDefinition] = useState(false);
  const [currentAudio, setCurrentAudio] = useState<HTMLAudioElement | null>(null);

  // Fetch lesson and course data
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Fetch lesson data
        const lessonResponse = await fetch(`/api/lessons/${lessonId}`);
        if (lessonResponse.ok) {
          const lessonData = await lessonResponse.json();
          setLesson(lessonData);
        }

        // Fetch course data  
        const courseResponse = await fetch(`/api/courses/${courseId}`);
        if (courseResponse.ok) {
          const courseData = await courseResponse.json();
          setCourse(courseData);
        }
      } catch (error) {
        console.error('Error fetching data:', error);
        toast({
          title: "Error",
          description: "Failed to load lesson data",
          variant: "destructive"
        });
      } finally {
        setLoading(false);
      }
    };

    if (courseId && lessonId) {
      fetchData();
    }
  }, [courseId, lessonId, toast]);

  // Calculate progress
  useEffect(() => {
    if (lesson) {
      const totalBlocks = lesson.content.blocks.length;
      const completed = completedBlocks.length;
      setProgress((completed / totalBlocks) * 100);
    }
  }, [completedBlocks, lesson]);

  const handleBlockComplete = (blockId: string) => {
    if (!completedBlocks.includes(blockId)) {
      setCompletedBlocks(prev => [...prev, blockId]);
      
      // Auto-advance to next block
      if (currentBlockIndex < (lesson?.content.blocks.length || 0) - 1) {
        setTimeout(() => {
          setCurrentBlockIndex(prev => prev + 1);
        }, 1000);
      }
    }
  };

  const playAudio = (audioUrl: string) => {
    if (currentAudio) {
      currentAudio.pause();
    }
    
    const audio = new Audio(audioUrl);
    audio.volume = isMuted ? 0 : audioVolume;
    audio.play();
    setCurrentAudio(audio);
    setIsPlaying(true);
    
    audio.onended = () => {
      setIsPlaying(false);
      setCurrentAudio(null);
    };
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
    if (currentAudio) {
      currentAudio.volume = isMuted ? audioVolume : 0;
    }
  };

  const adjustVolume = (newVolume: number) => {
    setAudioVolume(newVolume);
    if (currentAudio && !isMuted) {
      currentAudio.volume = newVolume;
    }
  };

  const renderContentBlock = (block: ContentBlock, index: number) => {
    const isCompleted = completedBlocks.includes(block.id);
    const isCurrent = index === currentBlockIndex;
    
    return (
      <div key={block.id} className={`mb-8 transition-all duration-300 ${
        isCurrent ? 'opacity-100 scale-100' : 'opacity-70 scale-95'
      }`}>
        <Card className={`border-2 ${isCurrent ? 'border-emerald-500 shadow-xl' : 'border-gray-200'} ${
          isCompleted ? 'bg-emerald-50' : 'bg-white'
        }`}>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  isCompleted ? 'bg-emerald-500' : isCurrent ? 'bg-emerald-100' : 'bg-gray-100'
                }`}>
                  {isCompleted ? (
                    <CheckCircle2 className="w-5 h-5 text-white" />
                  ) : (
                    <span className="text-sm font-medium text-gray-600">{index + 1}</span>
                  )}
                </div>
                <div>
                  <CardTitle className="text-lg text-gray-800">{block.title}</CardTitle>
                  <Badge variant="secondary" className="mt-1">
                    {block.type.replace('-', ' ').toUpperCase()}
                  </Badge>
                </div>
              </div>
              
              {isCompleted && (
                <Trophy className="w-6 h-6 text-emerald-500" />
              )}
            </div>
          </CardHeader>
          
          <CardContent className="pt-0">
            {/* Video CI Content */}
            {block.type === 'video-ci' && (
              <div className="space-y-4">
                {block.content.finalVideoUrl ? (
                  <div className="bg-gray-100 rounded-lg p-4">
                    <div className="flex items-center space-x-2 mb-3">
                      <Video className="w-5 h-5 text-emerald-600" />
                      <h4 className="font-medium text-gray-800">Comprehensible Input Video</h4>
                    </div>
                    <video
                      controls
                      className="w-full rounded-lg"
                      src={block.content.finalVideoUrl}
                      onEnded={() => handleBlockComplete(block.id)}
                    >
                      Your browser does not support the video tag.
                    </video>
                  </div>
                ) : (
                  <div className="bg-emerald-50 rounded-lg p-4">
                    <h4 className="font-medium text-emerald-800 mb-2">Video Scenes</h4>
                    <div className="space-y-3">
                      {block.content.scenes?.map((scene: any, idx: number) => (
                        <div key={idx} className="bg-white rounded-lg p-3 border border-emerald-200">
                          <div className="flex items-start space-x-3">
                            <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center">
                              <span className="text-xs font-medium text-emerald-700">{idx + 1}</span>
                            </div>
                            <div className="flex-1">
                              <p className="text-sm text-gray-700 mb-2">{scene.dialogue}</p>
                              <p className="text-xs text-gray-500">{scene.visualContext}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                
                {/* Learning Objectives */}
                {block.content.learningGoals && (
                  <div className="bg-blue-50 rounded-lg p-4">
                    <div className="flex items-center space-x-2 mb-2">
                      <Target className="w-4 h-4 text-blue-600" />
                      <h4 className="font-medium text-blue-800">Learning Objectives</h4>
                    </div>
                    <p className="text-sm text-blue-700">{block.content.learningGoals}</p>
                  </div>
                )}
              </div>
            )}

            {/* Podcast CI Content */}
            {block.type === 'podcast-ci' && (
              <div className="space-y-4">
                <div className="bg-gradient-to-r from-cyan-50 to-blue-50 rounded-lg p-4">
                  <div className="flex items-center space-x-2 mb-3">
                    <Headphones className="w-5 h-5 text-cyan-600" />
                    <h4 className="font-medium text-gray-800">CI Podcast Episode</h4>
                  </div>
                  
                  {block.content.audioUrl && (
                    <div className="bg-white rounded-lg p-4 border border-cyan-200">
                      <div className="flex items-center space-x-4 mb-3">
                        <Button
                          size="sm"
                          onClick={() => playAudio(block.content.audioUrl)}
                          className="bg-cyan-600 hover:bg-cyan-700"
                        >
                          <Play className="w-4 h-4 mr-2" />
                          Play Episode
                        </Button>
                        
                        <div className="flex items-center space-x-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={toggleMute}
                          >
                            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                          </Button>
                          
                          <input
                            type="range"
                            min="0"
                            max="1"
                            step="0.1"
                            value={audioVolume}
                            onChange={(e) => adjustVolume(parseFloat(e.target.value))}
                            className="w-20"
                          />
                        </div>
                      </div>
                      
                      <audio
                        controls
                        className="w-full"
                        src={block.content.audioUrl}
                        onEnded={() => handleBlockComplete(block.id)}
                      />
                    </div>
                  )}
                  
                  {/* Podcast transcript */}
                  {block.content.script && (
                    <div className="bg-white rounded-lg p-4 border border-cyan-200 mt-3">
                      <div className="flex items-center space-x-2 mb-2">
                        <FileText className="w-4 h-4 text-cyan-600" />
                        <h5 className="font-medium text-gray-800">Transcript</h5>
                      </div>
                      <div className="text-sm text-gray-700 leading-relaxed">
                        {block.content.script}
                      </div>
                    </div>
                  )}
                </div>
                
                {/* Vocabulary highlight */}
                {block.content.vocabulary && block.content.vocabulary.length > 0 && (
                  <div className="bg-yellow-50 rounded-lg p-4">
                    <div className="flex items-center space-x-2 mb-2">
                      <BookOpen className="w-4 h-4 text-yellow-600" />
                      <h5 className="font-medium text-yellow-800">Key Vocabulary</h5>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {block.content.vocabulary.map((word: string, idx: number) => (
                        <Badge key={idx} variant="secondary" className="bg-yellow-100 text-yellow-800">
                          {word}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Picture Talk Content */}
            {block.type === 'picture-talk' && (
              <div className="space-y-4">
                <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg p-4">
                  <div className="flex items-center space-x-2 mb-3">
                    <MessageCircle className="w-5 h-5 text-purple-600" />
                    <h4 className="font-medium text-gray-800">Picture Talk Session</h4>
                  </div>
                  
                  {/* Generated Image */}
                  {block.content.imageUrl && (
                    <div className="bg-white rounded-lg p-4 border border-purple-200 mb-4">
                      <img 
                        src={block.content.imageUrl} 
                        alt="Picture Talk" 
                        className="w-full rounded-lg shadow-sm"
                        onLoad={() => handleBlockComplete(block.id)}
                      />
                    </div>
                  )}
                  
                  {/* Conversation History */}
                  {block.content.conversation && block.content.conversation.length > 0 && (
                    <div className="bg-white rounded-lg p-4 border border-purple-200">
                      <h5 className="font-medium text-gray-800 mb-3">Conversation</h5>
                      <div className="space-y-2">
                        {block.content.conversation.map((msg: any, idx: number) => (
                          <div key={idx} className={`p-2 rounded-lg ${
                            msg.role === 'user' ? 'bg-purple-100 ml-4' : 'bg-gray-100 mr-4'
                          }`}>
                            <p className="text-sm text-gray-700">{msg.content}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Comic Strip Content */}
            {block.type === 'comic-strip' && (
              <div className="space-y-4">
                <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg p-4">
                  <div className="flex items-center space-x-2 mb-3">
                    <Layers className="w-5 h-5 text-indigo-600" />
                    <h4 className="font-medium text-gray-800">Educational Comic Strip</h4>
                  </div>
                  
                  {block.content.panels && (
                    <div className="grid grid-cols-2 gap-4">
                      {block.content.panels.map((panel: any, idx: number) => (
                        <div key={idx} className="bg-white rounded-lg p-4 border border-indigo-200">
                          <div className="text-center mb-2">
                            <Badge variant="outline" className="text-xs">Panel {idx + 1}</Badge>
                          </div>
                          
                          {panel.imageUrl && (
                            <img 
                              src={panel.imageUrl} 
                              alt={`Panel ${idx + 1}`} 
                              className="w-full rounded-lg shadow-sm mb-2"
                              onLoad={() => idx === 3 && handleBlockComplete(block.id)}
                            />
                          )}
                          
                          {panel.dialogue && (
                            <div className="bg-yellow-100 rounded-lg p-2 text-sm text-gray-700">
                              {panel.dialogue}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Text Content */}
            {block.type === 'text-content' && (
              <div className="space-y-4">
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center space-x-2 mb-3">
                    <FileText className="w-5 h-5 text-gray-600" />
                    <h4 className="font-medium text-gray-800">Reading Material</h4>
                  </div>
                  
                  <div className="prose max-w-none">
                    <p className="text-gray-700 leading-relaxed">{block.content}</p>
                  </div>
                  
                  <div className="mt-4 flex justify-center">
                    <Button
                      size="sm"
                      onClick={() => handleBlockComplete(block.id)}
                      className="bg-gray-600 hover:bg-gray-700"
                    >
                      <CheckCircle2 className="w-4 h-4 mr-2" />
                      Mark as Read
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* Flashcards Content */}
            {block.type === 'flashcards' && (
              <div className="space-y-4">
                <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg p-4">
                  <div className="flex items-center space-x-2 mb-3">
                    <Brain className="w-5 h-5 text-green-600" />
                    <h4 className="font-medium text-gray-800">Flashcards Practice</h4>
                  </div>
                  
                  {block.content.cards && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {block.content.cards.map((card: any, idx: number) => (
                        <div key={idx} className="bg-white rounded-lg p-4 border border-green-200 hover:shadow-md transition-shadow">
                          <div className="text-center">
                            <div className="text-lg font-medium text-gray-800 mb-2">
                              {card.front}
                            </div>
                            <Separator className="my-2" />
                            <div className="text-sm text-gray-600">
                              {card.back}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  
                  <div className="mt-4 flex justify-center">
                    <Button
                      size="sm"
                      onClick={() => handleBlockComplete(block.id)}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      <CheckCircle2 className="w-4 h-4 mr-2" />
                      Complete Practice
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* Quiz Content */}
            {block.type === 'adaptive-quiz' && (
              <div className="space-y-4">
                <div className="bg-gradient-to-r from-orange-50 to-red-50 rounded-lg p-4">
                  <div className="flex items-center space-x-2 mb-3">
                    <GraduationCap className="w-5 h-5 text-orange-600" />
                    <h4 className="font-medium text-gray-800">Knowledge Quiz</h4>
                  </div>
                  
                  {block.content.questions && (
                    <div className="space-y-4">
                      {block.content.questions.map((question: any, idx: number) => (
                        <div key={idx} className="bg-white rounded-lg p-4 border border-orange-200">
                          <div className="mb-3">
                            <Badge variant="outline" className="text-xs mb-2">Question {idx + 1}</Badge>
                            <p className="font-medium text-gray-800">{question.question}</p>
                          </div>
                          
                          <div className="space-y-2">
                            {question.options?.map((option: string, optIdx: number) => (
                              <div key={optIdx} className="flex items-center space-x-2">
                                <div className="w-6 h-6 rounded-full border border-orange-300 flex items-center justify-center text-xs">
                                  {String.fromCharCode(65 + optIdx)}
                                </div>
                                <span className="text-sm text-gray-700">{option}</span>
                              </div>
                            ))}
                          </div>
                          
                          <div className="mt-3 p-2 bg-green-50 rounded-lg">
                            <p className="text-sm text-green-700">
                              <strong>Answer:</strong> {question.correctAnswer}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  
                  <div className="mt-4 flex justify-center">
                    <Button
                      size="sm"
                      onClick={() => handleBlockComplete(block.id)}
                      className="bg-orange-600 hover:bg-orange-700"
                    >
                      <CheckCircle2 className="w-4 h-4 mr-2" />
                      Complete Quiz
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading lesson content...</p>
        </div>
      </div>
    );
  }

  if (!lesson || !course) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-800 mb-2">Lesson Not Found</h2>
          <p className="text-gray-600 mb-4">The lesson you're looking for doesn't exist or has been removed.</p>
          <Button onClick={() => navigate('/courses')}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Courses
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-emerald-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate(`/courses/${courseId}`)}
                className="text-emerald-600 hover:text-emerald-700"
              >
                <ChevronLeft className="w-4 h-4 mr-1" />
                Back to Course
              </Button>
              
              <Separator orientation="vertical" className="h-6" />
              
              <div>
                <h1 className="text-xl font-semibold text-gray-800">{lesson.title}</h1>
                <p className="text-sm text-gray-600">{course.title}</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Progress value={progress} className="w-32" />
                <span className="text-sm font-medium text-gray-600">{Math.round(progress)}%</span>
              </div>
              
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowVocabulary(!showVocabulary)}
                className="text-emerald-600 border-emerald-200 hover:bg-emerald-50"
              >
                <BookOpen className="w-4 h-4 mr-2" />
                Vocabulary
              </Button>
              
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowTranslations(!showTranslations)}
                className="text-emerald-600 border-emerald-200 hover:bg-emerald-50"
              >
                <Languages className="w-4 h-4 mr-2" />
                Translations
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Lesson Navigation */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-gray-800">
              {lesson.title}
            </h2>
            
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                disabled={currentBlockIndex === 0}
                onClick={() => setCurrentBlockIndex(prev => Math.max(0, prev - 1))}
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              
              <span className="text-sm font-medium text-gray-600">
                {currentBlockIndex + 1} / {lesson.content.blocks.length}
              </span>
              
              <Button
                variant="outline"
                size="sm"
                disabled={currentBlockIndex === lesson.content.blocks.length - 1}
                onClick={() => setCurrentBlockIndex(prev => Math.min(lesson.content.blocks.length - 1, prev + 1))}
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
          
          {lesson.description && (
            <p className="text-gray-600 mb-6">{lesson.description}</p>
          )}
        </div>

        {/* Content Blocks */}
        <div className="space-y-6">
          {lesson.content.blocks.map((block, index) => 
            renderContentBlock(block, index)
          )}
        </div>

        {/* Completion Section */}
        {progress >= 100 && (
          <div className="mt-12 text-center">
            <div className="bg-gradient-to-r from-emerald-500 to-teal-500 rounded-lg p-8 text-white">
              <Trophy className="w-12 h-12 mx-auto mb-4" />
              <h3 className="text-2xl font-bold mb-2">Lesson Complete!</h3>
              <p className="text-emerald-100 mb-6">
                Congratulations! You've successfully completed this lesson.
              </p>
              
              <div className="flex justify-center space-x-4">
                <Button
                  variant="secondary"
                  onClick={() => navigate(`/courses/${courseId}`)}
                >
                  <BookOpen className="w-4 h-4 mr-2" />
                  Back to Course
                </Button>
                
                <Button
                  variant="secondary"
                  onClick={() => {
                    setCurrentBlockIndex(0);
                    setCompletedBlocks([]);
                  }}
                >
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Review Lesson
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Vocabulary Panel */}
      {showVocabulary && (
        <div className="fixed inset-y-0 right-0 w-80 bg-white shadow-xl border-l border-gray-200 z-50">
          <div className="p-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-800">Vocabulary</h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowVocabulary(false)}
              >
                ×
              </Button>
            </div>
          </div>
          
          <div className="p-4 overflow-y-auto">
            <div className="space-y-3">
              {/* Extract vocabulary from all blocks */}
              {lesson.content.blocks.flatMap(block => 
                block.content.vocabulary || []
              ).map((word, idx) => (
                <div key={idx} className="p-3 bg-gray-50 rounded-lg">
                  <div className="font-medium text-gray-800">{word}</div>
                  <div className="text-sm text-gray-600 mt-1">
                    Click to see definition
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Translations Panel */}
      {showTranslations && (
        <div className="fixed inset-y-0 right-0 w-80 bg-white shadow-xl border-l border-gray-200 z-50">
          <div className="p-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-800">Translations</h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowTranslations(false)}
              >
                ×
              </Button>
            </div>
          </div>
          
          <div className="p-4">
            <p className="text-sm text-gray-600">
              Select text in the lesson to see translations
            </p>
          </div>
        </div>
      )}
    </div>
  );
}