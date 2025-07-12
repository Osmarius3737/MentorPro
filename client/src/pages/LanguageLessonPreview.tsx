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
  Target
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

const LanguageLessonPreview = () => {
  const [match, params] = useRoute('/lessons/:lessonId');
  const [, navigate] = useLocation();
  const lessonId = match ? parseInt(params.lessonId) : null;
  const { toast } = useToast();
  const { user, isAuthenticated } = useAuth();
  
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentBlockIndex, setCurrentBlockIndex] = useState(0);
  const [completedBlocks, setCompletedBlocks] = useState<Set<number>>(new Set());
  const [showComicDetails, setShowComicDetails] = useState(false);

  useEffect(() => {
    if (lessonId) {
      fetchLessonData();
    }
  }, [lessonId]);

  const fetchLessonData = async () => {
    try {
      setLoading(true);
      
      // Fetch lesson data
      const lessonResponse = await fetch(`/api/lessons/${lessonId}`);
      if (!lessonResponse.ok) {
        throw new Error('Failed to fetch lesson');
      }
      const lessonData = await lessonResponse.json();
      setLesson(lessonData);

      // Fetch course data
      const courseResponse = await fetch(`/api/courses/${lessonData.courseId}`);
      if (!courseResponse.ok) {
        throw new Error('Failed to fetch course');
      }
      const courseData = await courseResponse.json();
      setCourse(courseData);

    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleMarkComplete = () => {
    const newCompleted = new Set(completedBlocks);
    newCompleted.add(currentBlockIndex);
    setCompletedBlocks(newCompleted);
    
    if (currentBlockIndex < (lesson?.content.blocks.length || 0) - 1) {
      setCurrentBlockIndex(currentBlockIndex + 1);
    }
    
    toast({
      title: "Progress saved",
      description: "Great work! Keep learning.",
    });
  };

  const handleNextBlock = () => {
    if (lesson && currentBlockIndex < lesson.content.blocks.length - 1) {
      setCurrentBlockIndex(currentBlockIndex + 1);
    }
  };

  const handlePrevBlock = () => {
    if (currentBlockIndex > 0) {
      setCurrentBlockIndex(currentBlockIndex - 1);
    }
  };

  const renderComicStrip = (block: ContentBlock) => {
    const comicData = block.content;
    
    if (!comicData || !comicData.panels) {
      return (
        <div className="bg-gradient-to-br from-purple-50 to-pink-50 border border-purple-200 rounded-lg p-8 text-center">
          <Layers className="h-12 w-12 text-purple-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-purple-800 mb-2">Comic Strip Loading</h3>
          <p className="text-purple-600">Comic content will appear here</p>
        </div>
      );
    }

    return (
      <div className="space-y-6">
        {/* Enhanced Comic Header */}
        <div className="bg-gradient-to-r from-purple-500 to-pink-600 rounded-lg p-4 text-white">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <Layers className="h-6 w-6" />
              <div>
                <h3 className="font-bold text-lg">{block.title}</h3>
                <p className="text-purple-100 text-sm">
                  {comicData.interactionMode === 'quiz' ? '🧩 Interactive Quiz Comic' :
                   comicData.interactionMode === 'vocabulary' ? '📚 Vocabulary Learning Comic' :
                   comicData.interactionMode === 'fill-blank' ? '✏️ Fill-in-the-Blank Comic' :
                   comicData.interactionMode === 'pronunciation' ? '🗣️ Pronunciation Practice Comic' :
                   comicData.interactionMode === 'translation' ? '🔄 Translation Practice Comic' :
                   '📖 Interactive Story Comic'}
                </p>
              </div>
            </div>
            <Badge variant="secondary" className="bg-white/20 text-white border-white/30">
              {comicData.panels?.length || 4} Panels
            </Badge>
          </div>
          
          {/* Learning Objectives */}
          {comicData.learningObjectives && (
            <div className="bg-white/10 rounded-lg p-3 mb-3">
              <p className="text-sm font-medium mb-1">Learning Goals:</p>
              <p className="text-sm text-purple-100">{comicData.learningObjectives}</p>
            </div>
          )}
          
          {/* Key Vocabulary */}
          {comicData.keyWords && comicData.keyWords.length > 0 && (
            <div className="bg-white/10 rounded-lg p-3">
              <p className="text-sm font-medium mb-2">Key Vocabulary:</p>
              <div className="flex flex-wrap gap-2">
                {comicData.keyWords.map((word: string, idx: number) => (
                  <Badge key={idx} variant="secondary" className="bg-white/20 text-white border-white/30 text-xs">
                    {word}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Comic Panels Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {comicData.panels?.map((panel: any, index: number) => (
            <Card key={index} className="bg-white border-2 border-purple-200 shadow-lg hover:shadow-xl transition-all duration-300">
              <CardContent className="p-4">
                <div className="space-y-3">
                  {/* Panel Number */}
                  <div className="flex items-center justify-between">
                    <Badge variant="outline" className="bg-purple-100 text-purple-700 border-purple-300">
                      Panel {index + 1}
                    </Badge>
                    {panel.imageUrl && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          // Regenerate image functionality
                          toast({
                            title: "Refreshing image",
                            description: "Generating new artwork for this panel...",
                          });
                        }}
                      >
                        <RefreshCw className="h-4 w-4 mr-1" />
                        Refresh
                      </Button>
                    )}
                  </div>

                  {/* Comic Image */}
                  <div className="aspect-square bg-gradient-to-br from-purple-50 to-pink-50 rounded-lg border-2 border-dashed border-purple-300 flex items-center justify-center overflow-hidden">
                    {panel.imageUrl ? (
                      <img 
                        src={panel.imageUrl} 
                        alt={`Comic panel ${index + 1}`}
                        className="w-full h-full object-cover rounded-lg"
                        onError={(e) => {
                          // Fallback if image fails to load
                          e.currentTarget.style.display = 'none';
                          e.currentTarget.nextElementSibling?.classList.remove('hidden');
                        }}
                      />
                    ) : null}
                    <div className={`text-center p-4 ${panel.imageUrl ? 'hidden' : ''}`}>
                      <Image className="h-12 w-12 text-purple-400 mx-auto mb-2" />
                      <p className="text-sm text-purple-600">Generating comic artwork...</p>
                    </div>
                  </div>

                  {/* Enhanced Interactive Panel Content */}
                  <div className="space-y-3">
                    {panel.description && (
                      <div className="bg-purple-50 border border-purple-200 rounded-lg p-3">
                        <p className="text-sm text-purple-800 font-medium">Scene:</p>
                        <p className="text-purple-700">{panel.description}</p>
                      </div>
                    )}
                    
                    {panel.dialogue && (
                      <div className="bg-gradient-to-r from-pink-50 to-purple-50 border border-pink-200 rounded-lg p-3 relative">
                        <div className="flex items-start justify-between mb-2">
                          <MessageCircle className="h-4 w-4 text-pink-600 mt-0.5" />
                          <div className="flex items-center gap-1">
                            {comicData.interactionMode === 'pronunciation' && (
                              <Button size="sm" variant="outline" className="h-6 w-6 p-0">
                                <Volume2 className="w-3 h-3" />
                              </Button>
                            )}
                            {comicData.interactionMode === 'vocabulary' && (
                              <Button size="sm" variant="outline" className="h-6 w-6 p-0">
                                <BookOpen className="w-3 h-3" />
                              </Button>
                            )}
                          </div>
                        </div>
                        
                        {comicData.interactionMode === 'fill-blank' ? (
                          <div className="space-y-2">
                            <p className="text-sm text-pink-800 font-medium">Complete the dialogue:</p>
                            <div className="flex flex-wrap gap-1 items-center">
                              {panel.dialogue.split(' ').map((word: string, wordIdx: number) => (
                                wordIdx % 4 === 0 && wordIdx > 0 ? (
                                  <input 
                                    key={wordIdx}
                                    type="text" 
                                    className="inline-block w-16 h-6 text-xs border border-pink-300 rounded px-1 mx-1"
                                    placeholder="___"
                                  />
                                ) : (
                                  <span key={wordIdx} className="text-pink-800">{word} </span>
                                )
                              ))}
                            </div>
                          </div>
                        ) : comicData.interactionMode === 'quiz' ? (
                          <div className="space-y-3">
                            <p className="text-pink-800 font-medium italic">"{panel.dialogue}"</p>
                            <div className="space-y-2">
                              <p className="text-sm text-pink-700 font-medium">What happens next?</p>
                              <div className="space-y-1">
                                <Button variant="outline" size="sm" className="w-full justify-start text-xs">
                                  A) Character responds positively
                                </Button>
                                <Button variant="outline" size="sm" className="w-full justify-start text-xs">
                                  B) Character asks a question
                                </Button>
                                <Button variant="outline" size="sm" className="w-full justify-start text-xs">
                                  C) Character changes the topic
                                </Button>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-2">
                            <p className="text-pink-800 font-medium italic">"{panel.dialogue}"</p>
                            {comicData.interactionMode === 'translation' && panel.translation && (
                              <details className="group">
                                <summary className="text-sm text-pink-600 cursor-pointer hover:text-pink-800 transition-colors">
                                  Click to reveal translation
                                </summary>
                                <p className="text-sm text-pink-700 italic mt-1 pl-4 border-l-2 border-pink-300">
                                  {panel.translation}
                                </p>
                              </details>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                    
                    {/* Interactive Panel Features */}
                    {panel.keyWords && panel.keyWords.length > 0 && (
                      <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3">
                        <p className="text-sm font-medium text-emerald-800 mb-2">Key Words:</p>
                        <div className="flex flex-wrap gap-1">
                          {panel.keyWords.map((word: string, wordIdx: number) => (
                            <Button
                              key={wordIdx}
                              variant="outline"
                              size="sm"
                              className="h-6 text-xs bg-emerald-100 text-emerald-700 border-emerald-300 hover:bg-emerald-200"
                              onClick={() => {
                                toast({
                                  title: `Definition: ${word}`,
                                  description: `Click to learn more about "${word}"`,
                                });
                              }}
                            >
                              {word}
                            </Button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Interaction Hint */}
                    {panel.interactionHint && (
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-2">
                        <p className="text-xs text-blue-700 italic">💡 {panel.interactionHint}</p>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          )) || (
            // Default panels if none exist
            Array.from({ length: 4 }, (_, index) => (
              <Card key={index} className="bg-white border-2 border-purple-200 shadow-lg">
                <CardContent className="p-4">
                  <div className="space-y-3">
                    <Badge variant="outline" className="bg-purple-100 text-purple-700 border-purple-300">
                      Panel {index + 1}
                    </Badge>
                    <div className="aspect-square bg-gradient-to-br from-purple-50 to-pink-50 rounded-lg border-2 border-dashed border-purple-300 flex items-center justify-center">
                      <div className="text-center">
                        <Image className="h-8 w-8 text-purple-400 mx-auto mb-2" />
                        <p className="text-xs text-purple-600">Comic panel {index + 1}</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>

        {/* Comic Story Context */}
        {comicData.story && (
          <Card className="bg-gradient-to-r from-purple-50 to-pink-50 border-purple-200">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <BookOpen className="h-5 w-5 text-purple-600 mt-1" />
                <div>
                  <h4 className="font-semibold text-purple-800 mb-2">Story Context</h4>
                  <p className="text-purple-700 text-sm">{comicData.story}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Learning Points */}
        {comicData.learningPoints && (
          <Card className="bg-gradient-to-r from-emerald-50 to-teal-50 border-emerald-200">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <Brain className="h-5 w-5 text-emerald-600 mt-1" />
                <div>
                  <h4 className="font-semibold text-emerald-800 mb-2">Language Learning Points</h4>
                  <ul className="space-y-1">
                    {comicData.learningPoints.map((point: string, index: number) => (
                      <li key={index} className="text-emerald-700 text-sm flex items-start gap-2">
                        <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full mt-2"></span>
                        {point}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    );
  };

  const renderContentBlock = (block: ContentBlock) => {
    switch (block.type) {
      case 'comic-strip':
        return renderComicStrip(block);
      
      case 'text-content':
        return (
          <Card className="bg-white border-emerald-200 shadow-lg">
            <CardContent className="p-6">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <FileText className="h-5 w-5 text-emerald-600" />
                  <h3 className="font-semibold text-emerald-800">{block.title}</h3>
                </div>
                <div className="prose prose-emerald max-w-none">
                  <p className="text-gray-700 leading-relaxed">
                    {typeof block.content === 'string' ? block.content : 'Text content will appear here'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        );

      case 'video-ci':
        return (
          <Card className="bg-white border-emerald-200 shadow-lg">
            <CardContent className="p-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Video className="h-5 w-5 text-emerald-600" />
                    <h3 className="font-semibold text-emerald-800">{block.title}</h3>
                  </div>
                  <Badge variant="outline" className="bg-emerald-100 text-emerald-700 border-emerald-300">
                    {block.content?.duration || '90 seconds'}
                  </Badge>
                </div>

                {block.content?.script || block.content?.type === 'video-ci-comprehensive' ? (
                  <div className="space-y-4">
                    {/* Video Header */}
                    <div className="bg-gradient-to-r from-emerald-50 to-cyan-50 border border-emerald-200 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="font-semibold text-gray-800">{block.content.title}</h4>
                        <div className="flex items-center gap-2">
                          <Badge variant="secondary" className="text-xs">
                            {block.content.level || 'A2'}
                          </Badge>
                          <Button variant="outline" size="sm">
                            <PlayCircle className="h-4 w-4 mr-1" />
                            Play Video
                          </Button>
                        </div>
                      </div>
                      
                      
                      {/* Learning Details */}
                      <div className="grid grid-cols-2 gap-4 mb-3">
                        <div>
                          <p className="text-xs font-medium text-gray-600 mb-1">
                            {block.content?.type === 'video-ci-comprehensive' ? 'Theme' : 'Grammar Focus'}
                          </p>
                          <p className="text-xs text-gray-700">
                            {block.content?.type === 'video-ci-comprehensive' ? 
                              (block.content.theme || 'Educational video') : 
                              (block.content.grammar_focus || 'General conversation')}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs font-medium text-gray-600 mb-1">
                            {block.content?.type === 'video-ci-comprehensive' ? 'Video Style' : 'Avatar Style'}
                          </p>
                          <p className="text-xs text-gray-700">
                            {block.content?.type === 'video-ci-comprehensive' ? 
                              (block.content.videoStyle || 'Realistic') : 
                              (block.content.avatarStyle || 'Realistic')}
                          </p>
                        </div>
                      </div>

                      {/* Vocabulary */}
                      {block.content.vocabulary && block.content.vocabulary.length > 0 && (
                        <div className="mb-3">
                          <p className="text-xs font-medium text-gray-600 mb-2">Target Vocabulary</p>
                          <div className="flex flex-wrap gap-1">
                            {block.content.vocabulary.map((word: string, idx: number) => (
                              <Badge key={idx} variant="secondary" className="text-xs bg-emerald-100 text-emerald-700">
                                {word}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Video Player Area */}
                    <div className="aspect-video bg-gradient-to-br from-emerald-50 to-cyan-50 rounded-lg border-2 border-emerald-300 overflow-hidden">
                      {block.content?.finalVideoUrl || block.content?.videoUrl ? (
                        <video 
                          key={`${block.id}-${block.content.finalVideoUrl || block.content.videoUrl}`}
                          controls 
                          className="w-full h-full"
                          poster={block.content.thumbnailUrl}
                        >
                          <source src={`${block.content.finalVideoUrl || block.content.videoUrl}?v=${block.id}`} type="video/mp4" />
                          Your browser does not support the video tag.
                        </video>
                      ) : block.content?.videoStatus === 'pending' ? (
                        <div className="w-full h-full flex flex-col items-center justify-center text-emerald-600">
                          <div className="w-16 h-16 mb-3 border-4 border-emerald-300 border-t-emerald-600 rounded-full animate-spin"></div>
                          <p className="text-lg font-medium mb-2">Generating Video with Luma Labs</p>
                          <p className="text-sm text-center px-4">
                            AI is creating your educational video. This may take a few minutes...
                          </p>
                        </div>
                      ) : block.content?.videoStatus === 'failed' ? (
                        <div className="w-full h-full flex flex-col items-center justify-center text-red-600">
                          <AlertCircle className="w-16 h-16 mb-3 text-red-400" />
                          <p className="text-lg font-medium mb-2">Video Generation Failed</p>
                          <p className="text-sm text-center px-4">
                            Unable to generate video. The lesson content is still available.
                          </p>
                        </div>
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-emerald-600">
                          <PlayCircle className="w-16 h-16 mb-3 text-emerald-400" />
                          <h4 className="text-lg font-medium mb-2">AI-Generated CI Video</h4>
                          <p className="text-sm text-center px-4 mb-2">
                            {block.content?.sceneContext}
                          </p>
                          <p className="text-xs text-emerald-500 text-center px-4">
                            {block.content?.visualDescription}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Video Script or Scenes */}
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <h5 className="font-medium text-blue-800 mb-3 flex items-center gap-2">
                        <FileText className="h-4 w-4" />
                        {block.content?.type === 'video-ci-comprehensive' ? 'Video Scenes' : 'Video Script'}
                        {block.content?.audioUrl && (
                          <div className="ml-auto flex items-center gap-2">
                            <audio 
                              controls 
                              className="h-8 w-32"
                              preload="metadata"
                            >
                              <source src={block.content.audioUrl} type="audio/mpeg" />
                              Your browser does not support the audio element.
                            </audio>
                          </div>
                        )}
                      </h5>
                      
                      {block.content?.type === 'video-ci-comprehensive' && block.content?.scenes ? (
                        <div className="space-y-3">
                          {block.content.scenes.map((scene: any, index: number) => (
                            <div key={scene.id || index} className="bg-white rounded-lg p-3 border border-blue-200">
                              <div className="flex items-center justify-between mb-2">
                                <span className="font-medium text-blue-900">Scene {index + 1}</span>
                                <Badge variant="secondary" className="bg-blue-100 text-blue-800 text-xs">
                                  {scene.duration || '5'}s
                                </Badge>
                              </div>
                              {scene.dialogue && (
                                <p className="text-sm text-blue-800 mb-1">
                                  <strong>Dialogue:</strong> {scene.dialogue}
                                </p>
                              )}
                              {scene.visualContext && (
                                <p className="text-xs text-blue-600">
                                  <strong>Visual Context:</strong> {scene.visualContext}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-sm text-blue-700 leading-relaxed whitespace-pre-wrap">
                          {block.content?.script || 'Video script will appear here'}
                        </div>
                      )}
                    </div>

                    {/* Supporting Images */}
                    {block.content.supportingImages && block.content.supportingImages.length > 0 && (
                      <div className="bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-200 rounded-lg p-4">
                        <h5 className="font-medium text-purple-800 mb-3 flex items-center gap-2">
                          <Image className="h-4 w-4" />
                          Supporting Visuals
                        </h5>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                          {block.content.supportingImages.map((imageUrl: string, idx: number) => (
                            <div key={idx} className="relative group">
                              <img
                                src={imageUrl}
                                alt={`Supporting visual ${idx + 1}`}
                                className="w-full h-24 object-cover rounded-lg border border-purple-200 group-hover:border-purple-300 transition-colors cursor-pointer"
                                onClick={() => window.open(imageUrl, '_blank')}
                              />
                              <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 rounded-lg transition-opacity flex items-center justify-center">
                                <Eye className="h-5 w-5 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Learning Goals */}
                    {block.content.learningGoals && (
                      <div className="bg-gradient-to-r from-emerald-50 to-cyan-50 border border-emerald-200 rounded-lg p-4">
                        <h5 className="font-medium text-emerald-800 mb-2 flex items-center gap-2">
                          <Target className="h-4 w-4" />
                          Learning Objectives
                        </h5>
                        <p className="text-sm text-emerald-700">{block.content.learningGoals}</p>
                      </div>
                    )}

                    {/* Simplified Transcript */}
                    {block.content.transcript && block.content.transcript !== block.content.script && (
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <h5 className="font-medium text-blue-800 mb-3 flex items-center gap-2">
                          <FileText className="h-4 w-4" />
                          Simplified Transcript
                        </h5>
                        <p className="text-sm text-blue-700 leading-relaxed">
                          {block.content.transcript}
                        </p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="aspect-video bg-gradient-to-br from-emerald-50 to-cyan-50 rounded-lg border-2 border-dashed border-emerald-300 flex items-center justify-center">
                    <div className="text-center">
                      <Video className="h-12 w-12 text-emerald-400 mx-auto mb-2" />
                      <p className="text-emerald-600">Video CI Content</p>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        );

      case 'podcast-ci':
        return (
          <Card className="bg-white border-cyan-200 shadow-lg">
            <CardContent className="p-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Headphones className="h-5 w-5 text-cyan-600" />
                    <h3 className="font-semibold text-cyan-800">{block.title}</h3>
                  </div>
                  <Badge variant="outline" className="bg-cyan-100 text-cyan-700 border-cyan-300">
                    {block.content?.duration || '2-3 min'}
                  </Badge>
                </div>

                {block.content?.script ? (
                  <div className="space-y-4">
                    {/* Podcast Header */}
                    <div className="bg-gradient-to-r from-cyan-50 to-blue-50 border border-cyan-200 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="font-semibold text-gray-800">{block.content.title}</h4>
                        <div className="flex items-center gap-2">
                          <Badge variant="secondary" className="text-xs">
                            {block.content.level || 'A2'}
                          </Badge>
                          <Button variant="outline" size="sm">
                            <PlayCircle className="h-4 w-4 mr-1" />
                            Play
                          </Button>
                        </div>
                      </div>
                      
                      {/* Learning Details */}
                      <div className="grid grid-cols-2 gap-4 mb-3">
                        <div>
                          <p className="text-xs font-medium text-gray-600 mb-1">Grammar Focus</p>
                          <p className="text-xs text-gray-700">{block.content.grammar_focus}</p>
                        </div>
                        <div>
                          <p className="text-xs font-medium text-gray-600 mb-1">Repetition Strategy</p>
                          <p className="text-xs text-gray-700">{block.content.repetition_strategy}</p>
                        </div>
                      </div>

                      {/* Vocabulary */}
                      {block.content.vocabulary && block.content.vocabulary.length > 0 && (
                        <div>
                          <p className="text-xs font-medium text-gray-600 mb-2">Target Vocabulary</p>
                          <div className="flex flex-wrap gap-1">
                            {block.content.vocabulary.map((word: string, idx: number) => (
                              <Badge key={idx} variant="secondary" className="text-xs bg-cyan-100 text-cyan-700">
                                {word}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Podcast Script Display */}
                    <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <h5 className="font-medium text-gray-800 flex items-center gap-2">
                          <Mic className="h-4 w-4" />
                          Podcast Script
                        </h5>
                        <div className="flex items-center gap-2 text-sm text-gray-500">
                          <Clock className="h-4 w-4" />
                          <span>{block.content.duration}</span>
                        </div>
                      </div>
                      <div className="max-h-48 overflow-y-auto bg-white border border-gray-200 rounded p-3">
                        <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                          {block.content.script}
                        </p>
                      </div>
                      
                      {/* Audio Player for Generated Audio */}
                      {block.content.audioUrl && (
                        <div className="mt-3 bg-cyan-50 border border-cyan-200 rounded-lg p-3">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-medium text-cyan-800">🎧 Listen to Podcast</span>
                            <Badge variant="outline" className="bg-cyan-100 text-cyan-700 border-cyan-300 text-xs">
                              AI Generated
                            </Badge>
                          </div>
                          <audio controls className="w-full">
                            <source src={block.content.audioUrl} type="audio/mpeg" />
                            Your browser does not support the audio element.
                          </audio>
                        </div>
                      )}
                    </div>

                    {/* Simplified Transcript */}
                    {block.content.transcript && block.content.transcript !== block.content.script && (
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <h5 className="font-medium text-blue-800 mb-3 flex items-center gap-2">
                          <FileText className="h-4 w-4" />
                          Simplified Transcript
                        </h5>
                        <p className="text-sm text-blue-700 leading-relaxed">
                          {block.content.transcript}
                        </p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="aspect-video bg-gradient-to-br from-cyan-50 to-blue-50 rounded-lg border-2 border-dashed border-cyan-300 flex items-center justify-center">
                    <div className="text-center">
                      <Headphones className="h-12 w-12 text-cyan-400 mx-auto mb-2" />
                      <p className="text-cyan-600">Podcast CI Content</p>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        );



      case 'picture-talk':
        return (
          <Card className="bg-white border-purple-200 shadow-lg">
            <CardContent className="p-6">
              <div className="space-y-4">
                {/* Header */}
                <div className="bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold text-purple-800 flex items-center gap-2">
                      <MessageCircle className="h-5 w-5" />
                      {block.title}
                    </h3>
                    <div className="flex items-center gap-2">
                      {block.content?.level && (
                        <Badge variant="secondary" className="bg-purple-100 text-purple-800 text-xs">
                          {block.content.level}
                        </Badge>
                      )}
                      {block.content?.mode && (
                        <Badge variant="secondary" className="bg-pink-100 text-pink-800 text-xs">
                          {block.content.mode === 'describe' ? 'Describe' :
                           block.content.mode === 'qa' ? 'Q&A' :
                           block.content.mode === 'story' ? 'Story' : 'Free Talk'}
                        </Badge>
                      )}
                    </div>
                  </div>

                  {/* Learning Details */}
                  <div className="grid grid-cols-2 gap-4 mb-3">
                    <div>
                      <p className="text-xs font-medium text-gray-600 mb-1">Focus Area</p>
                      <p className="text-xs text-gray-700">{block.content?.focusArea || 'Vocabulary'}</p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-gray-600 mb-1">Teaching Style</p>
                      <p className="text-xs text-gray-700">{block.content?.interactionStyle || 'Encouraging'}</p>
                    </div>
                  </div>

                  {/* Vocabulary */}
                  {block.content?.vocabulary && block.content.vocabulary.length > 0 && (
                    <div>
                      <p className="text-xs font-medium text-gray-600 mb-2">Target Vocabulary</p>
                      <div className="flex flex-wrap gap-1">
                        {block.content.vocabulary.map((word: string, idx: number) => (
                          <Badge key={idx} variant="secondary" className="text-xs bg-purple-100 text-purple-700">
                            {word}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Picture Display */}
                <div className="bg-gradient-to-br from-purple-50 to-pink-50 border border-purple-200 rounded-lg p-4">
                  {block.content?.imageUrl ? (
                    <div className="text-center">
                      <img
                        src={block.content.imageUrl}
                        alt={block.content.title || 'Picture Talk Image'}
                        className="w-full max-w-md mx-auto rounded-lg shadow-md border border-purple-200"
                      />
                      <p className="text-xs text-purple-600 mt-2">
                        {block.content.imagePrompt || 'AI-generated educational image'}
                      </p>
                    </div>
                  ) : (
                    <div className="aspect-video bg-gradient-to-br from-purple-100 to-pink-100 rounded-lg border-2 border-dashed border-purple-300 flex items-center justify-center">
                      <div className="text-center">
                        <Image className="h-12 w-12 text-purple-400 mx-auto mb-2" />
                        <p className="text-purple-600">Picture Talk Image</p>
                        <p className="text-xs text-purple-500 mt-1">Image will appear here</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Conversation Preview */}
                {block.content?.conversation && block.content.conversation.length > 0 && (
                  <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                    <h4 className="font-medium text-purple-900 mb-3 flex items-center gap-2">
                      <MessageCircle className="h-4 w-4" />
                      Conversation Preview
                    </h4>
                    <div className="space-y-2 max-h-40 overflow-y-auto">
                      {block.content.conversation.slice(0, 3).map((message: any, index: number) => (
                        <div key={index} className="text-sm">
                          <span className={`font-medium ${message.role === 'ai' ? 'text-purple-700' : 'text-blue-700'}`}>
                            {message.role === 'ai' ? 'AI: ' : 'User: '}
                          </span>
                          <span className="text-gray-800">{message.content}</span>
                        </div>
                      ))}
                      {block.content.conversation.length > 3 && (
                        <p className="text-xs text-gray-500 italic">
                          ...and {block.content.conversation.length - 3} more messages
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* Audio Player */}
                {block.content?.audioUrl && (
                  <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                    <h4 className="font-medium text-purple-900 mb-3 flex items-center gap-2">
                      <Volume2 className="h-4 w-4" />
                      Audio Pronunciation
                    </h4>
                    <audio controls className="w-full">
                      <source src={block.content.audioUrl} type="audio/mpeg" />
                      Your browser does not support the audio element.
                    </audio>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        );

      default:
        return (
          <Card className="bg-white border-gray-200 shadow-lg">
            <CardContent className="p-6">
              <div className="text-center">
                <BookOpen className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                <h3 className="font-semibold text-gray-800 mb-2">{block.title}</h3>
                <p className="text-gray-600">Content block ({block.type})</p>
              </div>
            </CardContent>
          </Card>
        );
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
        <div className="max-w-6xl mx-auto p-4 sm:p-6">
          <div className="animate-pulse">
            <div className="h-8 bg-emerald-200 rounded-xl w-1/3 mb-4"></div>
            <div className="h-12 bg-teal-200 rounded-xl w-2/3 mb-8"></div>
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              <div className="h-[400px] bg-emerald-100 rounded-xl"></div>
              <div className="lg:col-span-3 h-[600px] bg-teal-100 rounded-xl"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !lesson) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
        <div className="max-w-6xl mx-auto p-4 sm:p-6">
          <Card className="text-center p-8">
            <CardContent className="pt-6 flex flex-col items-center">
              <AlertCircle className="h-16 w-16 text-red-500 mb-4" />
              <h1 className="text-2xl font-bold mb-2">Lesson Not Found</h1>
              <p className="text-muted-foreground mb-6">
                The lesson you're looking for doesn't exist.
              </p>
              <Button asChild>
                <Link href="/courses">Back to Courses</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const currentBlock = lesson.content.blocks[currentBlockIndex];
  const progressPercentage = ((completedBlocks.size / lesson.content.blocks.length) * 100);

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
      <div className="max-w-7xl mx-auto p-4 sm:p-6">
        
        {/* Enhanced Header */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-6">
            <Button variant="outline" onClick={() => navigate(`/courses/${course?.id}`)} className="hover:bg-emerald-50">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Course
            </Button>
            <div className="flex items-center gap-2">
              <Languages className="h-5 w-5 text-emerald-600" />
              <span className="text-sm text-emerald-700 font-medium">{course?.title}</span>
            </div>
          </div>
          
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-emerald-100">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h1 className="text-4xl font-bold text-gray-900 mb-3">{lesson.title}</h1>
                <div className="flex items-center gap-4 text-sm text-gray-600">
                  <div className="flex items-center gap-2">
                    <BookOpen className="h-4 w-4" />
                    <span>Interactive Lesson</span>
                  </div>
                  <span>•</span>
                  <div className="flex items-center gap-2">
                    <Trophy className="h-4 w-4" />
                    <span>{completedBlocks.size} / {lesson.content.blocks.length} completed</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Badge variant="secondary" className="bg-emerald-100 text-emerald-800 px-3 py-1">
                  {course?.lessonTheme === 'language-learning' ? 'Language Learning' : 'Standard'}
                </Badge>
                <Button className="bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700">
                  <Zap className="h-4 w-4 mr-2" />
                  AI Assistant
                </Button>
              </div>
            </div>
            
            {/* Enhanced Progress Bar */}
            <div className="mt-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">Progress</span>
                <span className="text-sm text-gray-600">{Math.round(progressPercentage)}%</span>
              </div>
              <Progress value={progressPercentage} className="h-2 bg-emerald-100">
                <div 
                  className="h-full bg-gradient-to-r from-emerald-500 to-teal-600 rounded-full transition-all duration-500"
                  style={{ width: `${progressPercentage}%` }}
                />
              </Progress>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          
          {/* Enhanced Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            
            {/* Lesson Overview Card */}
            <Card className="bg-white border-emerald-200 shadow-lg">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <BookOpen className="h-5 w-5 text-emerald-600" />
                  Lesson Overview
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-emerald-50 rounded-lg p-3 text-center">
                    <div className="text-2xl font-bold text-emerald-600">{lesson.content.blocks.length}</div>
                    <div className="text-xs text-emerald-700">Content Blocks</div>
                  </div>
                  <div className="bg-teal-50 rounded-lg p-3 text-center">
                    <div className="text-2xl font-bold text-teal-600">{completedBlocks.size}</div>
                    <div className="text-xs text-teal-700">Completed</div>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Progress</span>
                    <span className="font-semibold text-emerald-600">{Math.round(progressPercentage)}%</span>
                  </div>
                  <Progress value={progressPercentage} className="h-2 bg-emerald-100" />
                </div>
                
                <Button 
                  onClick={handleMarkComplete}
                  className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700"
                  disabled={completedBlocks.size === lesson.content.blocks.length}
                >
                  <CheckCircle2 className="h-4 w-4 mr-2" />
                  {completedBlocks.size === lesson.content.blocks.length ? 'Completed!' : 'Mark Complete'}
                </Button>
              </CardContent>
            </Card>
            
            {/* Content Navigation Card */}
            <Card className="bg-white border-emerald-200 shadow-lg">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Layers className="h-5 w-5 text-emerald-600" />
                  Content Navigation
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {lesson.content.blocks.map((block, index) => (
                  <div
                    key={block.id}
                    className={`flex items-center gap-3 p-3 rounded-lg transition-all cursor-pointer ${
                      currentBlockIndex === index 
                        ? 'bg-emerald-100 border-2 border-emerald-300' 
                        : 'bg-gray-50 hover:bg-emerald-50 border border-gray-200'
                    }`}
                    onClick={() => setCurrentBlockIndex(index)}
                  >
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                      completedBlocks.has(index) 
                        ? 'bg-emerald-500 text-white' 
                        : currentBlockIndex === index 
                        ? 'bg-emerald-200 text-emerald-800' 
                        : 'bg-gray-200 text-gray-600'
                    }`}>
                      {completedBlocks.has(index) ? '✓' : index + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-gray-900 truncate">{block.title}</div>
                      <div className="text-xs text-gray-500 capitalize">{block.type.replace('-', ' ')}</div>
                    </div>
                    {currentBlockIndex === index && (
                      <ChevronRight className="h-4 w-4 text-emerald-600" />
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>
            
            {/* Lesson Progress */}
            <Card className="bg-white/90 backdrop-blur-sm border-emerald-200 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-emerald-800">
                  <Trophy className="h-5 w-5" />
                  Lesson Progress
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-medium text-gray-800 mb-2">{lesson.title}</h4>
                  <p className="text-sm text-gray-600">Persian</p>
                </div>
                
                <Separator />
                
                <div>
                  <h4 className="font-medium text-gray-800 mb-3">CORE LEARNING MATERIAL</h4>
                  <div className="space-y-2">
                    {lesson.content.blocks.map((block, index) => (
                      <div 
                        key={block.id}
                        className={`p-3 rounded-lg cursor-pointer transition-all ${
                          index === currentBlockIndex 
                            ? 'bg-emerald-100 border border-emerald-300' 
                            : completedBlocks.has(index)
                            ? 'bg-green-50 border border-green-200'
                            : 'bg-gray-50 hover:bg-gray-100'
                        }`}
                        onClick={() => setCurrentBlockIndex(index)}
                      >
                        <div className="flex items-center gap-3">
                          {completedBlocks.has(index) ? (
                            <CheckCircle2 className="h-4 w-4 text-green-600" />
                          ) : index === currentBlockIndex ? (
                            <PlayCircle className="h-4 w-4 text-emerald-600" />
                          ) : (
                            <div className="w-4 h-4 border-2 border-gray-300 rounded-full" />
                          )}
                          <div className="flex-1">
                            <p className="font-medium text-sm text-gray-800">{block.title}</p>
                            <p className="text-xs text-gray-500 capitalize">{block.type.replace('-', ' ')}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                
                <Separator />
                
                <div>
                  <h4 className="font-medium text-gray-800 mb-2">PROGRESS</h4>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Clock className="h-4 w-4" />
                      <span>~12 min • +30 XP</span>
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Progress</span>
                        <span className="font-medium">{Math.round(progressPercentage)}% completed</span>
                      </div>
                      <Progress value={progressPercentage} className="h-2" />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            <Card className="bg-white/90 backdrop-blur-sm border-gray-200 shadow-lg">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-xl font-bold text-gray-900">{currentBlock?.title || 'Introduction'}</CardTitle>
                    <p className="text-sm text-gray-600">Section 1 of 1</p>
                  </div>
                  {currentBlock?.type === 'comic-strip' && (
                    <Badge variant="outline" className="bg-purple-100 text-purple-700 border-purple-300">
                      comic strip
                    </Badge>
                  )}
                </div>
              </CardHeader>
              
              <CardContent className="space-y-6">
                {/* AI Helper Tip */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <Info className="h-5 w-5 text-blue-600 mt-0.5" />
                    <div>
                      <p className="text-sm text-blue-800">
                        <span className="font-medium">Select any text and press</span> 
                        <kbd className="ml-1 px-2 py-1 bg-blue-200 rounded text-xs">Ctrl+E</kbd>
                        <span className="ml-1">for AI explanations</span>
                      </p>
                    </div>
                  </div>
                </div>

                {/* Content Block */}
                <div className="space-y-6">
                  {currentBlock ? renderContentBlock(currentBlock) : (
                    <Card className="bg-white border-gray-200">
                      <CardContent className="p-8 text-center">
                        <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                        <h3 className="text-lg font-semibold text-gray-800 mb-2">Welcome to the Lesson</h3>
                        <p className="text-gray-600">Select a content block from the sidebar to begin learning.</p>
                      </CardContent>
                    </Card>
                  )}
                </div>

                {/* Navigation */}
                <div className="flex items-center justify-between pt-6 border-t">
                  <Button 
                    variant="outline" 
                    onClick={handlePrevBlock}
                    disabled={currentBlockIndex === 0}
                  >
                    <ChevronLeft className="h-4 w-4 mr-2" />
                    Previous Section
                  </Button>

                  <div className="flex items-center gap-3">
                    <Button 
                      variant="outline"
                      onClick={handleMarkComplete}
                      disabled={completedBlocks.has(currentBlockIndex)}
                    >
                      <CheckCircle2 className="h-4 w-4 mr-2" />
                      Mark Complete
                    </Button>

                    <Button 
                      className="bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700"
                      onClick={handleNextBlock}
                      disabled={currentBlockIndex >= lesson.content.blocks.length - 1}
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
    </div>
  );
};

export default LanguageLessonPreview;