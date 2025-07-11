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
            {/* Video CI Generator */}
            <div className="p-4">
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
          </div>
        </div>

        {/* Center Panel - Main Content */}
        <div className="flex-1 p-6 overflow-y-auto">
          <div className="max-w-4xl mx-auto">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 min-h-[600px]">
              {/* Lesson Header */}
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-2xl font-bold text-gray-900">Lesson Content</h2>
                  <div className="flex items-center space-x-2">
                    <Button variant="outline" size="sm" className="text-gray-600 border-gray-300">
                      <Eye className="w-4 h-4 mr-1" />
                      Preview
                    </Button>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Lesson Title
                    </label>
                    <Input
                      placeholder="Enter lesson title..."
                      value={lessonData.title}
                      onChange={(e) => setLessonData({ ...lessonData, title: e.target.value })}
                      className="w-full"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Lesson Description
                    </label>
                    <Textarea
                      placeholder="Brief description of the lesson..."
                      value={lessonData.description}
                      onChange={(e) => setLessonData({ ...lessonData, description: e.target.value })}
                      rows={3}
                      className="w-full"
                    />
                  </div>
                </div>
              </div>

              {/* Content Blocks */}
              <div className="p-6">
                <div className="space-y-4">
                  {lessonData.blocks.map((block: ContentBlock, index: number) => (
                    <div key={`${block.id}-${index}`} className="relative bg-gray-50 rounded-lg p-4 border border-gray-200">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center">
                            <span className="text-sm font-medium text-emerald-700">{index + 1}</span>
                          </div>
                          <div>
                            <h4 className="font-medium text-gray-900">{block.title}</h4>
                            <p className="text-sm text-gray-600 capitalize">{block.type.replace('-', ' ')}</p>
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteBlock(block.id)}
                          className="text-red-500 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                      
                      <div className="mt-4 ml-11">
                        {block.type === 'comic-strip' && (
                          <div className="space-y-4">
                            <div className="flex items-center gap-2 text-sm">
                              <Layers className="w-4 h-4 text-purple-500" />
                              <span className="font-medium">Interactive Comic Strip</span>
                              <Badge variant="outline" className="text-xs">
                                {block.content?.interactionMode || 'story'} mode
                              </Badge>
                            </div>
                            {block.content?.scenario && (
                              <p className="text-sm text-gray-700 italic">"{block.content.scenario}"</p>
                            )}
                            {block.content?.panels && (
                              <div className="grid grid-cols-2 gap-2 mt-3">
                                {block.content.panels.slice(0, 4).map((panel: any, idx: number) => (
                                  <div key={idx} className="bg-white p-3 rounded border">
                                    <div className="text-xs font-medium text-gray-500 mb-1">Panel {idx + 1}</div>
                                    {panel.imageUrl ? (
                                      <img 
                                        src={panel.imageUrl} 
                                        alt={`Panel ${idx + 1}`}
                                        className="w-full h-24 object-cover rounded"
                                        onError={(e) => {
                                          e.currentTarget.style.display = 'none';
                                        }}
                                      />
                                    ) : (
                                      <div className="w-full h-24 bg-gray-100 rounded flex items-center justify-center">
                                        <span className="text-xs text-gray-500">Image</span>
                                      </div>
                                    )}
                                    <p className="text-xs text-gray-600 mt-1">{panel.dialogue}</p>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        )}
                        
                        {block.type === 'podcast-ci' && (
                          <div className="space-y-4">
                            <div className="flex items-center gap-2 text-sm">
                              <Music className="w-4 h-4 text-cyan-500" />
                              <span className="font-medium">CI Podcast</span>
                              <Badge variant="outline" className="text-xs">
                                {block.content?.duration || '2-3 min'}
                              </Badge>
                            </div>
                            {block.content?.script && (
                              <div className="bg-white p-3 rounded border">
                                <p className="text-sm text-gray-700">{block.content.script.substring(0, 200)}...</p>
                              </div>
                            )}
                            {block.content?.audioUrl && (
                              <div className="bg-white p-3 rounded border">
                                <div className="flex items-center gap-2 mb-2">
                                  <Volume2 className="w-4 h-4 text-cyan-500" />
                                  <span className="text-sm font-medium">Generated Audio</span>
                                </div>
                                <audio controls className="w-full">
                                  <source src={block.content.audioUrl} type="audio/mpeg" />
                                  Your browser does not support the audio element.
                                </audio>
                              </div>
                            )}
                          </div>
                        )}
                        
                        {block.type === 'video-ci' && <VideoCIContentBlock content={block.content} />}
                        
                        {block.type === 'picture-talk' && <PictureTalkContentBlock content={block.content} />}
                        
                        {block.type === 'text-content' && (
                          <div className="space-y-4">
                            <div className="flex items-center gap-2 text-sm">
                              <FileText className="w-4 h-4 text-teal-500" />
                              <span className="font-medium">Text Content</span>
                            </div>
                            <Textarea
                              placeholder="Enter your text content here..."
                              value={block.content?.text || ''}
                              onChange={(e) => {
                                const updatedBlocks = lessonData.blocks.map((b: ContentBlock) => 
                                  b.id === block.id 
                                    ? { ...b, content: { ...b.content, text: e.target.value } }
                                    : b
                                );
                                setLessonData({ ...lessonData, blocks: updatedBlocks });
                              }}
                              rows={4}
                              className="w-full"
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Panel - Content Library */}
        <div className="w-80 bg-white border-l border-gray-200 flex flex-col">
          <div className="p-4 border-b border-gray-100">
            <div className="flex items-center space-x-2 mb-3">
              <BookOpen className="w-5 h-5 text-emerald-600" />
              <h2 className="text-lg font-semibold text-gray-900">Content Library</h2>
            </div>
            {selectedContentType && (
              <p className="text-sm text-emerald-600">
                Selected: {selectedContentType.replace('-', ' ')}
              </p>
            )}
          </div>
          
          <div className="flex-1 overflow-y-auto">
            {/* Input Blocks */}
            <div className="p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-medium text-gray-900">Input Blocks</h3>
                <Badge variant="outline" className="text-xs">5</Badge>
              </div>
              <div className="space-y-2">
                {CONTENT_BLOCKS.filter((block: any) => block.category === 'Input Blocks').map((block: any) => (
                  <div
                    key={block.id}
                    onClick={() => handleAddContentBlock(block)}
                    className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                      selectedContentType === block.id
                        ? 'bg-emerald-50 border-emerald-200'
                        : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${block.color}`}>
                        <block.icon className="w-4 h-4 text-white" />
                      </div>
                      <div>
                        <h4 className="text-sm font-medium text-gray-900">{block.title}</h4>
                        <p className="text-xs text-gray-600">{block.description}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            {/* Practice Blocks */}
            <div className="p-4 border-t border-gray-100">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-medium text-gray-900">Practice Blocks</h3>
                <Badge variant="outline" className="text-xs">5</Badge>
              </div>
              <div className="space-y-2">
                {CONTENT_BLOCKS.filter((block: any) => block.category === 'Practice Blocks').map((block: any) => (
                  <div
                    key={block.id}
                    onClick={() => handleAddContentBlock(block)}
                    className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                      selectedContentType === block.id
                        ? 'bg-emerald-50 border-emerald-200'
                        : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${block.color}`}>
                        <block.icon className="w-4 h-4 text-white" />
                      </div>
                      <div>
                        <h4 className="text-sm font-medium text-gray-900">{block.title}</h4>
                        <p className="text-xs text-gray-600">{block.description}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      {showVideoCIGenerator && (
        <Dialog open={showVideoCIGenerator} onOpenChange={setShowVideoCIGenerator}>
          <DialogContent className="max-w-[95vw] max-h-[95vh] overflow-hidden">
            <DialogHeader>
              <DialogTitle>Video CI Generator</DialogTitle>
              <DialogDescription>
                Create comprehensive CI videos with multiple scenes and AI-generated content
              </DialogDescription>
            </DialogHeader>
            <div className="h-[80vh] overflow-y-auto">
              <VideoCIComprehensiveGenerator 
                onComplete={(videoData) => {
                  handleVideoCIGenerated(videoData);
                  setShowVideoCIGenerator(false);
                }}
                onCancel={() => setShowVideoCIGenerator(false)}
              />
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

export default LanguageLessonEditor;
