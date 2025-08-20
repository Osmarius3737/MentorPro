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
import { BulkLessonCreator } from './BulkLessonCreator';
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
  const [nativeLanguage, setNativeLanguage] = useState('english');
  const [selectedVoice, setSelectedVoice] = useState('auto');
  const [comicStyle, setComicStyle] = useState('cartoon');
  const [comicLayout, setComicLayout] = useState('2x2');
  const [comicTheme, setComicTheme] = useState('colorful');
  const [comicInteractionMode, setComicInteractionMode] = useState('story');
  const [comicEducationalFocus, setComicEducationalFocus] = useState('vocabulary');
  const [showVideoCIGenerator, setShowVideoCIGenerator] = useState(false);
  const [showBulkCreator, setShowBulkCreator] = useState(false);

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
        language: selectedLanguage,
        nativeLanguage: nativeLanguage
      };

      // Add comic-specific parameters and use dedicated endpoint
      if (selectedContentType === 'comic-strip') {
        endpoint = '/api/ai/generate-comic-strip';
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
      } else if (selectedContentType === 'shadowing-practice') {
        requestData.preset = 'shadowing';
        requestData.count = parseInt(numberOfCards);
        requestData.focusArea = 'pronunciation';
        requestData.includeAudio = true;
      } else if (selectedContentType === 'dictation') {
        requestData.preset = 'dictation';
        requestData.count = parseInt(numberOfCards);
        requestData.focusArea = 'listening';
        requestData.includeAudio = true;
      } else if (selectedContentType === 'rephrase-builder') {
        requestData.preset = 'rephrase';
        requestData.count = parseInt(numberOfCards);
        requestData.focusArea = 'grammar';
        requestData.structureTypes = ['passive voice', 'question forms', 'conditional sentences', 'reported speech'];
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
        if (selectedContentType === 'comic-strip' && result.comic) {
          generatedContent = result.comic;
        } else if (selectedContentType === 'flashcards' && result.flashcards) {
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
        } else if (selectedContentType === 'shadowing-practice') {
          generatedContent = {
            phrases: result.phrases || result.shadowing?.phrases || [],
            level: result.level || difficultyLevel,
            focusArea: result.focusArea || 'pronunciation',
            audioSettings: result.audioSettings || { speed: 'normal', accent: 'native' },
            type: 'shadowing-practice'
          };
        } else if (selectedContentType === 'dictation') {
          generatedContent = {
            exercises: result.exercises || result.dictation?.exercises || [],
            level: result.level || difficultyLevel,
            focusArea: result.focusArea || 'listening',
            audioSettings: result.audioSettings || { speed: 'normal', clarity: 'high' },
            type: 'dictation'
          };
        } else if (selectedContentType === 'rephrase-builder') {
          generatedContent = {
            challenges: result.challenges || result.rephrase?.challenges || [],
            level: result.level || difficultyLevel,
            focusArea: result.focusArea || 'grammar',
            structureTypes: result.structureTypes || ['passive voice', 'question forms'],
            type: 'rephrase-builder'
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

  const handleBulkLessonCreated = (bulkLessonData: any) => {
    // Update lesson data with bulk generated content
    setLessonData({
      title: bulkLessonData.title,
      description: bulkLessonData.description,
      blocks: bulkLessonData.practiceBlocks
    });

    setShowBulkCreator(false);
    
    toast({
      title: "Bulk Lesson Applied",
      description: `Lesson updated with ${bulkLessonData.practiceBlocks.length} practice blocks`,
    });
  };

  const handleAddContentBlock = async (blockType: string) => {
    // Only handle Practice Blocks - AI Generated Blocks are handled in AI Generator only
    const block = CONTENT_BLOCKS.find(b => b.id === blockType);
    if (!block || block.category === 'Input Blocks') {
      return; // Don't handle AI Generated Blocks here
    }

    const newBlock = {
      id: `block-${Date.now()}`,
      type: blockType,
      title: `New ${block.title}`,
      content: {}
    };

    // Add the block
    setLessonData(prev => ({
      ...prev,
      blocks: [...prev.blocks, newBlock]
    }));

    setSelectedContentType(blockType);
    
    toast({
      title: "Block Added",
      description: `${newBlock.title} has been added to your lesson`,
    });
  };

  const handleAIGeneratedBlock = async (blockType: string) => {
    // Handle AI Generated Blocks only
    const block = CONTENT_BLOCKS.find(b => b.id === blockType);
    if (!block || block.category !== 'Input Blocks') {
      return; // Only handle AI Generated Blocks
    }

    // Special handling for Video CI
    if (blockType === 'video-ci') {
      setShowVideoCIGenerator(true);
      return;
    }

    const newBlock = {
      id: `block-${Date.now()}`,
      type: blockType,
      title: `New ${block.title}`,
      content: blockType === 'text-content' ? '' : {}
    };

    // Add the block
    setLessonData(prev => ({
      ...prev,
      blocks: [...prev.blocks, newBlock]
    }));

    toast({
      title: "AI Block Added",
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
            <Button 
              variant="outline" 
              size="sm" 
              className="text-purple-600 border-purple-300 hover:bg-purple-50"
              onClick={() => setShowBulkCreator(true)}
            >
              <Layers className="w-4 h-4 mr-1" />
              Bulk Create
            </Button>
            <Button variant="outline" size="sm" className="text-gray-600 border-gray-300" onClick={() => setShowPreview(true)}>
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
            {/* Generator Selection */}
            <div className="p-4">
              {/* Content Type Selector */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Content Type
                </label>
                <Select value={selectedContentType} onValueChange={setSelectedContentType}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Choose content type to generate" />
                  </SelectTrigger>
                  <SelectContent>
                    <div className="px-2 py-1 text-xs font-medium text-gray-500 uppercase tracking-wide">
                      AI Generated Blocks
                    </div>
                    {getBlocksByCategory('Input Blocks').map((block) => (
                      <SelectItem key={block.id} value={block.id}>
                        <div className="flex items-center space-x-2">
                          <div className={`w-3 h-3 rounded ${block.color}`}></div>
                          <span>{block.title}</span>
                        </div>
                      </SelectItem>
                    ))}
                    <div className="px-2 py-1 text-xs font-medium text-gray-500 uppercase tracking-wide mt-2">
                      Practice Blocks
                    </div>
                    {getBlocksByCategory('Practice Blocks').map((block) => (
                      <SelectItem key={block.id} value={block.id}>
                        <div className="flex items-center space-x-2">
                          <div className={`w-3 h-3 rounded ${block.color}`}></div>
                          <span>{block.title}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              {selectedContentType && (
                <div className="mb-4 p-3 bg-emerald-50 rounded-lg border border-emerald-200">
                  <div className="flex items-center space-x-2 mb-2">
                    <div className="w-4 h-4 bg-emerald-500 rounded flex items-center justify-center">
                      <span className="text-white text-xs">✓</span>
                    </div>
                    <span className="text-sm font-medium text-emerald-800">
                      Selected: {CONTENT_BLOCKS.find((b: any) => b.id === selectedContentType)?.title}
                    </span>
                  </div>
                  <p className="text-xs text-emerald-700">
                    {CONTENT_BLOCKS.find((b: any) => b.id === selectedContentType)?.description}
                  </p>
                </div>
              )}

              {/* Topic Input - Exclude Video CI */}
              {selectedContentType && selectedContentType !== 'video-ci' && (
                <div className="mb-4">
                  <label className="text-sm font-medium text-gray-700 mb-2 block">
                    Topic for {CONTENT_BLOCKS.find((b: any) => b.id === selectedContentType)?.title.toLowerCase()}
                  </label>
                  <Input
                    placeholder="Enter topic..."
                    value={aiTopic}
                    onChange={(e) => setAiTopic(e.target.value)}
                    className="w-full"
                  />
                </div>
              )}

              {/* Model Selection - Exclude Video CI */}
              {selectedContentType && selectedContentType !== 'video-ci' && (
                <div className="mb-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-700">GPT-3.5 Turbo</span>
                    <ChevronDown className="w-4 h-4 text-gray-400" />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">Low cost, fast generation</p>
                </div>
              )}

              {/* Content Options - Exclude Video CI */}
              {selectedContentType && selectedContentType !== 'video-ci' && (
                <div className="space-y-4">
                  {(selectedContentType === 'flashcards' || selectedContentType === 'adaptive-quiz' || selectedContentType === 'shadowing-practice' || selectedContentType === 'dictation' || selectedContentType === 'rephrase-builder') && (
                    <div>
                      <label className="text-sm font-medium text-gray-700 mb-2 block">
                        {selectedContentType === 'flashcards' ? 'Number of Flashcards' : 
                         selectedContentType === 'adaptive-quiz' ? 'Number of Questions' :
                         selectedContentType === 'shadowing-practice' ? 'Number of Phrases' :
                         selectedContentType === 'dictation' ? 'Number of Exercises' :
                         selectedContentType === 'rephrase-builder' ? 'Number of Challenges' : 'Number of Items'}
                      </label>
                      <Select value={numberOfCards} onValueChange={setNumberOfCards}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="3">3 {selectedContentType === 'flashcards' ? 'cards' : 'questions'}</SelectItem>
                          <SelectItem value="5">5 {selectedContentType === 'flashcards' ? 'cards' : 'questions'}</SelectItem>
                          <SelectItem value="10">10 {selectedContentType === 'flashcards' ? 'cards' : 'questions'}</SelectItem>
                          <SelectItem value="15">15 {selectedContentType === 'flashcards' ? 'cards' : 'questions'}</SelectItem>
                          <SelectItem value="20">20 {selectedContentType === 'flashcards' ? 'cards' : 'questions'}</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  )}

                  <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">
                    Difficulty Level
                  </label>
                  <Select value={difficultyLevel} onValueChange={setDifficultyLevel}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Beginner">Beginner</SelectItem>
                      <SelectItem value="Intermediate">Intermediate</SelectItem>
                      <SelectItem value="Advanced">Advanced</SelectItem>
                      <SelectItem value="Mixed Levels">Mixed Levels</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                  {/* Language Learning Setup - Show for practice blocks */}
                  {(selectedContentType === 'flashcards' || selectedContentType === 'adaptive-quiz' || selectedContentType === 'vocabulary-builder' || selectedContentType === 'grammar-exercises' || selectedContentType === 'speaking-practice' || selectedContentType === 'shadowing-practice' || selectedContentType === 'dictation' || selectedContentType === 'rephrase-builder') && (
                    <div className="space-y-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-medium text-blue-800">Language Learning Setup</h4>
                        <div className="flex items-center gap-1 text-xs text-blue-600 bg-blue-100 px-2 py-1 rounded">
                          <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
                          Bilingual Practice
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-sm font-medium text-blue-700 mb-2 block">
                            Target Language (Learning)
                          </label>
                          <Select value={selectedLanguage} onValueChange={setSelectedLanguage}>
                            <SelectTrigger className="bg-white border-blue-300">
                              <SelectValue placeholder="Select target language" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="english">🇺🇸 English</SelectItem>
                              <SelectItem value="spanish">🇪🇸 Spanish</SelectItem>
                              <SelectItem value="french">🇫🇷 French</SelectItem>
                              <SelectItem value="german">🇩🇪 German</SelectItem>
                              <SelectItem value="italian">🇮🇹 Italian</SelectItem>
                              <SelectItem value="portuguese">🇵🇹 Portuguese</SelectItem>
                              <SelectItem value="polish">🇵🇱 Polish</SelectItem>
                              <SelectItem value="russian">🇷🇺 Russian</SelectItem>
                              <SelectItem value="chinese">🇨🇳 Chinese</SelectItem>
                              <SelectItem value="japanese">🇯🇵 Japanese</SelectItem>
                              <SelectItem value="korean">🇰🇷 Korean</SelectItem>
                              <SelectItem value="arabic">🇸🇦 Arabic</SelectItem>
                              <SelectItem value="hindi">🇮🇳 Hindi</SelectItem>
                              <SelectItem value="dutch">🇳🇱 Dutch</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        
                        <div>
                          <label className="text-sm font-medium text-blue-700 mb-2 block">
                            Native Language (Interface)
                          </label>
                          <Select value={nativeLanguage} onValueChange={setNativeLanguage}>
                            <SelectTrigger className="bg-white border-blue-300">
                              <SelectValue placeholder="Select native language" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="english">🇺🇸 English</SelectItem>
                              <SelectItem value="spanish">🇪🇸 Spanish</SelectItem>
                              <SelectItem value="french">🇫🇷 French</SelectItem>
                              <SelectItem value="german">🇩🇪 German</SelectItem>
                              <SelectItem value="italian">🇮🇹 Italian</SelectItem>
                              <SelectItem value="portuguese">🇵🇹 Portuguese</SelectItem>
                              <SelectItem value="polish">🇵🇱 Polish</SelectItem>
                              <SelectItem value="russian">🇷🇺 Russian</SelectItem>
                              <SelectItem value="chinese">🇨🇳 Chinese</SelectItem>
                              <SelectItem value="japanese">🇯🇵 Japanese</SelectItem>
                              <SelectItem value="korean">🇰🇷 Korean</SelectItem>
                              <SelectItem value="arabic">🇸🇦 Arabic</SelectItem>
                              <SelectItem value="hindi">🇮🇳 Hindi</SelectItem>
                              <SelectItem value="dutch">🇳🇱 Dutch</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      
                      <div className="text-xs text-blue-700 bg-blue-100 p-2 rounded">
                        <div className="font-medium mb-1">Language Learning Mode:</div>
                        <div>• Target Language: Content to learn (flashcards, questions, phrases)</div>
                        <div>• Native Language: Explanations, hints, and interface text</div>
                      </div>
                    </div>
                  )}
                  
                  {/* Simple Language Selection for other content types */}
                  {!(selectedContentType === 'flashcards' || selectedContentType === 'adaptive-quiz' || selectedContentType === 'vocabulary-builder' || selectedContentType === 'grammar-exercises' || selectedContentType === 'speaking-practice' || selectedContentType === 'shadowing-practice' || selectedContentType === 'dictation' || selectedContentType === 'rephrase-builder') && (
                    <div>
                      <label className="text-sm font-medium text-gray-700 mb-2 block">
                        Language
                      </label>
                      <Select value={selectedLanguage} onValueChange={setSelectedLanguage}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="english">English</SelectItem>
                          <SelectItem value="spanish">Spanish</SelectItem>
                          <SelectItem value="french">French</SelectItem>
                          <SelectItem value="german">German</SelectItem>
                          <SelectItem value="italian">Italian</SelectItem>
                          <SelectItem value="portuguese">Portuguese</SelectItem>
                          <SelectItem value="polish">Polish</SelectItem>
                          <SelectItem value="russian">Russian</SelectItem>
                          <SelectItem value="chinese">Chinese</SelectItem>
                          <SelectItem value="japanese">Japanese</SelectItem>
                          <SelectItem value="korean">Korean</SelectItem>
                          <SelectItem value="arabic">Arabic</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  )}

                  {/* Comic-specific options */}
                  {selectedContentType === 'comic-strip' && (
                    <div className="space-y-4 mt-4 p-4 bg-purple-50 rounded-lg border border-purple-200">
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-medium text-purple-800">Comic Settings</h4>
                        <div className="flex items-center gap-1 text-xs text-purple-600 bg-purple-100 px-2 py-1 rounded">
                          <div className="w-1.5 h-1.5 bg-purple-500 rounded-full"></div>
                          ControlNet IMG2IMG
                        </div>
                      </div>
                      
                      <div className="text-xs text-purple-700 bg-purple-100 p-2 rounded">
                        <div className="font-medium mb-1">ControlNet + Stable Diffusion:</div>
                        <div>First panel: DALL-E txt2img, subsequent panels: ControlNet img2img with OpenAI Variations fallback</div>
                      </div>
                      
                      <div className="grid grid-cols-1 gap-3">
                        <div>
                          <label className="text-sm font-medium text-gray-700 mb-2 block">
                            Art Style
                          </label>
                          <Select value={comicStyle} onValueChange={setComicStyle}>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="cartoon">Cartoon</SelectItem>
                              <SelectItem value="manga">Manga</SelectItem>
                              <SelectItem value="realistic">Realistic</SelectItem>
                              <SelectItem value="minimalist">Minimalist</SelectItem>
                              <SelectItem value="pixel-art">Pixel Art</SelectItem>
                              <SelectItem value="watercolor">Watercolor</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        
                        <div>
                          <label className="text-sm font-medium text-gray-700 mb-2 block">
                            Panel Layout
                          </label>
                          <Select value={comicLayout} onValueChange={setComicLayout}>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="2x2">2x2 Grid</SelectItem>
                              <SelectItem value="1x4">4 Horizontal</SelectItem>
                              <SelectItem value="4x1">4 Vertical</SelectItem>
                              <SelectItem value="3-panel">3 Panel Story</SelectItem>
                              <SelectItem value="6-panel">6 Panel Story</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        
                        <div>
                          <label className="text-sm font-medium text-gray-700 mb-2 block">
                            Color Theme
                          </label>
                          <Select value={comicTheme} onValueChange={setComicTheme}>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="colorful">Colorful</SelectItem>
                              <SelectItem value="monochrome">Monochrome</SelectItem>
                              <SelectItem value="sepia">Sepia</SelectItem>
                              <SelectItem value="neon">Neon</SelectItem>
                              <SelectItem value="pastel">Pastel</SelectItem>
                              <SelectItem value="dark">Dark Theme</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </div>
                  )}



                  {/* Podcast CI Controls */}
                  {selectedContentType === 'podcast-ci' && (
                    <div className="border-t border-emerald-200 pt-4">
                      <h4 className="font-medium text-emerald-800 mb-3 flex items-center gap-2">
                        <Music className="w-4 h-4" />
                        Podcast CI Settings
                      </h4>
                      
                      <div className="space-y-3">
                        <div>
                          <label className="text-sm font-medium text-gray-700 mb-2 block">
                            Episode Duration
                          </label>
                          <Select defaultValue="2-3">
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="1-2">1-2 minutes</SelectItem>
                              <SelectItem value="2-3">2-3 minutes</SelectItem>
                              <SelectItem value="3-5">3-5 minutes</SelectItem>
                              <SelectItem value="5-7">5-7 minutes</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        
                        <div>
                          <label className="text-sm font-medium text-gray-700 mb-2 block">
                            Vocabulary Focus
                          </label>
                          <Input 
                            placeholder="e.g., food, family, travel (optional)"
                            className="text-sm"
                          />
                        </div>
                        
                        <div>
                          <label className="text-sm font-medium text-gray-700 mb-2 block">
                            Story Format
                          </label>
                          <Select defaultValue="narrative">
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="narrative">Personal Narrative</SelectItem>
                              <SelectItem value="dialogue">Conversation</SelectItem>
                              <SelectItem value="instructional">How-to Guide</SelectItem>
                              <SelectItem value="descriptive">Scene Description</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        
                        <div>
                          <label className="text-sm font-medium text-gray-700 mb-2 block">
                            Voice Selection
                          </label>
                          <Select value={selectedVoice} onValueChange={setSelectedVoice}>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="auto">Auto (Best for Language)</SelectItem>
                              <SelectItem value="alloy">Alloy (Neutral)</SelectItem>
                              <SelectItem value="echo">Echo (Clear)</SelectItem>
                              <SelectItem value="fable">Fable (Rich)</SelectItem>
                              <SelectItem value="onyx">Onyx (Deep)</SelectItem>
                              <SelectItem value="nova">Nova (Warm)</SelectItem>
                              <SelectItem value="shimmer">Shimmer (Gentle)</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        
                        <div className="bg-cyan-50 border border-cyan-200 rounded p-3">
                          <div className="flex items-start gap-2">
                            <Brain className="w-4 h-4 text-cyan-600 mt-0.5" />
                            <div>
                              <p className="text-xs font-medium text-cyan-800 mb-1">CI Methodology</p>
                              <p className="text-xs text-cyan-700">
                                Content will use natural repetition, simple structures, and comprehensible vocabulary for language acquisition.
                              </p>
                            </div>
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

              {/* Video CI - Uses Comprehensive Generator */}
              {selectedContentType === 'video-ci' && (
                <div className="mt-6">
                  <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-3">
                      <Video className="w-5 h-5 text-emerald-600" />
                      <h4 className="font-medium text-emerald-800">Video CI Generator</h4>
                    </div>
                    
                    <p className="text-sm text-emerald-700 mb-4">
                      Create comprehensive CI videos with multiple scenes, AI-generated visuals, and synchronized audio narration.
                    </p>
                    
                    <Button 
                      onClick={() => handleAIGeneratedBlock('video-ci')}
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

              {/* Generate Button - Exclude Video CI (uses comprehensive generator) */}
              {selectedContentType && selectedContentType !== 'video-ci' && (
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
                    
                    {/* Enhanced Interactive Flashcards Block */}
                    {block.type === 'flashcards' && Array.isArray(block.content) && (
                      <div className="space-y-4">
                        <div className="border border-emerald-200 rounded-lg p-4 bg-emerald-50">
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center space-x-2">
                              <Zap className="w-5 h-5 text-emerald-600" />
                              <span className="font-semibold text-emerald-700">Interactive Flashcards</span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Badge variant="secondary" className="text-xs">
                                {block.content.length} cards
                              </Badge>
                              <div className="flex items-center space-x-1 text-xs text-emerald-600">
                                <span className="bg-emerald-100 px-2 py-1 rounded">SRS Ready</span>
                                <span className="bg-emerald-100 px-2 py-1 rounded">Bilingual</span>
                              </div>
                            </div>
                          </div>
                          
                          <div className="space-y-3 max-h-80 overflow-y-auto">
                            {block.content.map((card: any, idx: number) => (
                              <div key={idx} className="border border-emerald-300 rounded-lg bg-white overflow-hidden hover:shadow-md transition-shadow">
                                <div className="grid grid-cols-2">
                                  <div className="p-4 bg-emerald-25 border-r border-emerald-200">
                                    <div className="flex items-center justify-between mb-2">
                                      <span className="text-xs font-medium text-emerald-600">Question {idx + 1}</span>
                                      <Button size="sm" variant="ghost" className="h-6 w-6 p-0">
                                        <Volume2 className="w-3 h-3 text-emerald-600" />
                                      </Button>
                                    </div>
                                    <p className="text-sm font-medium text-emerald-800">{card.front || card.question}</p>
                                    {card.example && (
                                      <p className="text-xs text-emerald-600 mt-1 italic">Ex: {card.example}</p>
                                    )}
                                  </div>
                                  <div className="p-4">
                                    <div className="flex items-center justify-between mb-2">
                                      <span className="text-xs font-medium text-gray-600">Answer</span>
                                      <div className="flex items-center space-x-1">
                                        <Button size="sm" variant="ghost" className="h-6 w-6 p-0">
                                          <Volume2 className="w-3 h-3 text-gray-600" />
                                        </Button>
                                        {card.difficulty && (
                                          <Badge variant="outline" className="text-xs px-1 py-0.5">
                                            {card.difficulty}
                                          </Badge>
                                        )}
                                      </div>
                                    </div>
                                    <p className="text-sm text-gray-700">{card.back || card.answer}</p>
                                    {card.notes && (
                                      <p className="text-xs text-gray-500 mt-1">{card.notes}</p>
                                    )}
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                          
                          <div className="mt-4 flex items-center justify-between pt-3 border-t border-emerald-200">
                            <div className="text-xs text-emerald-600">
                              Spaced repetition system ready • AI-powered difficulty adjustment
                            </div>
                            <div className="flex items-center space-x-2">
                              <Button size="sm" variant="outline" className="text-emerald-600 border-emerald-300">
                                <RefreshCw className="w-3 h-3 mr-1" />
                                Regenerate
                              </Button>
                              <Button size="sm" variant="outline" className="text-emerald-600 border-emerald-300">
                                <PlayCircle className="w-3 h-3 mr-1" />
                                Practice Mode
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                    
                    {/* Enhanced Interactive Adaptive Quiz Block */}
                    {block.type === 'adaptive-quiz' && Array.isArray(block.content) && (
                      <div className="space-y-4">
                        <div className="border border-cyan-200 rounded-lg p-4 bg-cyan-50">
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center space-x-2">
                              <Brain className="w-5 h-5 text-cyan-600" />
                              <span className="font-semibold text-cyan-700">Adaptive Quiz System</span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Badge variant="secondary" className="text-xs">
                                {block.content.length} questions
                              </Badge>
                              <div className="flex items-center space-x-1 text-xs text-cyan-600">
                                <span className="bg-cyan-100 px-2 py-1 rounded">AI Adaptive</span>
                                <span className="bg-cyan-100 px-2 py-1 rounded">Smart Difficulty</span>
                              </div>
                            </div>
                          </div>
                          
                          <div className="space-y-3 max-h-80 overflow-y-auto">
                            {block.content.map((question: any, idx: number) => (
                              <div key={idx} className="border border-cyan-300 rounded-lg bg-white p-4 hover:shadow-md transition-shadow">
                                <div className="flex items-start justify-between mb-3">
                                  <div className="flex-1">
                                    <div className="flex items-center space-x-2 mb-2">
                                      <span className="text-xs font-medium text-cyan-600">Question {idx + 1}</span>
                                      {question.difficulty && (
                                        <Badge variant="outline" className="text-xs px-2 py-0.5 border-cyan-200 text-cyan-700">
                                          {question.difficulty}
                                        </Badge>
                                      )}
                                      {question.type && (
                                        <Badge variant="outline" className="text-xs px-2 py-0.5 border-gray-200 text-gray-600">
                                          {question.type}
                                        </Badge>
                                      )}
                                    </div>
                                    <p className="text-sm font-medium text-cyan-800 mb-3">{question.question}</p>
                                  </div>
                                  <Button size="sm" variant="ghost" className="h-6 w-6 p-0">
                                    <Volume2 className="w-3 h-3 text-cyan-600" />
                                  </Button>
                                </div>
                                
                                {question.options && (
                                  <div className="space-y-2 mb-3">
                                    {question.options.map((option: string, optIdx: number) => (
                                      <div key={optIdx} className="flex items-center space-x-2 p-2 bg-gray-50 rounded border border-gray-200">
                                        <div className="w-6 h-6 border-2 border-gray-300 rounded-full flex items-center justify-center">
                                          <span className="text-xs font-medium text-gray-500">{String.fromCharCode(65 + optIdx)}</span>
                                        </div>
                                        <span className="text-sm text-gray-700">{option}</span>
                                      </div>
                                    ))}
                                  </div>
                                )}
                                
                                {question.correctAnswer && (
                                  <div className="mt-3 p-2 bg-green-50 border border-green-200 rounded">
                                    <div className="flex items-center space-x-2">
                                      <CheckCircle className="w-4 h-4 text-green-600" />
                                      <span className="text-xs font-medium text-green-700">Answer:</span>
                                      <span className="text-sm text-green-800">{question.correctAnswer}</span>
                                    </div>
                                  </div>
                                )}
                                
                                {question.explanation && (
                                  <div className="mt-2 p-2 bg-blue-50 border border-blue-200 rounded">
                                    <div className="flex items-start space-x-2">
                                      <HelpCircle className="w-4 h-4 text-blue-600 mt-0.5" />
                                      <div>
                                        <span className="text-xs font-medium text-blue-700">Explanation:</span>
                                        <p className="text-xs text-blue-800 mt-1">{question.explanation}</p>
                                      </div>
                                    </div>
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                          
                          <div className="mt-4 flex items-center justify-between pt-3 border-t border-cyan-200">
                            <div className="text-xs text-cyan-600">
                              Adaptive difficulty • Performance tracking • Instant feedback
                            </div>
                            <div className="flex items-center space-x-2">
                              <Button size="sm" variant="outline" className="text-cyan-600 border-cyan-300">
                                <RefreshCw className="w-3 h-3 mr-1" />
                                Regenerate
                              </Button>
                              <Button size="sm" variant="outline" className="text-cyan-600 border-cyan-300">
                                <PlayCircle className="w-3 h-3 mr-1" />
                                Quiz Mode
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Enhanced Shadowing Practice Block */}
                    {block.type === 'shadowing-practice' && (
                      <div className="space-y-4">
                        <div className="border border-green-200 rounded-lg p-4 bg-green-50">
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center space-x-2">
                              <MessageCircle className="w-5 h-5 text-green-600" />
                              <span className="font-semibold text-green-700">Shadowing Practice</span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Badge variant="secondary" className="text-xs">Native Audio</Badge>
                              <div className="flex items-center space-x-1 text-xs text-green-600">
                                <span className="bg-green-100 px-2 py-1 rounded">Speech Training</span>
                                <span className="bg-green-100 px-2 py-1 rounded">Pronunciation</span>
                              </div>
                            </div>
                          </div>
                          
                          <div className="p-4 bg-white rounded-lg border border-green-200">
                            <div className="flex items-center space-x-3 mb-3">
                              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                                <Volume2 className="w-6 h-6 text-green-600" />
                              </div>
                              <div className="flex-1">
                                <h4 className="font-medium text-green-800">Audio Phrase Practice</h4>
                                <p className="text-sm text-green-600">Listen, repeat, and improve pronunciation</p>
                              </div>
                              <Button size="sm" className="bg-green-600 hover:bg-green-700">
                                <PlayCircle className="w-4 h-4 mr-1" />Start
                              </Button>
                            </div>
                            
                            <div className="text-sm text-gray-700 mb-3">
                              <p className="font-medium">Practice phrases:</p>
                              <div className="mt-2 space-y-2">
                                {block.content?.phrases?.map((phrase: any, idx: number) => (
                                  <div key={idx} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                                    <span>{phrase.text || `Practice phrase ${idx + 1}`}</span>
                                    <Button size="sm" variant="ghost"><Volume2 className="w-3 h-3" /></Button>
                                  </div>
                                )) || (
                                  <p className="text-gray-500 italic">Generate phrases with AI to get started</p>
                                )}
                              </div>
                            </div>
                          </div>
                          
                          <div className="mt-4 flex items-center justify-between pt-3 border-t border-green-200">
                            <div className="text-xs text-green-600">Speech recognition • Pronunciation scoring • Progress tracking</div>
                            <div className="flex items-center space-x-2">
                              <Button size="sm" variant="outline" className="text-green-600 border-green-300">
                                <RefreshCw className="w-3 h-3 mr-1" />Generate Phrases
                              </Button>
                              <Button size="sm" variant="outline" className="text-green-600 border-green-300">
                                <PlayCircle className="w-3 h-3 mr-1" />Practice Mode
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Enhanced Dictation Block */}
                    {block.type === 'dictation' && (
                      <div className="space-y-4">
                        <div className="border border-teal-200 rounded-lg p-4 bg-teal-50">
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center space-x-2">
                              <Type className="w-5 h-5 text-teal-600" />
                              <span className="font-semibold text-teal-700">Dictation Practice</span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Badge variant="secondary" className="text-xs">Listen & Type</Badge>
                              <div className="flex items-center space-x-1 text-xs text-teal-600">
                                <span className="bg-teal-100 px-2 py-1 rounded">Listening Skills</span>
                                <span className="bg-teal-100 px-2 py-1 rounded">Spelling</span>
                              </div>
                            </div>
                          </div>
                          
                          <div className="p-4 bg-white rounded-lg border border-teal-200">
                            <div className="flex items-center space-x-3 mb-3">
                              <div className="w-12 h-12 bg-teal-100 rounded-full flex items-center justify-center">
                                <Type className="w-6 h-6 text-teal-600" />
                              </div>
                              <div className="flex-1">
                                <h4 className="font-medium text-teal-800">Audio Dictation Exercise</h4>
                                <p className="text-sm text-teal-600">Type what you hear from the audio</p>
                              </div>
                              <Button size="sm" className="bg-teal-600 hover:bg-teal-700">
                                <PlayCircle className="w-4 h-4 mr-1" />Start
                              </Button>
                            </div>
                            
                            <div className="text-sm text-gray-700">
                              <p className="font-medium mb-2">Dictation exercises:</p>
                              <div className="space-y-2">
                                {block.content?.exercises?.map((exercise: any, idx: number) => (
                                  <div key={idx} className="p-3 bg-gray-50 rounded border border-gray-200">
                                    <div className="flex items-center justify-between mb-2">
                                      <span className="font-medium">Exercise {idx + 1}</span>
                                      <Button size="sm" variant="ghost"><Volume2 className="w-3 h-3" /></Button>
                                    </div>
                                    <div className="text-xs text-gray-600">
                                      Target: "{exercise.targetText || `Dictation text ${idx + 1}`}"
                                    </div>
                                  </div>
                                )) || (
                                  <p className="text-gray-500 italic">Generate dictation exercises with AI</p>
                                )}
                              </div>
                            </div>
                          </div>
                          
                          <div className="mt-4 flex items-center justify-between pt-3 border-t border-teal-200">
                            <div className="text-xs text-teal-600">Accuracy tracking • Speed measurement • Instant feedback</div>
                            <div className="flex items-center space-x-2">
                              <Button size="sm" variant="outline" className="text-teal-600 border-teal-300">
                                <RefreshCw className="w-3 h-3 mr-1" />Generate Exercises
                              </Button>
                              <Button size="sm" variant="outline" className="text-teal-600 border-teal-300">
                                <PlayCircle className="w-3 h-3 mr-1" />Practice Mode
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Enhanced Rephrase Builder Block */}
                    {block.type === 'rephrase-builder' && (
                      <div className="space-y-4">
                        <div className="border border-emerald-200 rounded-lg p-4 bg-gradient-to-br from-emerald-50 to-green-50">
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center space-x-2">
                              <Settings className="w-5 h-5 text-emerald-600" />
                              <span className="font-semibold text-emerald-700">Rephrase Builder</span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Badge variant="secondary" className="text-xs">Structure Practice</Badge>
                              <div className="flex items-center space-x-1 text-xs text-emerald-600">
                                <span className="bg-emerald-100 px-2 py-1 rounded">Grammar</span>
                                <span className="bg-emerald-100 px-2 py-1 rounded">Paraphrasing</span>
                              </div>
                            </div>
                          </div>
                          
                          <div className="p-4 bg-white rounded-lg border border-emerald-200">
                            <div className="flex items-center space-x-3 mb-3">
                              <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center">
                                <PenTool className="w-6 h-6 text-emerald-600" />
                              </div>
                              <div className="flex-1">
                                <h4 className="font-medium text-emerald-800">Paraphrasing Practice</h4>
                                <p className="text-sm text-emerald-600">Learn to express ideas using different structures</p>
                              </div>
                              <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700">
                                <PlayCircle className="w-4 h-4 mr-1" />Start
                              </Button>
                            </div>
                            
                            <div className="text-sm text-gray-700">
                              <p className="font-medium mb-2">Rephrase challenges:</p>
                              <div className="space-y-3">
                                {block.content?.challenges?.map((challenge: any, idx: number) => (
                                  <div key={idx} className="p-3 bg-gray-50 rounded border border-gray-200">
                                    <div className="flex items-center justify-between mb-2">
                                      <span className="font-medium">Challenge {idx + 1}</span>
                                      <Badge variant="outline" className="text-xs">{challenge.difficulty || 'Medium'}</Badge>
                                    </div>
                                    <div className="text-sm mb-2">
                                      <span className="font-medium text-gray-800">Original:</span> {challenge.original || `Original sentence ${idx + 1}`}
                                    </div>
                                    <div className="text-sm text-emerald-700">
                                      <span className="font-medium">Target structure:</span> {challenge.targetStructure || 'Use passive voice'}
                                    </div>
                                  </div>
                                )) || (
                                  <p className="text-gray-500 italic">Generate rephrase challenges with AI</p>
                                )}
                              </div>
                            </div>
                          </div>
                          
                          <div className="mt-4 flex items-center justify-between pt-3 border-t border-emerald-200">
                            <div className="text-xs text-emerald-600">Grammar structures • Synonym suggestions • Style variations</div>
                            <div className="flex items-center space-x-2">
                              <Button size="sm" variant="outline" className="text-emerald-600 border-emerald-300">
                                <RefreshCw className="w-3 h-3 mr-1" />Generate Challenges
                              </Button>
                              <Button size="sm" variant="outline" className="text-emerald-600 border-emerald-300">
                                <PlayCircle className="w-3 h-3 mr-1" />Practice Mode
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                    
                    {/* Enhanced Video CI Block */}
                    {block.type === 'video-ci' && (
                      <VideoCIContentBlock
                        content={block.content}
                        onUpdate={(content) => {
                          const updatedBlocks = lessonData.blocks.map((b: ContentBlock) => 
                            b.id === block.id ? { ...b, content } : b
                          );
                          setLessonData({ ...lessonData, blocks: updatedBlocks });
                        }}
                        onDelete={() => handleDeleteBlock(block.id)}
                        isEditing={true}
                        blockId={block.id}
                      />
                    )}
                    
                    {/* Podcast CI Block */}
                    {block.type === 'podcast-ci' && (
                      <div className="space-y-4">
                        <div className="border border-cyan-200 rounded-lg p-4 bg-gradient-to-br from-cyan-50 to-blue-50">
                          <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-3">
                              <Music className="w-6 h-6 text-cyan-600" />
                              <div>
                                <h3 className="font-semibold text-cyan-800">Podcast CI</h3>
                                <p className="text-sm text-cyan-600">Comprehensible Input Audio</p>
                              </div>
                            </div>
                            <Badge variant="outline" className="bg-cyan-100 text-cyan-700 border-cyan-300">
                              AI Generated
                            </Badge>
                          </div>

                          {/* AI Generated Podcast Display */}
                          {block.content?.script ? (
                            <div className="space-y-4">
                              {/* Podcast Header */}
                              <div className="bg-white border border-cyan-200 rounded-lg p-4">
                                <div className="flex items-center justify-between mb-3">
                                  <h4 className="font-semibold text-gray-800">{block.content.title}</h4>
                                  <div className="text-sm text-gray-500">
                                    Duration: {block.content.duration}
                                  </div>
                                </div>
                                
                                {/* Learning Details */}
                                <div className="grid grid-cols-2 gap-4 mb-4">
                                  <div>
                                    <p className="text-xs font-medium text-gray-600 mb-1">Level</p>
                                    <Badge variant="outline" className="text-xs">
                                      {block.content.level || 'A2'}
                                    </Badge>
                                  </div>
                                  <div>
                                    <p className="text-xs font-medium text-gray-600 mb-1">Grammar Focus</p>
                                    <p className="text-xs text-gray-700">{block.content.grammar_focus}</p>
                                  </div>
                                </div>

                                {/* Vocabulary */}
                                {block.content.vocabulary && block.content.vocabulary.length > 0 && (
                                  <div className="mb-4">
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

                                {/* Repetition Strategy */}
                                {block.content.repetition_strategy && (
                                  <div className="bg-cyan-50 border border-cyan-200 rounded p-3">
                                    <p className="text-xs font-medium text-cyan-700 mb-1">CI Strategy</p>
                                    <p className="text-xs text-cyan-600">{block.content.repetition_strategy}</p>
                                  </div>
                                )}
                              </div>

                              {/* Podcast Script */}
                              <div className="bg-white border border-cyan-200 rounded-lg p-4">
                                <div className="flex items-center justify-between mb-3">
                                  <h5 className="font-medium text-gray-800">Podcast Script</h5>
                                  <Button 
                                    variant="outline" 
                                    size="sm" 
                                    className="text-cyan-600 border-cyan-300"
                                    onClick={() => handleGenerateAudio(block.id, block.content?.script || '')}
                                    disabled={isGeneratingAudio || !block.content?.script}
                                  >
                                    {isGeneratingAudio ? (
                                      <>
                                        <div className="w-4 h-4 mr-1 border-2 border-cyan-600 border-t-transparent rounded-full animate-spin" />
                                        Generating...
                                      </>
                                    ) : (
                                      <>
                                        <Music className="w-4 h-4 mr-1" />
                                        Generate Audio
                                      </>
                                    )}
                                  </Button>
                                </div>
                                <div className="bg-gray-50 border border-gray-200 rounded p-3 max-h-64 overflow-y-auto">
                                  <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                                    {block.content.script}
                                  </p>
                                </div>
                                
                                {/* Audio Player */}
                                {block.content?.audioUrl && (
                                  <div className="mt-4 bg-cyan-50 border border-cyan-200 rounded-lg p-3">
                                    <div className="flex items-center justify-between mb-2">
                                      <span className="text-sm font-medium text-cyan-800">Generated Audio</span>
                                      <Badge variant="outline" className="bg-cyan-100 text-cyan-700 border-cyan-300 text-xs">
                                        Ready
                                      </Badge>
                                    </div>
                                    <audio controls className="w-full">
                                      <source src={block.content.audioUrl} type="audio/mpeg" />
                                      Your browser does not support the audio element.
                                    </audio>
                                  </div>
                                )}
                              </div>

                              {/* Optional Simplified Transcript */}
                              {block.content.transcript && block.content.transcript !== block.content.script && (
                                <div className="bg-white border border-cyan-200 rounded-lg p-4">
                                  <h5 className="font-medium text-gray-800 mb-3">Simplified Transcript</h5>
                                  <div className="bg-blue-50 border border-blue-200 rounded p-3">
                                    <p className="text-sm text-gray-700 leading-relaxed">
                                      {block.content.transcript}
                                    </p>
                                  </div>
                                </div>
                              )}
                            </div>
                          ) : (
                            /* Empty Podcast Template */
                            <div className="space-y-4">
                              {/* Manual Input Option */}
                              <div>
                                <label className="text-sm font-medium text-cyan-700 mb-2 block">Audio File or URL</label>
                                <div className="flex gap-2">
                                  <Input 
                                    placeholder="Upload audio file or paste podcast URL" 
                                    className="bg-white"
                                  />
                                  <Button variant="outline" size="sm" className="text-cyan-600 border-cyan-300">
                                    Upload
                                  </Button>
                                </div>
                              </div>
                              
                              {/* Script/Transcript Input */}
                              <div>
                                <label className="text-sm font-medium text-cyan-700 mb-2 block">Podcast Script</label>
                                <Textarea 
                                  placeholder="Add podcast script optimized for comprehensible input..."
                                  className="min-h-[120px] bg-white"
                                  value={block.content?.script || ''}
                                  onChange={(e) => {
                                    const updatedBlocks = lessonData.blocks.map((b: ContentBlock) => 
                                      b.id === block.id ? { 
                                        ...b, 
                                        content: { ...b.content, script: e.target.value } 
                                      } : b
                                    );
                                    setLessonData({ ...lessonData, blocks: updatedBlocks });
                                  }}
                                />
                              </div>

                              {/* AI Generation Prompt */}
                              <div className="bg-gradient-to-r from-cyan-100 to-blue-100 border border-cyan-300 rounded-lg p-4">
                                <div className="flex items-center gap-2 mb-3">
                                  <Sparkles className="w-5 h-5 text-cyan-600" />
                                  <h4 className="font-medium text-cyan-800">AI Podcast Generator</h4>
                                </div>
                                <p className="text-sm text-cyan-700 mb-3">
                                  Generate comprehensible input podcast content automatically using AI
                                </p>
                                <Button 
                                  onClick={() => {
                                    setSelectedContentType('podcast-ci');
                                    // Focus on AI generator panel
                                    document.querySelector('.ai-generator-panel')?.scrollIntoView({ behavior: 'smooth' });
                                  }}
                                  className="bg-cyan-600 hover:bg-cyan-700 text-white"
                                  size="sm"
                                >
                                  <Wand2 className="w-4 h-4 mr-2" />
                                  Generate with AI
                                </Button>
                              </div>
                            </div>
                          )}
                        </div>
                        
                        {/* Feature indicators */}
                        <div className="flex items-center space-x-4 text-sm text-gray-600">
                          <span className="flex items-center gap-1">
                            <span>🎧</span>
                            <span>CI Audio</span>
                          </span>
                          <span className="flex items-center gap-1">
                            <span>📝</span>
                            <span>Script & Transcript</span>
                          </span>
                          <span className="flex items-center gap-1">
                            <span>🔄</span>
                            <span>Vocabulary Repetition</span>
                          </span>
                          <span className="flex items-center gap-1">
                            <span>⚡</span>
                            <span>AI Generated</span>
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Picture Talk Block */}
                    {block.type === 'picture-talk' && (
                      <PictureTalkContentBlock
                        data={block.content}
                        isEditing={true}
                        onUpdate={(data) => {
                          const updatedBlocks = lessonData.blocks.map((b: ContentBlock) => 
                            b.id === block.id ? { ...b, content: data } : b
                          );
                          setLessonData({ ...lessonData, blocks: updatedBlocks });
                        }}
                        onDelete={() => handleDeleteBlock(block.id)}
                      />
                    )}

                    {/* Enhanced Interactive Comic Strip Block */}
                    {block.type === 'comic-strip' && (
                      <div className="space-y-4">
                        <div className="border border-purple-200 rounded-lg p-4 bg-purple-50">
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center space-x-2">
                              <Layers className="w-6 h-6 text-purple-600" />
                              <span className="text-sm font-semibold text-purple-700">CI Comic Generator</span>
                            </div>
                            <div className="flex items-center space-x-2 text-xs text-purple-600">
                              <span className="bg-purple-100 px-2 py-1 rounded">Comprehensible Input</span>
                              <span className="bg-purple-100 px-2 py-1 rounded">Interactive</span>
                            </div>
                          </div>
                          
                          <div className="space-y-4">
                            {/* New IMG2IMG System Notice */}
                            <div className="bg-gradient-to-r from-purple-100 to-pink-100 border border-purple-200 rounded-lg p-3">
                              <div className="flex items-center gap-2 text-sm font-medium text-purple-800 mb-2">
                                <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                                New: Coherent Comic Generation System
                              </div>
                              <div className="text-xs text-purple-700 space-y-1">
                                <div>• First panel: DALL-E txt2img generation</div>
                                <div>• Subsequent panels: ControlNet img2img with OpenPose/Canny control</div>
                                <div>• Uses Replicate API for Stable Diffusion + ControlNet</div>
                                <div>• Ensures perfect visual continuity and character consistency</div>
                                <div>• OpenAI Variations fallback if ControlNet unavailable</div>
                                <div>• Enhanced prompt fallback for maximum reliability</div>
                              </div>
                            </div>
                            
                            {/* Interactive Mode Selection */}
                            <div className="grid grid-cols-2 gap-3">
                              <div>
                                <label className="text-sm font-medium text-purple-700 mb-2 block">Interaction Mode</label>
                                <Select value={comicInteractionMode} onValueChange={setComicInteractionMode}>
                                  <SelectTrigger className="h-8">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="story">📖 Story Mode</SelectItem>
                                    <SelectItem value="quiz">🧩 Quiz Mode</SelectItem>
                                    <SelectItem value="fill-blank">✏️ Fill-in-the-Blank</SelectItem>
                                    <SelectItem value="vocabulary">📚 Vocabulary Focus</SelectItem>
                                    <SelectItem value="pronunciation">🗣️ Pronunciation Practice</SelectItem>
                                    <SelectItem value="translation">🔄 Translation Mode</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                              
                              <div>
                                <label className="text-sm font-medium text-purple-700 mb-2 block">Educational Focus</label>
                                <Select value={comicEducationalFocus} onValueChange={setComicEducationalFocus}>
                                  <SelectTrigger className="h-8">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="vocabulary">📝 Vocabulary Building</SelectItem>
                                    <SelectItem value="grammar">🔤 Grammar Structure</SelectItem>
                                    <SelectItem value="pronunciation">🎵 Pronunciation</SelectItem>
                                    <SelectItem value="cultural">🌍 Cultural Context</SelectItem>
                                    <SelectItem value="conversation">💬 Conversation Skills</SelectItem>
                                    <SelectItem value="idioms">🎭 Idioms & Expressions</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                            </div>

                            {/* Generated Comic Display */}
                            {block.content?.panels?.length > 0 ? (
                              <div>
                                <div className="flex items-center justify-between mb-3">
                                  <label className="text-sm font-medium text-purple-700">Interactive Comic Strip</label>
                                  <div className="flex items-center space-x-2 text-xs text-purple-600">
                                    <span>Style: {block.content.style}</span>
                                    <span>•</span>
                                    <span>Mode: {comicInteractionMode}</span>
                                    <span>•</span>
                                    <span>Focus: {comicEducationalFocus}</span>
                                  </div>
                                </div>
                                
                                {/* Educational Context */}
                                {block.content.scenario && (
                                  <div className="mb-4 p-3 bg-white rounded border border-purple-200">
                                    <div className="flex items-start space-x-2">
                                      <Brain className="w-4 h-4 text-purple-600 mt-0.5" />
                                      <div>
                                        <p className="text-sm text-gray-700 italic">"{block.content.scenario}"</p>
                                        {block.content.learningObjectives && (
                                          <div className="mt-2 text-xs text-purple-600">
                                            <span className="font-medium">Learning Goals:</span> {block.content.learningObjectives}
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                )}
                                
                                {/* Interactive Comic Panels */}
                                <div className="grid grid-cols-2 gap-3">
                                  {block.content.panels.map((panel: any, idx: number) => (
                                    <div key={idx} className="border border-purple-300 rounded-lg p-3 bg-white relative group">
                                      <div className="flex items-center justify-between mb-2">
                                        <span className="text-xs font-medium text-purple-600">Panel {panel.panelNumber}</span>
                                        <div className="flex items-center space-x-1">
                                          {comicInteractionMode === 'pronunciation' && (
                                            <Button size="sm" variant="outline" className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity">
                                              <Volume2 className="w-3 h-3" />
                                            </Button>
                                          )}
                                          {comicInteractionMode === 'vocabulary' && (
                                            <Button size="sm" variant="outline" className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity">
                                              <BookOpen className="w-3 h-3" />
                                            </Button>
                                          )}
                                        </div>
                                      </div>
                                      
                                      {/* Generated Image with Interactive Overlay */}
                                      <div className="border border-gray-200 rounded h-32 mb-2 bg-gray-50 overflow-hidden relative">
                                        {panel.imageUrl ? (
                                          <img 
                                            src={panel.imageUrl} 
                                            alt={panel.description}
                                            className="w-full h-full object-cover"
                                          />
                                        ) : (
                                          <div className="w-full h-full flex flex-col items-center justify-center">
                                            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-2">
                                              <Layers className="w-6 h-6 text-purple-500" />
                                            </div>
                                            <span className="text-xs text-gray-500 text-center px-2">
                                              AI Generated Scene
                                            </span>
                                          </div>
                                        )}
                                        
                                        {/* Interactive Hotspots */}
                                        {comicInteractionMode === 'vocabulary' && (
                                          <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity bg-black bg-opacity-10">
                                            <div className="bg-white rounded-full p-1 shadow-lg">
                                              <Search className="w-4 h-4 text-purple-600" />
                                            </div>
                                          </div>
                                        )}
                                      </div>
                                      
                                      {/* Interactive Dialogue */}
                                      <div className="bg-yellow-50 border border-yellow-200 rounded p-2 relative">
                                        {comicInteractionMode === 'fill-blank' ? (
                                          <div className="space-y-1">
                                            <p className="text-xs text-gray-800">
                                              {panel.dialogue?.split(' ').map((word: string, wordIdx: number) => (
                                                wordIdx % 5 === 0 && wordIdx > 0 ? (
                                                  <span key={wordIdx} className="inline-block">
                                                    <input 
                                                      type="text" 
                                                      className="w-16 h-4 text-xs border border-gray-300 rounded px-1 mx-1"
                                                      placeholder="___"
                                                    />
                                                  </span>
                                                ) : (
                                                  <span key={wordIdx}>{word} </span>
                                                )
                                              ))}
                                            </p>
                                          </div>
                                        ) : comicInteractionMode === 'quiz' ? (
                                          <div className="space-y-2">
                                            <p className="text-xs text-gray-800">{panel.dialogue}</p>
                                            <div className="flex space-x-2">
                                              <Button size="sm" variant="outline" className="h-6 text-xs">A</Button>
                                              <Button size="sm" variant="outline" className="h-6 text-xs">B</Button>
                                              <Button size="sm" variant="outline" className="h-6 text-xs">C</Button>
                                            </div>
                                          </div>
                                        ) : (
                                          <div className="space-y-1">
                                            <p className="text-xs text-gray-800">{panel.dialogue}</p>
                                            {comicInteractionMode === 'translation' && (
                                              <p className="text-xs text-gray-500 italic opacity-0 hover:opacity-100 transition-opacity">
                                                {panel.translation || 'Click to reveal translation'}
                                              </p>
                                            )}
                                          </div>
                                        )}
                                        
                                        {/* Interactive Features */}
                                        {comicInteractionMode === 'vocabulary' && panel.keyWords && (
                                          <div className="mt-2 flex flex-wrap gap-1">
                                            {panel.keyWords.map((word: string, wordIdx: number) => (
                                              <span 
                                                key={wordIdx}
                                                className="bg-purple-100 text-purple-700 px-2 py-1 rounded text-xs cursor-pointer hover:bg-purple-200 transition-colors"
                                                title={`Click for definition of "${word}"`}
                                              >
                                                {word}
                                              </span>
                                            ))}
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                                
                                {/* Comic Interaction Controls */}
                                <div className="flex items-center justify-between mt-4">
                                  <div className="flex items-center space-x-2">
                                    <Button size="sm" variant="outline" className="text-purple-600 border-purple-200">
                                      <RotateCcw className="w-4 h-4 mr-1" />
                                      Reset
                                    </Button>
                                    <Button size="sm" variant="outline" className="text-purple-600 border-purple-200">
                                      <HelpCircle className="w-4 h-4 mr-1" />
                                      Hint
                                    </Button>
                                  </div>
                                  <div className="flex items-center space-x-2">
                                    <Button size="sm" variant="outline" className="text-purple-600 border-purple-200">
                                      <Volume2 className="w-4 h-4 mr-1" />
                                      Play Audio
                                    </Button>
                                    <Button size="sm" className="bg-purple-600 text-white hover:bg-purple-700">
                                      <CheckCircle className="w-4 h-4 mr-1" />
                                      Complete
                                    </Button>
                                  </div>
                                </div>
                              </div>
                            ) : (
                              /* Enhanced Comic Creation Interface */
                              <div>
                                <label className="text-sm font-medium text-purple-700 mb-2 block">Create Interactive Comic</label>
                                
                                {/* Learning Objective Input */}
                                <div className="mb-4 p-3 bg-white rounded border border-purple-200">
                                  <label className="text-sm font-medium text-purple-700 mb-2 block">Learning Objective</label>
                                  <Textarea 
                                    placeholder="What should students learn from this comic? (e.g., 'Practice past tense verbs', 'Learn restaurant vocabulary', 'Understand cultural greetings')"
                                    className="min-h-[60px] text-sm"
                                  />
                                </div>
                                
                                {/* Character & Context Setup */}
                                <div className="grid grid-cols-2 gap-3 mb-4">
                                  <div>
                                    <label className="text-sm font-medium text-purple-700 mb-2 block">Main Characters</label>
                                    <Select>
                                      <SelectTrigger className="h-8">
                                        <SelectValue placeholder="Choose characters" />
                                      </SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value="teacher-student">👨‍🏫 Teacher & Student</SelectItem>
                                        <SelectItem value="friends">👫 Friends</SelectItem>
                                        <SelectItem value="family">👨‍👩‍👧‍👦 Family</SelectItem>
                                        <SelectItem value="workplace">💼 Workplace</SelectItem>
                                        <SelectItem value="travel">✈️ Travel Scenario</SelectItem>
                                        <SelectItem value="custom">🎭 Custom Characters</SelectItem>
                                      </SelectContent>
                                    </Select>
                                  </div>
                                  
                                  <div>
                                    <label className="text-sm font-medium text-purple-700 mb-2 block">Setting</label>
                                    <Select>
                                      <SelectTrigger className="h-8">
                                        <SelectValue placeholder="Choose setting" />
                                      </SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value="classroom">🏫 Classroom</SelectItem>
                                        <SelectItem value="cafe">☕ Café</SelectItem>
                                        <SelectItem value="home">🏠 Home</SelectItem>
                                        <SelectItem value="office">🏢 Office</SelectItem>
                                        <SelectItem value="park">🌳 Park</SelectItem>
                                        <SelectItem value="store">🏪 Store</SelectItem>
                                      </SelectContent>
                                    </Select>
                                  </div>
                                </div>
                                
                                {/* Preview Empty Panels */}
                                <div className="grid grid-cols-2 gap-3 mb-4">
                                  {[1, 2, 3, 4].map((panelNum) => (
                                    <div key={panelNum} className="border-2 border-dashed border-purple-300 rounded-lg p-4 bg-white">
                                      <div className="text-center mb-2">
                                        <span className="text-xs font-medium text-purple-600">Panel {panelNum}</span>
                                      </div>
                                      <div className="border border-gray-200 rounded h-24 mb-2 bg-gray-50 flex items-center justify-center">
                                        <div className="text-center">
                                          <Layers className="w-6 h-6 text-gray-400 mx-auto mb-1" />
                                          <span className="text-xs text-gray-500">AI Generated</span>
                                        </div>
                                      </div>
                                      <Textarea 
                                        placeholder={`Panel ${panelNum} dialogue...`}
                                        className="text-xs min-h-[40px]"
                                      />
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                            
                            {/* Enhanced Comic Settings */}
                            <div className="grid grid-cols-3 gap-3">
                              <div>
                                <label className="text-sm font-medium text-purple-700">Visual Style</label>
                                <Select value={comicStyle} onValueChange={setComicStyle}>
                                  <SelectTrigger className="h-8">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="cartoon">🎨 Cartoon</SelectItem>
                                    <SelectItem value="manga">📚 Manga</SelectItem>
                                    <SelectItem value="realistic">📸 Realistic</SelectItem>
                                    <SelectItem value="minimalist">✨ Minimalist</SelectItem>
                                    <SelectItem value="pixel-art">🎮 Pixel Art</SelectItem>
                                    <SelectItem value="watercolor">🖌️ Watercolor</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                              <div>
                                <label className="text-sm font-medium text-purple-700">Panel Layout</label>
                                <Select value={comicLayout} onValueChange={setComicLayout}>
                                  <SelectTrigger className="h-8">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="2x2">📱 2x2 Grid</SelectItem>
                                    <SelectItem value="1x4">➡️ 4 Horizontal</SelectItem>
                                    <SelectItem value="4x1">⬇️ 4 Vertical</SelectItem>
                                    <SelectItem value="3-panel">🔀 3 Panel</SelectItem>
                                    <SelectItem value="6-panel">📖 6 Panel</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                              <div>
                                <label className="text-sm font-medium text-purple-700">Color Theme</label>
                                <Select value={comicTheme} onValueChange={setComicTheme}>
                                  <SelectTrigger className="h-8">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="colorful">🌈 Colorful</SelectItem>
                                    <SelectItem value="monochrome">⚫ Monochrome</SelectItem>
                                    <SelectItem value="sepia">🟤 Sepia</SelectItem>
                                    <SelectItem value="neon">💫 Neon</SelectItem>
                                    <SelectItem value="pastel">🎨 Pastel</SelectItem>
                                    <SelectItem value="dark">🌑 Dark Mode</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                            </div>
                          </div>
                        </div>
                        
                        {/* Enhanced Comic Features */}
                        <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg p-4">
                          <h4 className="text-sm font-medium text-purple-800 mb-3">Interactive Features</h4>
                          <div className="grid grid-cols-2 gap-3 text-sm">
                            <div className="flex items-center space-x-2 text-purple-700">
                              <span>🎭</span>
                              <span>Character-based learning</span>
                            </div>
                            <div className="flex items-center space-x-2 text-purple-700">
                              <span>💬</span>
                              <span>Clickable speech bubbles</span>
                            </div>
                            <div className="flex items-center space-x-2 text-purple-700">
                              <span>🔊</span>
                              <span>Audio pronunciation</span>
                            </div>
                            <div className="flex items-center space-x-2 text-purple-700">
                              <span>📚</span>
                              <span>Vocabulary tooltips</span>
                            </div>
                            <div className="flex items-center space-x-2 text-purple-700">
                              <span>🧩</span>
                              <span>Fill-in-the-blank quizzes</span>
                            </div>
                            <div className="flex items-center space-x-2 text-purple-700">
                              <span>🔄</span>
                              <span>Translation toggle</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Render AI-generated content for practice blocks */}
                    {['quiz', 'adaptive-quiz'].includes(block.type) && (
                      <div className="p-3 bg-gray-50 rounded border border-gray-200">
                        {Array.isArray(block.content) ? (
                          <div className="space-y-2">
                            <p className="text-sm font-medium text-gray-700">Quiz ({block.content.length} questions)</p>
                            <div className="space-y-1">
                              {block.content.slice(0, 2).map((question: any, idx: number) => (
                                <div key={idx} className="bg-white p-2 rounded border text-xs">
                                  <div className="font-medium">{question.question || `Question ${idx + 1}`}</div>
                                  <div className="text-gray-600">
                                    {question.options?.length ? `${question.options.length} options` : 'Multiple choice'}
                                  </div>
                                </div>
                              ))}
                              {block.content.length > 2 && (
                                <div className="text-xs text-gray-500">+{block.content.length - 2} more questions</div>
                              )}
                            </div>
                          </div>
                        ) : (
                          <p className="text-sm text-gray-600">Quiz content will be displayed here</p>
                        )}
                      </div>
                    )}

                    {/* Flashcards content */}
                    {block.type === 'flashcards' && (
                      <div className="p-3 bg-gray-50 rounded border border-gray-200">
                        {block.content?.cards || Array.isArray(block.content) ? (
                          <div className="space-y-2">
                            <p className="text-sm font-medium text-gray-700">
                              Flashcards ({(block.content.cards || block.content).length})
                            </p>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                              {(block.content.cards || block.content).slice(0, 3).map((card: any, idx: number) => (
                                <div key={idx} className="bg-white p-2 rounded border text-xs">
                                  <div className="font-medium">{card.front || card.question || `Card ${idx + 1}`}</div>
                                  <div className="text-gray-600">{card.back || card.answer || 'Answer...'}</div>
                                </div>
                              ))}
                              {(block.content.cards || block.content).length > 3 && (
                                <div className="text-xs text-gray-500">+{(block.content.cards || block.content).length - 3} more cards</div>
                              )}
                            </div>
                          </div>
                        ) : (
                          <p className="text-sm text-gray-600">Flashcard content will be displayed here</p>
                        )}
                      </div>
                    )}

                    {/* Shadowing Practice content */}
                    {block.type === 'shadowing-practice' && (
                      <div className="p-3 bg-gray-50 rounded border border-gray-200">
                        {block.content ? (
                          <div className="space-y-2">
                            <p className="text-sm font-medium text-gray-700">
                              Shadowing Practice
                            </p>
                            <div className="space-y-1">
                              {/* Handle different content structures */}
                              {block.content.sentences && Array.isArray(block.content.sentences) ? (
                                block.content.sentences.slice(0, 2).map((sentence: any, idx: number) => (
                                  <div key={idx} className="bg-white p-2 rounded border text-xs">
                                    <div>{sentence.text || sentence || `Practice sentence ${idx + 1}`}</div>
                                  </div>
                                ))
                              ) : block.content.phrases && Array.isArray(block.content.phrases) ? (
                                block.content.phrases.slice(0, 2).map((phrase: any, idx: number) => (
                                  <div key={idx} className="bg-white p-2 rounded border text-xs">
                                    <div>{phrase.text || phrase || `Practice phrase ${idx + 1}`}</div>
                                  </div>
                                ))
                              ) : Array.isArray(block.content) ? (
                                block.content.slice(0, 2).map((item: any, idx: number) => (
                                  <div key={idx} className="bg-white p-2 rounded border text-xs">
                                    <div>{item.text || item || `Practice item ${idx + 1}`}</div>
                                  </div>
                                ))
                              ) : typeof block.content === 'object' && block.content.targetText ? (
                                <div className="bg-white p-2 rounded border text-xs">
                                  <div><strong>Target:</strong> {block.content.targetText}</div>
                                  {block.content.difficulty && (
                                    <div><strong>Difficulty:</strong> {block.content.difficulty}</div>
                                  )}
                                  {block.content.hints && (
                                    <div><strong>Hints:</strong> {Array.isArray(block.content.hints) ? block.content.hints.join(', ') : block.content.hints}</div>
                                  )}
                                </div>
                              ) : (
                                <div className="bg-white p-2 rounded border text-xs">
                                  <div>Shadowing practice content generated</div>
                                </div>
                              )}
                            </div>
                          </div>
                        ) : typeof block.content === 'string' ? (
                          <p className="text-sm text-gray-600">{block.content}</p>
                        ) : (
                          <p className="text-sm text-gray-600">Shadowing practice content will be displayed here</p>
                        )}
                      </div>
                    )}

                    {/* Dictation content */}
                    {block.type === 'dictation' && (
                      <div className="p-3 bg-gray-50 rounded border border-gray-200">
                        {block.content?.exercises || Array.isArray(block.content) ? (
                          <div className="space-y-2">
                            <p className="text-sm font-medium text-gray-700">
                              Dictation ({(block.content.exercises || block.content).length} exercises)
                            </p>
                            <div className="space-y-1">
                              {(block.content.exercises || block.content).slice(0, 2).map((exercise: any, idx: number) => (
                                <div key={idx} className="bg-white p-2 rounded border text-xs">
                                  <div>{exercise.audio_text || exercise.text || exercise || `Dictation exercise ${idx + 1}`}</div>
                                </div>
                              ))}
                            </div>
                          </div>
                        ) : typeof block.content === 'string' ? (
                          <p className="text-sm text-gray-600">{block.content}</p>
                        ) : (
                          <p className="text-sm text-gray-600">Dictation content will be displayed here</p>
                        )}
                      </div>
                    )}

                    {/* Fallback for other content types */}
                    {!['text-content', 'flashcards', 'quiz', 'adaptive-quiz', 'video-ci', 'podcast-ci', 'picture-talk', 'comic-strip', 'shadowing-practice', 'dictation', 'rephrase-builder', 'dialogue-simulator', 'scenario-builder'].includes(block.type) && (
                      <div className="p-3 bg-gray-50 rounded border border-gray-200">
                        <p className="text-sm text-gray-600">
                          {typeof block.content === 'string' ? block.content : 'Content will be displayed here'}
                        </p>
                      </div>
                    )}

                    {/* Rephrase Builder, Dialogue Simulator, Scenario Builder content */}
                    {['rephrase-builder', 'dialogue-simulator', 'scenario-builder'].includes(block.type) && (
                      <div className="p-3 bg-gray-50 rounded border border-gray-200">
                        {typeof block.content === 'string' ? (
                          <p className="text-sm text-gray-600">{block.content}</p>
                        ) : Array.isArray(block.content) ? (
                          <div className="space-y-2">
                            <p className="text-sm font-medium text-gray-700">
                              {block.type.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())} ({block.content.length} items)
                            </p>
                            <div className="space-y-1">
                              {block.content.slice(0, 2).map((item: any, idx: number) => (
                                <div key={idx} className="bg-white p-2 rounded border text-xs">
                                  <div>{typeof item === 'string' ? item : item.text || item.content || `Item ${idx + 1}`}</div>
                                </div>
                              ))}
                            </div>
                          </div>
                        ) : (
                          <p className="text-sm text-gray-600">AI-generated content ready</p>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Panel - Content Library */}
        <div className="w-80 bg-white border-l border-gray-200 flex flex-col">
          <div className="p-4 border-b border-gray-100">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-2">
                <Target className="w-5 h-5 text-emerald-600" />
                <h2 className="text-lg font-semibold text-gray-900">Content Library</h2>
              </div>
              <ChevronDown className="w-4 h-4 text-gray-400" />
            </div>
            <div className="text-sm text-gray-600">
              <span className="font-medium">Selected:</span> {selectedContentType || 'Flashcard Generator'}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {/* Practice Blocks Category */}
            <div className="p-4">
              <div className="mb-4">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => toggleCategory('Practice Blocks')}
                  className="w-full justify-between p-2 h-auto"
                >
                  <div className="flex items-center space-x-2">
                    <span className="font-medium text-gray-700">Practice Blocks</span>
                    <Badge variant="secondary" className="text-xs">
                      {getBlocksByCategory('Practice Blocks').length}
                    </Badge>
                  </div>
                  {showLibraryCategories['Practice Blocks'] ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </Button>
              </div>

              {showLibraryCategories['Practice Blocks'] && (
                <div className="space-y-3">
                  {getBlocksByCategory('Practice Blocks').map((block) => {
                    const IconComponent = block.icon;
                    const isSelected = selectedContentType === block.id;
                    
                    return (
                      <div
                        key={block.id}
                        className={`p-3 rounded-lg border cursor-pointer transition-all ${
                          isSelected 
                            ? 'border-emerald-200 bg-emerald-50' 
                            : 'border-gray-200 hover:border-gray-300 bg-white'
                        }`}
                        onClick={() => handleAddContentBlock(block.id)}
                      >
                        <div className="flex items-start space-x-3">
                          <div className={`p-2 rounded-lg ${block.color}`}>
                            <IconComponent className="w-4 h-4 text-white" />
                          </div>
                          <div className="flex-1">
                            <h4 className="font-medium text-gray-900 text-sm">{block.title}</h4>
                            <p className="text-xs text-gray-500 mt-1">Click to add block</p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Preview Modal */}
      <Dialog open={showPreview} onOpenChange={setShowPreview}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Lesson Preview</DialogTitle>
            <DialogDescription>
              Preview of your lesson content as students will see it
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-6 p-4">
            <div className="border-b pb-4">
              <h1 className="text-2xl font-bold text-gray-900 mb-2">{lessonData.title || 'Untitled Lesson'}</h1>
              <p className="text-gray-600">{lessonData.description || 'No description provided'}</p>
            </div>
            
            {lessonData.blocks.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                No content blocks added yet
              </div>
            ) : (
              <div className="space-y-6">
                {lessonData.blocks.map((block: ContentBlock, index: number) => (
                  <div key={block.id} className="border rounded-lg p-6 bg-white">
                    <div className="flex items-center space-x-3 mb-4">
                      <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center">
                        <span className="text-white text-sm font-medium">{index + 1}</span>
                      </div>
                      <h3 className="text-lg font-semibold text-gray-900">{block.title}</h3>
                    </div>
                    
                    {block.type === 'text-content' && (
                      <div className="prose prose-sm max-w-none">
                        <p className="text-gray-700 whitespace-pre-wrap">{block.content || 'No content provided'}</p>
                      </div>
                    )}
                    
                    {block.type === 'flashcards' && Array.isArray(block.content) && (
                      <div className="grid gap-4 md:grid-cols-2">
                        {block.content.map((card: any, idx: number) => (
                          <div key={idx} className="border border-gray-200 rounded-lg overflow-hidden">
                            <div className="bg-emerald-50 p-4 border-b">
                              <h4 className="font-medium text-emerald-900">Question {idx + 1}</h4>
                              <p className="text-emerald-800">{card.front || card.question}</p>
                            </div>
                            <div className="p-4">
                              <p className="text-gray-700">{card.back || card.answer}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                    
                    {block.type === 'adaptive-quiz' && Array.isArray(block.content) && (
                      <div className="space-y-4">
                        {block.content.map((question: any, idx: number) => (
                          <div key={idx} className="border border-gray-200 rounded-lg p-4">
                            <h4 className="font-medium text-gray-900 mb-3">Question {idx + 1}: {question.question}</h4>
                            {question.options && (
                              <div className="space-y-2">
                                {question.options.map((option: string, optIdx: number) => (
                                  <div key={optIdx} className="flex items-center space-x-2">
                                    <div className="w-6 h-6 border border-gray-300 rounded flex items-center justify-center text-sm">
                                      {String.fromCharCode(65 + optIdx)}
                                    </div>
                                    <span className="text-gray-700">{option}</span>
                                  </div>
                                ))}
                              </div>
                            )}
                            {question.correct_answer && (
                              <div className="mt-3 p-2 bg-green-50 rounded border border-green-200">
                                <span className="text-sm text-green-800">Correct answer: {question.correct_answer}</span>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                    
                    {block.type === 'comic-strip' && (
                      <div className="border border-purple-200 rounded-lg p-4 bg-purple-50">
                        <div className="flex items-center mb-4">
                          <Layers className="w-6 h-6 text-purple-600 mr-2" />
                          <h4 className="font-medium text-purple-900">Interactive Comic Strip</h4>
                        </div>
                        
                        {/* Show generated comic if available */}
                        {block.content?.panels?.length > 0 ? (
                          <div>
                            {block.content.scenario && (
                              <div className="mb-4 p-3 bg-white rounded border border-purple-200">
                                <p className="text-sm text-gray-700 italic">"{block.content.scenario}"</p>
                              </div>
                            )}
                            
                            <div className="grid grid-cols-2 gap-3 bg-white p-4 rounded">
                              {block.content.panels.map((panel: any, idx: number) => (
                                <div key={idx} className="border border-purple-200 rounded p-3">
                                  <div className="text-center mb-2">
                                    <span className="text-xs font-medium text-purple-600">Panel {panel.panelNumber}</span>
                                  </div>
                                  
                                  {/* Generated Image */}
                                  <div className="w-full h-24 bg-gray-100 rounded mb-2 overflow-hidden">
                                    {panel.imageUrl ? (
                                      <img 
                                        src={panel.imageUrl} 
                                        alt={panel.description}
                                        className="w-full h-full object-cover"
                                        onError={(e) => {
                                          const target = e.target as HTMLImageElement;
                                          target.style.display = 'none';
                                          const fallback = target.nextElementSibling as HTMLElement;
                                          if (fallback) fallback.style.display = 'flex';
                                        }}
                                      />
                                    ) : null}
                                    <div 
                                      className="w-full h-full flex flex-col items-center justify-center"
                                      style={{ display: panel.imageUrl ? 'none' : 'flex' }}
                                    >
                                      <div className="w-8 h-8 bg-purple-100 rounded flex items-center justify-center mb-1">
                                        <Layers className="w-4 h-4 text-purple-500" />
                                      </div>
                                      <span className="text-xs text-gray-500">
                                        {panel.imageUrl ? 'Image Expired' : 'AI Placeholder'}
                                      </span>
                                    </div>
                                  </div>
                                  
                                  {/* Dialogue */}
                                  <div className="text-xs text-gray-600 bg-yellow-50 border border-yellow-200 rounded p-2">
                                    "{panel.dialogue}"
                                  </div>
                                </div>
                              ))}
                            </div>
                            
                            <div className="mt-3 flex items-center justify-between">
                              <div className="flex items-center space-x-4 text-sm text-purple-600">
                                <span>🎨 AI Generated Art</span>
                                <span>💬 Story Dialogue</span>
                                <span>📖 Educational Content</span>
                              </div>
                              <Button 
                                size="sm" 
                                variant="outline" 
                                className="text-purple-600 border-purple-300 hover:bg-purple-50"
                                onClick={() => handleRegenerateComic(block.id)}
                              >
                                <RefreshCw className="w-4 h-4 mr-1" />
                                Regenerate Images
                              </Button>
                            </div>
                          </div>
                        ) : (
                          /* Empty state */
                          <div className="grid grid-cols-2 gap-3 bg-white p-4 rounded">
                            <div className="border border-purple-200 rounded p-3 text-center">
                              <div className="w-full h-16 bg-gray-100 rounded mb-2 flex items-center justify-center">
                                <span className="text-xs text-gray-500">Panel 1</span>
                              </div>
                              <div className="text-xs text-gray-600 bg-gray-50 rounded p-1">
                                "Panel dialogue will appear here..."
                              </div>
                            </div>
                            <div className="border border-purple-200 rounded p-3 text-center">
                              <div className="w-full h-16 bg-gray-100 rounded mb-2 flex items-center justify-center">
                                <span className="text-xs text-gray-500">Panel 2</span>
                              </div>
                              <div className="text-xs text-gray-600 bg-gray-50 rounded p-1">
                                "Panel dialogue will appear here..."
                              </div>
                            </div>
                            <div className="border border-purple-200 rounded p-3 text-center">
                              <div className="w-full h-16 bg-gray-100 rounded mb-2 flex items-center justify-center">
                                <span className="text-xs text-gray-500">Panel 3</span>
                              </div>
                              <div className="text-xs text-gray-600 bg-gray-50 rounded p-1">
                                "Panel dialogue will appear here..."
                              </div>
                            </div>
                            <div className="border border-purple-200 rounded p-3 text-center">
                              <div className="w-full h-16 bg-gray-100 rounded mb-2 flex items-center justify-center">
                                <span className="text-xs text-gray-500">Panel 4</span>
                              </div>
                              <div className="text-xs text-gray-600 bg-gray-50 rounded p-1">
                                "Panel dialogue will appear here..."
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Video CI Comprehensive Generator Modal */}
      {showVideoCIGenerator && (
        <VideoCIComprehensiveGenerator
          onGenerate={(videoData) => {
            // Add the comprehensive video data as a new block
            const newBlock = {
              id: `video-ci-${Date.now()}`,
              type: 'video-ci',
              title: videoData.title || 'Comprehensive Video CI',
              content: videoData
            };

            setLessonData(prev => ({
              ...prev,
              blocks: [...prev.blocks, newBlock]
            }));

            setShowVideoCIGenerator(false);
            
            toast({
              title: "Video CI Created",
              description: "Comprehensive video content has been added to your lesson!",
            });
          }}
          onClose={() => setShowVideoCIGenerator(false)}
          language={selectedLanguage}
        />
      )}

      {/* Bulk Lesson Creator Modal */}
      <Dialog open={showBulkCreator} onOpenChange={setShowBulkCreator}>
        <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
          <BulkLessonCreator
            onLessonCreated={handleBulkLessonCreated}
            onClose={() => setShowBulkCreator(false)}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default LanguageLessonEditor;