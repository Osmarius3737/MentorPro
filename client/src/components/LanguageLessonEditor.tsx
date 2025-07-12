import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { VideoCIContentBlock } from './VideoCIContentBlock';
import VideoCIComprehensiveGenerator from './VideoCIComprehensiveGenerator';
import { PictureTalkContentBlock } from './PictureTalkContentBlock';
import { 
  ArrowLeft, 
  Eye, 
  Save, 
  Share2,
  Bot,
  ChevronDown,
  ChevronUp,
  Wand2,
  Settings,
  Type,
  MessageCircle,
  Gamepad2,
  BookOpen,
  Music,
  Video,
  FileText,
  Zap,
  Brain,
  Globe,
  Users,
  Target,
  PlusCircle,
  Sparkles,
  Upload,
  Trash2,
  X,
  Layers,
  RefreshCw,
  Volume2,
  Search,
  RotateCcw,
  HelpCircle,
  CheckCircle,
  PlayCircle,
  PenTool,
  Trophy,
  MapPin,
  AlertCircle
} from 'lucide-react';

interface ContentBlock {
  id: string;
  type: string;
  title: string;
  content: any;
}

interface LanguageLessonEditorProps {
  courseId: number;
  lessonId?: number;
  lesson?: any;
  onSave: (lesson: any) => void;
  onCancel: () => void;
}

const CONTENT_BLOCKS = [
  // Input Blocks - Comprehensible Input Core
  {
    id: 'video-ci',
    title: 'Video CI',
    description: 'Short video with subtitles',
    icon: Video,
    color: 'bg-emerald-500',
    category: 'Input Blocks'
  },

  {
    id: 'podcast-ci',
    title: 'Podcast CI',
    description: 'Audio with synced transcript',
    icon: Music,
    color: 'bg-cyan-500',
    category: 'Input Blocks'
  },
  {
    id: 'picture-talk',
    title: 'Picture Talk',
    description: 'Image with guided narrative',
    icon: CheckCircle,
    color: 'bg-purple-500',
    category: 'Input Blocks'
  },
  {
    id: 'text-content',
    title: 'Text Content',
    description: 'Add normal text content',
    icon: FileText,
    color: 'bg-teal-600',
    category: 'Input Blocks'
  },

  {
    id: 'comic-strip',
    title: 'Comic Strip',
    description: 'Interactive comic for storytelling',
    icon: Layers,
    color: 'bg-purple-500',
    category: 'Input Blocks'
  },
  // Practice Blocks - Input-to-Output Transition
  {
    id: 'flashcards',
    title: 'Flashcards',
    description: 'Bilingual card pairs with SRS',
    icon: Zap,
    color: 'bg-emerald-600',
    category: 'Practice Blocks'
  },
  {
    id: 'adaptive-quiz',
    title: 'Adaptive Quiz',
    description: 'Smart quiz adjusting difficulty',
    icon: Brain,
    color: 'bg-cyan-600',
    category: 'Practice Blocks'
  },
  {
    id: 'shadowing-practice',
    title: 'Shadowing Practice',
    description: 'Repeat phrases after native audio',
    icon: MessageCircle,
    color: 'bg-green-600',
    category: 'Practice Blocks'
  },
  {
    id: 'dictation', 
    title: 'Dictation',
    description: 'Type what you hear from audio',
    icon: Type,
    color: 'bg-teal-700',
    category: 'Practice Blocks'
  },
  {
    id: 'rephrase-builder',
    title: 'Rephrase Builder',
    description: 'Paraphrase using taught structures',
    icon: Settings,
    color: 'bg-emerald-700',
    category: 'Practice Blocks'
  }
];

const AI_GENERATORS = [
  {
    id: 'flashcard',
    title: 'Flashcard Generator',
    description: 'Interactive question-answer card pairs',
    selected: true
  },
  {
    id: 'quiz',
    title: 'Quiz Generator', 
    description: 'Multiple choice and short answer questions'
  },
  {
    id: 'text',
    title: 'Text Generator',
    description: 'Rich formatted text content'
  },
  {
    id: 'dialogue',
    title: 'Dialogue Generator',
    description: 'Conversational practice scenarios'
  }
];

export const LanguageLessonEditor: React.FC<LanguageLessonEditorProps> = ({
  courseId,
  lessonId,
  lesson,
  onSave,
  onCancel
}) => {
  const [lessonData, setLessonData] = useState({
    title: lesson?.title || '',
    description: lesson?.description || '',
    blocks: lesson?.content?.blocks || []
  });

  const [selectedGenerator, setSelectedGenerator] = useState('flashcard');
  const [aiTopic, setAiTopic] = useState('');
  const [numberOfCards, setNumberOfCards] = useState('5');
  const [difficultyLevel, setDifficultyLevel] = useState('Mixed Levels');
  const [showAdvancedOptions, setShowAdvancedOptions] = useState(false);
  const [selectedContentType, setSelectedContentType] = useState('');
  const [showLibraryCategories, setShowLibraryCategories] = useState({
    'Input Blocks': true,
    'Practice Blocks': false
  });
  const [showPreview, setShowPreview] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isGeneratingAudio, setIsGeneratingAudio] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState('english');
  const [selectedVoice, setSelectedVoice] = useState('auto');
  const [comicStyle, setComicStyle] = useState('cartoon');
  const [comicLayout, setComicLayout] = useState('2x2');
  const [comicTheme, setComicTheme] = useState('colorful');
  const [comicInteractionMode, setComicInteractionMode] = useState('story');
  const [comicEducationalFocus, setComicEducationalFocus] = useState('vocabulary');
  const [showVideoCIGenerator, setShowVideoCIGenerator] = useState(false);

  const { toast } = useToast();

  // Poll video generation status
  const pollVideoStatus = async (blockId: string, generationId: string) => {
    const checkStatus = async () => {
      try {
        const response = await fetch(`/api/ai/video-status/${generationId}`);
        if (response.ok) {
          const result = await response.json();
          
          if (result.status === 'completed' && result.videoUrl) {
            // Update block with completed video URL
            setLessonData(prev => ({
              ...prev,
              blocks: prev.blocks.map(block => 
                block.id === blockId 
                  ? { 
                      ...block, 
                      content: { 
                        ...block.content, 
                        videoUrl: result.videoUrl,
                        videoStatus: 'completed',
                        thumbnailUrl: result.thumbnailUrl
                      } 
                    }
                  : block
              )
            }));
            
            toast({
              title: "Video Generated!",
              description: "Your Video CI lesson now has a complete AI-generated video from Luma Labs!",
            });
          } else if (result.status === 'failed') {
            // Update block with failed status
            setLessonData(prev => ({
              ...prev,
              blocks: prev.blocks.map(block => 
                block.id === blockId 
                  ? { 
                      ...block, 
                      content: { 
                        ...block.content, 
                        videoStatus: 'failed'
                      } 
                    }
                  : block
              )
            }));
            
            toast({
              title: "Video Generation Failed",
              description: "Unable to generate video with Luma Labs. The lesson content is still available.",
              variant: "destructive"
            });
          } else {
            // Still pending, check again in 10 seconds
            setTimeout(checkStatus, 10000);
          }
        }
      } catch (error) {
        console.error('Video status check error:', error);
      }
    };

    // Start checking status
    checkStatus();
  };

  // Fetch full lesson data when editing an existing lesson
  useEffect(() => {
    const fetchLessonData = async () => {
      if (lessonId && lesson) {
        try {
          const response = await fetch(`/api/lessons/${lessonId}`);
          if (response.ok) {
            const fullLessonData = await response.json();
            console.log('Fetched full lesson data:', fullLessonData);
            setLessonData({
              title: fullLessonData.title || '',
              description: fullLessonData.description || '',
              blocks: fullLessonData.content?.blocks || []
            });
          }
        } catch (error) {
          console.error('Error fetching lesson data:', error);
        }
      }
    };

    fetchLessonData();
  }, [lessonId, lesson]);

  // Delete content block function
  const handleDeleteBlock = (blockId: string) => {
    setLessonData(prev => ({
      ...prev,
      blocks: prev.blocks.filter((block: ContentBlock) => block.id !== blockId)
    }));
    
    toast({
      title: "Block Deleted",
      description: "Content block has been removed from your lesson",
    });
  };

  // Regenerate comic images function
  const handleRegenerateComic = async (blockId: string) => {
    const block = lessonData.blocks.find((b: ContentBlock) => b.id === blockId);
    if (!block || block.type !== 'comic-strip') return;

    try {
      toast({
        title: "Regenerating Images",
        description: "Creating new images for your comic strip...",
      });

      // Find the comic content
      const comicContent = block.content;
      
      // Regenerate images for each panel
      const updatedPanels = await Promise.all(
        comicContent.panels.map(async (panel: any) => {
          const response = await fetch('/api/ai/generate-image', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              prompt: `Comic panel: ${panel.description}. Style: ${comicContent.style}. Theme: ${comicContent.theme}`,
              style: comicContent.style
            })
          });

          if (response.ok) {
            const result = await response.json();
            return { ...panel, imageUrl: result.imageUrl };
          }
          return panel;
        })
      );

      // Update the block with new images
      setLessonData(prev => ({
        ...prev,
        blocks: prev.blocks.map((b: ContentBlock) => 
          b.id === blockId 
            ? { ...b, content: { ...b.content, panels: updatedPanels } }
            : b
        )
      }));

      toast({
        title: "Images Regenerated",
        description: "Comic strip images have been updated successfully!",
      });

    } catch (error) {
      console.error('Error regenerating comic:', error);
      toast({
        title: "Error",
        description: "Failed to regenerate images. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleGenerateContent = async () => {
    if (!aiTopic.trim() || !selectedContentType) {
      toast({
        title: "Missing Information",
        description: "Please select a content type and enter a topic",
        variant: "destructive"
      });
      return;
    }

    setIsGenerating(true);

    try {
      let endpoint = '/api/ai/generate-lesson-content';
      let requestData: any = {
        topic: aiTopic,
        difficulty: difficultyLevel,
        type: selectedContentType,
        language: selectedLanguage
      };

      // Add comic-specific parameters
      if (selectedContentType === 'comic-strip') {
        requestData.comicStyle = comicStyle;
        requestData.comicLayout = comicLayout;
        requestData.comicTheme = comicTheme;
        requestData.comicInteractionMode = comicInteractionMode;
        requestData.comicEducationalFocus = comicEducationalFocus;
      }

      // Add specific parameters based on content type
      if (selectedContentType === 'flashcards') {
        requestData.count = parseInt(numberOfCards);
        requestData.preset = 'flashcard';
      } else if (selectedContentType === 'adaptive-quiz') {
        requestData.count = parseInt(numberOfCards);
        requestData.preset = 'quiz';
      } else if (selectedContentType === 'text-content') {
        requestData.preset = 'text';
        requestData.length = 'medium';
      } else if (selectedContentType === 'podcast-ci') {
        requestData.preset = 'podcast';
        requestData.duration = '2-3 minutes';
      } else if (selectedContentType === 'video-ci') {
        requestData.preset = 'video-ci';
        requestData.duration = '90 seconds';
        requestData.level = difficultyLevel;
        requestData.avatarStyle = 'realistic';
        requestData.sceneContext = 'Interactive language learning scenario';
      } else if (selectedContentType === 'picture-talk') {
        requestData.preset = 'picture-talk';
        requestData.mode = 'describe';
        requestData.level = difficultyLevel;
        requestData.focusArea = 'vocabulary';
        requestData.interactionStyle = 'encouraging';
      }

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestData)
      });

      if (response.ok) {
        const result = await response.json();
        let generatedContent;

        // Handle different response formats
        if (selectedContentType === 'flashcards' && result.flashcards) {
          generatedContent = result.flashcards;
        } else if (selectedContentType === 'adaptive-quiz' && result.quiz) {
          generatedContent = result.quiz;
        } else if (selectedContentType === 'text-content' && result.text) {
          generatedContent = result.text;
        } else if (selectedContentType === 'comic-strip') {
          generatedContent = {
            scenario: result.scenario || '',
            learningObjectives: result.learningObjectives || '',
            keyWords: result.keyWords || [],
            panels: result.panels || [],
            style: result.style || comicStyle,
            layout: result.layout || comicLayout,
            theme: result.theme || comicTheme,
            interactionMode: comicInteractionMode,
            educationalFocus: comicEducationalFocus
          };
        } else if (selectedContentType === 'video-ci') {
          generatedContent = {
            title: result.title || `${aiTopic} Video CI`,
            script: result.script || '',
            duration: result.duration || '90 seconds',
            vocabulary: result.vocabulary || [],
            grammar_focus: result.grammar_focus || 'Present tense',
            level: result.level || difficultyLevel,
            transcript: result.transcript || result.script,
            sceneContext: result.sceneContext || 'Interactive language learning scenario',
            avatarStyle: result.avatarStyle || 'realistic',
            visualDescription: result.visualDescription || 'Educational video with clear gestures and context',
            learningGoals: result.learningGoals || 'Comprehensible input with i+1 vocabulary acquisition',
            sceneElements: result.sceneElements || []
          };
        } else if (selectedContentType === 'podcast-ci') {
          generatedContent = {
            title: result.title || `${aiTopic} Podcast`,
            script: result.script || '',
            duration: result.duration || '2-3 minutes',
            vocabulary: result.vocabulary || [],
            grammar_focus: result.grammar_focus || 'Present tense',
            repetition_strategy: result.repetition_strategy || 'Natural repetition in context',
            level: result.level || difficultyLevel,
            transcript: result.transcript || result.script,
            type: 'podcast-ci'
          };
        } else if (selectedContentType === 'picture-talk') {
          generatedContent = {
            title: result.title || `${aiTopic} Picture Talk`,
            imageUrl: result.imageUrl || null,
            imagePrompt: result.imagePrompt || aiTopic,
            mode: result.mode || 'describe',
            language: selectedLanguage,
            level: result.level || difficultyLevel,
            focusArea: result.focusArea || 'vocabulary',
            interactionStyle: result.interactionStyle || 'encouraging',
            conversation: result.conversation || [],
            vocabulary: result.vocabulary || [],
            summary: result.summary || '',
            type: 'picture-talk'
          };
        } else {
          generatedContent = result.data || result.content || result;
        }
        
        // Automatically add generated content as a new block
        const newBlock = {
          id: `generated-${Date.now()}`,
          type: selectedContentType,
          title: `Generated ${CONTENT_BLOCKS.find((b: any) => b.id === selectedContentType)?.title}`,
          content: generatedContent
        };

        setLessonData(prev => ({
          ...prev,
          blocks: [...prev.blocks, newBlock]
        }));

        toast({
          title: "Content Generated",
          description: `Successfully generated and added ${CONTENT_BLOCKS.find((b: any) => b.id === selectedContentType)?.title} to lesson`,
        });
      } else {
        const error = await response.json();
        throw new Error(error.message || 'Generation failed');
      }
    } catch (error: any) {
      console.error('Generation error:', error);
      toast({
        title: "Generation Failed",
        description: error.message || "Failed to generate content. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSave = () => {
    onSave({
      ...lessonData,
      courseId,
      id: lessonId
    });
  };

  const handleAddContentBlock = async (blockType: string) => {
    const newBlock = {
      id: `block-${Date.now()}`,
      type: blockType,
      title: `New ${CONTENT_BLOCKS.find(b => b.id === blockType)?.title || 'Block'}`,
      content: blockType === 'text-content' ? '' : {}
    };

    // Add the block first
    setLessonData(prev => ({
      ...prev,
      blocks: [...prev.blocks, newBlock]
    }));

    // Open comprehensive Video CI generator for video-ci blocks
    if (blockType === 'video-ci') {
      // Remove the empty block we just added since the generator will handle creation
      setLessonData(prev => ({
        ...prev,
        blocks: prev.blocks.filter(block => block.id !== newBlock.id)
      }));
      
      // Open the comprehensive generator
      setShowVideoCIGenerator(true);
      return;
    }

    setSelectedContentType(blockType);
    
    toast({
      title: "Block Added",
      description: `${newBlock.title} has been added to your lesson`,
    });
  };

  const toggleCategory = (category: keyof typeof showLibraryCategories) => {
    setShowLibraryCategories(prev => ({
      ...prev,
      [category]: !prev[category]
    }));
  };

  const getBlocksByCategory = (category: string) => {
    return CONTENT_BLOCKS.filter(block => block.category === category);
  };

  const handleGenerateAudio = async (blockId: string, text: string) => {
    try {
      setIsGeneratingAudio(true);
      
      const response = await fetch('/api/ai/generate-audio', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text,
          language: selectedLanguage,
          voice: selectedVoice === 'auto' ? undefined : selectedVoice
        })
      });

      if (response.ok) {
        const result = await response.json();
        
        // Update the block with the audio URL
        const updatedBlocks = lessonData.blocks.map((block: ContentBlock) => 
          block.id === blockId 
            ? { ...block, content: { ...block.content, audioUrl: result.audioUrl } }
            : block
        );
        
        setLessonData({ ...lessonData, blocks: updatedBlocks });
        
        toast({
          title: "Audio generated successfully",
          description: "Audio has been generated and is ready to play.",
        });
      } else {
        throw new Error('Failed to generate audio');
      }
    } catch (error) {
      console.error('Audio generation error:', error);
      toast({
        title: "Audio generation failed",
        description: "There was an error generating the audio. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsGeneratingAudio(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={onCancel}
              className="flex items-center space-x-2 text-gray-600 hover:text-gray-900"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </Button>
            <h1 className="text-xl font-semibold text-gray-900">Lesson Editor</h1>
            <span className="text-sm text-gray-500">Create and edit lesson content with AI assistance</span>
          </div>
          <div className="flex items-center space-x-2">
            <Button variant="outline" size="sm" className="text-gray-600 border-gray-300">
              <Eye className="w-4 h-4 mr-1" />
              Preview
            </Button>
            <Button size="sm" className="bg-indigo-600 hover:bg-indigo-700 text-white" onClick={handleSave}>
              <Save className="w-4 h-4 mr-1" />
              Save
            </Button>
            <Button variant="outline" size="sm" className="text-gray-600 border-gray-300">
              <Share2 className="w-4 h-4 mr-1" />
              Publish
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex h-[calc(100vh-73px)]">
        {/* Left Panel - AI Generator */}
        <div className="w-80 bg-white border-r border-gray-200 flex flex-col">
          <div className="p-4 border-b border-gray-100">
            <div className="flex items-center space-x-2 mb-3">
              <Bot className="w-5 h-5 text-emerald-600" />
              <h2 className="text-lg font-semibold text-gray-900">AI Generator</h2>
              <ChevronDown className="w-4 h-4 text-gray-400" />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {/* Video CI Generator Section Only */}
            <div className="p-4">
              {/* Video CI Generator */}
              <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Video className="w-5 h-5 text-emerald-600" />
                  <h4 className="font-medium text-emerald-800">Video CI Generator</h4>
                </div>
                
                <p className="text-sm text-emerald-700 mb-4">
                  Create comprehensive CI videos with multiple scenes, AI-generated visuals, and synchronized audio narration.
                </p>
                
                <Button 
                  onClick={() => setShowVideoCIGenerator(true)}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  <Video className="w-4 h-4 mr-2" />
                  Open Video CI Generator
                </Button>
                
                <div className="mt-3 text-xs text-emerald-600">
                  <div className="flex items-center gap-1 mb-1">
                    <CheckCircle className="w-3 h-3" />
                    <span>Multi-scene project setup</span>
                  </div>
                  <div className="flex items-center gap-1 mb-1">
                    <CheckCircle className="w-3 h-3" />
                    <span>AI-powered scene generation</span>
                  </div>
                  <div className="flex items-center gap-1 mb-1">
                    <CheckCircle className="w-3 h-3" />
                    <span>Luma Labs video creation</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <CheckCircle className="w-3 h-3" />
                    <span>Audio synchronization</span>
                  </div>
                </div>
              </div>
            </div>
          )}

                  {/* Picture Talk Controls */}
                  {selectedContentType === 'picture-talk' && (
                    <div className="border-t border-emerald-200 pt-4">
                      <h4 className="font-medium text-emerald-800 mb-3 flex items-center gap-2">
                        <FileText className="w-4 h-4" />
                        Picture Talk Settings
                      </h4>
                      
                      <div className="space-y-3">
                        <div>
                          <label className="text-sm font-medium text-gray-700 mb-2 block">
                            Interaction Mode
                          </label>
                          <Select defaultValue="describe">
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="describe">Describe Image</SelectItem>
                              <SelectItem value="qa">Q&A Session</SelectItem>
                              <SelectItem value="story">Story Mode</SelectItem>
                              <SelectItem value="free-talk">Free Talk</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        
                        <div>
                          <label className="text-sm font-medium text-gray-700 mb-2 block">
                            CEFR Level
                          </label>
                          <Select defaultValue="A2">
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="A1">A1 - Beginner</SelectItem>
                              <SelectItem value="A2">A2 - Elementary</SelectItem>
                              <SelectItem value="B1">B1 - Intermediate</SelectItem>
                              <SelectItem value="B2">B2 - Upper Intermediate</SelectItem>
                              <SelectItem value="C1">C1 - Advanced</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        
                        <div>
                          <label className="text-sm font-medium text-gray-700 mb-2 block">
                            Focus Area
                          </label>
                          <Select defaultValue="vocabulary">
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="vocabulary">Vocabulary</SelectItem>
                              <SelectItem value="grammar">Grammar</SelectItem>
                              <SelectItem value="pronunciation">Pronunciation</SelectItem>
                              <SelectItem value="culture">Culture</SelectItem>
                              <SelectItem value="conversation">Conversation</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        
                        <div>
                          <label className="text-sm font-medium text-gray-700 mb-2 block">
                            Interaction Style
                          </label>
                          <Select defaultValue="encouraging">
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="socratic">Socratic Method</SelectItem>
                              <SelectItem value="corrective">Corrective Feedback</SelectItem>
                              <SelectItem value="encouraging">Encouraging</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        
                        <div className="bg-purple-50 border border-purple-200 rounded p-3">
                          <div className="flex items-start gap-2">
                            <Brain className="w-4 h-4 text-purple-600 mt-0.5" />
                            <div>
                              <p className="text-xs font-medium text-purple-800 mb-1">Picture Talk Method</p>
                              <p className="text-xs text-purple-700">
                                Visual-based conversations that promote natural language production through image analysis.
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowAdvancedOptions(!showAdvancedOptions)}
                    className="w-full justify-center"
                  >
                    <Settings className="w-4 h-4 mr-2" />
                    Show Advanced Options
                  </Button>
                </div>
              )}

              {/* Generate Button */}
              {selectedContentType && (
                <>
                  <Button
                    onClick={handleGenerateContent}
                    className="w-full mt-6 bg-emerald-600 hover:bg-emerald-700 text-white"
                    disabled={!aiTopic.trim() || !selectedContentType || isGenerating}
                  >
                    {isGenerating ? (
                      <>
                        <div className="w-4 h-4 mr-2 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Generating...
                      </>
                    ) : (
                      <>
                        <Wand2 className="w-4 h-4 mr-2" />
                        Generate {CONTENT_BLOCKS.find((b: any) => b.id === selectedContentType)?.title}
                      </>
                    )}
                  </Button>
                  
                  <div className="text-center mt-2">
                    <span className="text-xs text-gray-500">Est. cost: 3.5 AI Coins</span>
                  </div>
                </>
              )}
              
              {!selectedContentType && (
                <div className="text-center mt-6 p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-600">Select a content type above to get started</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Middle Panel - Lesson Content */}
        <div className="flex-1 bg-white flex flex-col">
          <div className="p-6 border-b border-gray-100 flex-shrink-0">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-900">Lesson Content</h2>
              <Button 
                variant="outline" 
                size="sm" 
                className="text-gray-600"
                onClick={() => setShowPreview(true)}
              >
                <Eye className="w-4 h-4 mr-1" />
                Preview
              </Button>
            </div>
          </div>

          <div className="p-6 flex-1 overflow-y-auto">
            {/* Lesson Title */}
            <div className="mb-6">
              <label className="text-sm font-medium text-gray-700 mb-2 block">
                Lesson Title
              </label>
              <Input
                placeholder="Enter lesson title..."
                value={lessonData.title}
                onChange={(e) => setLessonData({ ...lessonData, title: e.target.value })}
                className="w-full"
              />
            </div>

            {/* Lesson Description */}
            <div className="mb-6">
              <label className="text-sm font-medium text-gray-700 mb-2 block">
                Lesson Description
              </label>
              <Textarea
                placeholder="Brief description of the lesson..."
                value={lessonData.description}
                onChange={(e) => setLessonData({ ...lessonData, description: e.target.value })}
                className="w-full min-h-[100px]"
              />
            </div>

            {/* Content Blocks Area */}
            {lessonData.blocks.length === 0 ? (
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-12 text-center">
                <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No content blocks yet.</h3>
                <p className="text-gray-500 mb-4">
                  Use the Content Library to add blocks or AI Generator to create content.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {lessonData.blocks.map((block: ContentBlock, index: number) => (
                  <div key={block.id} className="border border-gray-200 rounded-lg p-4 bg-white">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center">
                          <span className="text-white text-sm font-medium">{index + 1}</span>
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-900">{block.title}</h4>
                          <p className="text-sm text-gray-500">{block.type}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Button variant="ghost" size="sm" className="text-gray-400 hover:text-gray-600">
                          <Settings className="w-4 h-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="text-gray-400 hover:text-red-600"
                          onClick={() => handleDeleteBlock(block.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                    
                    {block.type === 'text-content' && (
                      <Textarea 
                        placeholder="Enter your text content here..."
                        className="min-h-[100px]"
                        value={block.content || ''}
                        onChange={(e) => {
                          const updatedBlocks = lessonData.blocks.map((b: ContentBlock) => 
                            b.id === block.id ? { ...b, content: e.target.value } : b
                          );
                          setLessonData({ ...lessonData, blocks: updatedBlocks });
                        }}
                      />
                    )}
                    
                    {block.type === 'flashcards' && (
                      <div className="space-y-3">
                        {block.content?.flashcards?.map((flashcard: any, idx: number) => (
                          <div key={idx} className="bg-gray-50 rounded-lg p-4">
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-sm font-medium text-gray-600">Card {idx + 1}</span>
                              <Badge variant="outline" className="text-xs">
                                {flashcard.difficulty || 'medium'}
                              </Badge>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <p className="text-xs text-gray-500 mb-1">Front</p>
                                <p className="text-sm">{flashcard.front}</p>
                              </div>
                              <div>
                                <p className="text-xs text-gray-500 mb-1">Back</p>
                                <p className="text-sm">{flashcard.back}</p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                    
                    {block.type === 'quiz' && (
                      <div className="space-y-3">
                        {block.content?.questions?.map((question: any, idx: number) => (
                          <div key={idx} className="bg-gray-50 rounded-lg p-4">
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-sm font-medium text-gray-600">Question {idx + 1}</span>
                              <Badge variant="outline" className="text-xs">
                                {question.difficulty || 'medium'}
                              </Badge>
                            </div>
                            <p className="text-sm font-medium mb-2">{question.question}</p>
                            <div className="space-y-1">
                              {question.options?.map((option: string, optIdx: number) => (
                                <div key={optIdx} className="flex items-center space-x-2">
                                  <div className={`w-4 h-4 rounded-full border-2 ${
                                    optIdx === question.correctAnswer 
                                      ? 'bg-green-500 border-green-500' 
                                      : 'border-gray-300'
                                  }`} />
                                  <span className="text-sm">{option}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                    
                    {block.type === 'comic-strip' && (
                      <div className="space-y-3">
                        {block.content?.panels?.map((panel: any, idx: number) => (
                          <div key={idx} className="bg-gray-50 rounded-lg p-4">
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-sm font-medium text-gray-600">Panel {idx + 1}</span>
                            </div>
                            {panel.imageUrl && (
                              <img 
                                src={panel.imageUrl} 
                                alt={`Panel ${idx + 1}`}
                                className="w-full h-48 object-cover rounded-lg mb-2"
                              />
                            )}
                            <p className="text-sm">{panel.dialogue}</p>
                          </div>
                        ))}
                      </div>
                    )}
                    
                    {block.type === 'podcast-ci' && (
                      <div className="space-y-3">
                        <div className="bg-gray-50 rounded-lg p-4">
                          <p className="text-sm font-medium mb-2">{block.content?.title}</p>
                          <p className="text-sm text-gray-600 mb-3">{block.content?.description}</p>
                          {block.content?.audioUrl && (
                            <audio controls className="w-full">
                              <source src={block.content.audioUrl} type="audio/mpeg" />
                              Your browser does not support the audio element.
                            </audio>
                          )}
                        </div>
                      </div>
                    )}
                    
                    {block.type === 'video-ci' && (
                      <VideoCIContentBlock 
                        content={block.content} 
                        onContentChange={(newContent) => {
                          const updatedBlocks = lessonData.blocks.map((b: ContentBlock) => 
                            b.id === block.id ? { ...b, content: newContent } : b
                          );
                          setLessonData({ ...lessonData, blocks: updatedBlocks });
                        }}
                      />
                    )}
                    
                    {block.type === 'picture-talk' && (
                      <PictureTalkContentBlock 
                        content={block.content} 
                        onContentChange={(newContent) => {
                          const updatedBlocks = lessonData.blocks.map((b: ContentBlock) => 
                            b.id === block.id ? { ...b, content: newContent } : b
                          );
                          setLessonData({ ...lessonData, blocks: updatedBlocks });
                        }}
                      />
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Panel - Content Library */}
        <div className={`${isContentLibraryCollapsed ? 'w-12' : 'w-80'} transition-all duration-200 bg-white border-l border-gray-200 flex flex-col`}>
          <div className="p-4 border-b border-gray-100 flex items-center justify-between">
            {!isContentLibraryCollapsed && (
              <h2 className="text-lg font-semibold text-gray-900">Content Library</h2>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsContentLibraryCollapsed(!isContentLibraryCollapsed)}
              className="text-gray-500 hover:text-gray-700"
            >
              {isContentLibraryCollapsed ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </Button>
          </div>
          
          {!isContentLibraryCollapsed && (
            <div className="p-4 flex-1 overflow-y-auto">
              <div className="space-y-6">
                {/* Input Blocks */}
                <div>
                  <h3 className="text-sm font-semibold text-gray-800 mb-3 flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-emerald-600" />
                    Input Blocks (5)
                  </h3>
                  <div className="grid grid-cols-1 gap-3">
                    {CONTENT_BLOCKS.filter(block => 
                      ['video-ci', 'podcast-ci', 'picture-talk', 'comic-strip', 'text-content'].includes(block.id)
                    ).map((block) => (
                      <div
                        key={block.id}
                        className={`p-3 rounded-lg border-2 cursor-pointer transition-all ${
                          selectedContentType === block.id 
                            ? 'border-emerald-500 bg-emerald-50' 
                            : 'border-gray-200 hover:border-emerald-300 bg-white'
                        }`}
                        onClick={() => handleContentBlockSelect(block.id)}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            {block.id === 'video-ci' && <Video className="w-4 h-4 text-emerald-600" />}
                            {block.id === 'podcast-ci' && <Music className="w-4 h-4 text-emerald-600" />}
                            {block.id === 'picture-talk' && <FileText className="w-4 h-4 text-emerald-600" />}
                            {block.id === 'comic-strip' && <Layers className="w-4 h-4 text-purple-600" />}
                            {block.id === 'text-content' && <Type className="w-4 h-4 text-emerald-600" />}
                            <span className="text-sm font-medium">{block.title}</span>
                          </div>
                          <PlusCircle className="w-4 h-4 text-gray-400" />
                        </div>
                        <p className="text-xs text-gray-600 leading-relaxed">
                          {block.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
                
                {/* Practice Blocks */}
                <div>
                  <h3 className="text-sm font-semibold text-gray-800 mb-3 flex items-center gap-2">
                    <Gamepad2 className="w-4 h-4 text-blue-600" />
                    Practice Blocks (2)
                  </h3>
                  <div className="grid grid-cols-1 gap-3">
                    {CONTENT_BLOCKS.filter(block => 
                      ['flashcards', 'quiz'].includes(block.id)
                    ).map((block) => (
                      <div
                        key={block.id}
                        className={`p-3 rounded-lg border-2 cursor-pointer transition-all ${
                          selectedContentType === block.id 
                            ? 'border-blue-500 bg-blue-50' 
                            : 'border-gray-200 hover:border-blue-300 bg-white'
                        }`}
                        onClick={() => handleContentBlockSelect(block.id)}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            {block.id === 'flashcards' && <Zap className="w-4 h-4 text-blue-600" />}
                            {block.id === 'quiz' && <Brain className="w-4 h-4 text-blue-600" />}
                            <span className="text-sm font-medium">{block.title}</span>
                          </div>
                          <PlusCircle className="w-4 h-4 text-gray-400" />
                        </div>
                        <p className="text-xs text-gray-600 leading-relaxed">
                          {block.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      
      {/* Video CI Generator Modal */}
      {showVideoCIGenerator && (
        <VideoCIComprehensiveGenerator 
          isOpen={showVideoCIGenerator}
          onClose={() => setShowVideoCIGenerator(false)}
          onVideoGenerated={(videoData) => {
            // Add the generated video to lesson blocks
            const newBlock: ContentBlock = {
              id: `video-ci-${Date.now()}`,
              type: 'video-ci',
              title: 'Video CI',
              content: videoData
            };
            
            setLessonData(prev => ({
              ...prev,
              blocks: [...prev.blocks, newBlock]
            }));
            
            setShowVideoCIGenerator(false);
            toast({
              title: "Video Generated",
              description: "Your Video CI content has been added to the lesson.",
            });
          }}
        />
      )}
    </div>
  );
};
