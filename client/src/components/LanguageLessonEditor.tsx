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
    icon: FileText,
    color: 'bg-green-500',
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

    // Auto-generate content for Video CI blocks
    if (blockType === 'video-ci') {
      setIsGenerating(true);
      
      try {
        const response = await fetch('/api/ai/generate-video', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            topic: 'language learning video lesson',
            difficulty: difficultyLevel,
            type: 'video-ci',
            language: selectedLanguage,
            preset: 'video-ci',
            duration: '90 seconds',
            level: difficultyLevel,
            avatarStyle: 'realistic',
            sceneContext: 'Interactive language learning scenario'
          })
        });

        if (response.ok) {
          const result = await response.json();
          
          const generatedContent = {
            title: result.title || 'Video CI Lesson',
            script: result.script || 'Video script',
            duration: result.duration || '90 seconds',
            vocabulary: result.vocabulary || [],
            grammar_focus: result.grammar_focus || 'Present tense',
            level: result.level || difficultyLevel,
            transcript: result.transcript || result.script,
            sceneContext: result.sceneContext || 'Interactive language learning scenario',
            avatarStyle: result.avatarStyle || 'realistic',
            visualDescription: result.visualDescription || 'Educational video with clear gestures and context',
            learningGoals: result.learningGoals || 'Comprehensible input with i+1 vocabulary acquisition',
            sceneElements: result.sceneElements || [],
            videoStatus: result.generationId ? 'pending' : 'not-started',
            generationId: result.generationId
          };

          // Update the block with generated content
          setLessonData(prev => ({
            ...prev,
            blocks: prev.blocks.map(block => 
              block.id === newBlock.id 
                ? { ...block, content: generatedContent, title: result.title || 'Generated Video CI' }
                : block
            )
          }));

          // If we have a generationId, start polling for video status
          if (result.generationId) {
            pollVideoStatus(newBlock.id, result.generationId);
          }

          // Auto-generate voice audio for the script
          if (result.script) {
            try {
              const audioResponse = await fetch('/api/ai/generate-audio', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  text: result.script,
                  language: selectedLanguage,
                  voice: selectedVoice === 'auto' ? undefined : selectedVoice
                })
              });

              if (audioResponse.ok) {
                const audioResult = await audioResponse.json();
                
                // Update the block with audio URL
                setLessonData(prev => ({
                  ...prev,
                  blocks: prev.blocks.map(block => 
                    block.id === newBlock.id 
                      ? { 
                          ...block, 
                          content: { 
                            ...block.content, 
                            audioUrl: audioResult.audioUrl,
                            audioFileName: audioResult.fileName
                          } 
                        }
                      : block
                  )
                }));
              }
            } catch (audioError) {
              console.error('Audio generation error:', audioError);
            }
          }

          // Auto-generate supporting visuals using DALL-E
          if (result.vocabulary || result.sceneContext) {
            try {
              const visualPrompts = [];
              
              // Generate scene context image
              if (result.sceneContext) {
                visualPrompts.push(`Educational scene for language learning: ${result.sceneContext}. Clear, bright, welcoming environment perfect for comprehensible input. Realistic style with excellent lighting and clear visual elements that support language comprehension.`);
              }

              // Generate vocabulary support images
              if (result.vocabulary && result.vocabulary.length > 0) {
                const keyWords = result.vocabulary.slice(0, 2); // Limit to 2 vocabulary items
                keyWords.forEach((word: string) => {
                  visualPrompts.push(`Clear educational illustration of "${word}" in context for language learning. Simple, colorful, culturally appropriate image that clearly shows the meaning of the word. Perfect for comprehensible input methodology.`);
                });
              }

              // Limit total images to 3 for performance
              const limitedPrompts = visualPrompts.slice(0, 3);

              const imagePromises = limitedPrompts.map(async (prompt: string) => {
                const imageResponse = await fetch('/api/ai/generate-image', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    prompt,
                    style: 'educational',
                    theme: 'colorful'
                  })
                });

                if (imageResponse.ok) {
                  const imageResult = await imageResponse.json();
                  return imageResult.imageUrl;
                }
                return null;
              });

              const supportingImages = await Promise.all(imagePromises);
              const validImages = supportingImages.filter(img => img !== null);

              if (validImages.length > 0) {
                // Update the block with supporting images
                setLessonData(prev => ({
                  ...prev,
                  blocks: prev.blocks.map(block => 
                    block.id === newBlock.id 
                      ? { 
                          ...block, 
                          content: { 
                            ...block.content, 
                            supportingImages: validImages
                          } 
                        }
                      : block
                  )
                }));
              }
            } catch (imageError) {
              console.error('Image generation error:', imageError);
            }
          }

          // Auto-generate actual video using Luma Labs AI
          if (result.visualDescription || result.sceneContext) {
            try {
              const videoPrompt = `Educational language learning video: ${result.visualDescription || result.sceneContext}. A teacher or avatar presenting language content in a clear, engaging way. Professional educational setting with good lighting. The scene should support comprehensible input methodology for language acquisition.`;
              
              const videoResponse = await fetch('/api/ai/generate-video', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  prompt: videoPrompt,
                  aspectRatio: '16:9',
                  loop: false
                })
              });

              if (videoResponse.ok) {
                const videoResult = await videoResponse.json();
                
                // Update the block with video generation ID
                setLessonData(prev => ({
                  ...prev,
                  blocks: prev.blocks.map(block => 
                    block.id === newBlock.id 
                      ? { 
                          ...block, 
                          content: { 
                            ...block.content, 
                            videoGenerationId: videoResult.generationId,
                            videoStatus: 'pending',
                            videoPrompt: videoPrompt
                          } 
                        }
                      : block
                  )
                }));

                // Start polling for video completion
                pollVideoStatus(newBlock.id, videoResult.generationId);
              }
            } catch (videoError) {
              console.error('Video generation error:', videoError);
            }
          }

          toast({
            title: "Video CI Generated",
            description: "AI has automatically created comprehensive video content with voice audio, supporting visuals, and is now generating the actual video with Luma Labs!",
          });
        } else {
          toast({
            title: "Generation Failed",
            description: "Could not auto-generate video content. You can manually generate it using the AI generator.",
            variant: "destructive"
          });
        }
      } catch (error) {
        console.error('Auto-generation error:', error);
        toast({
          title: "Generation Error",
          description: "Failed to auto-generate video content. Try using the AI generator manually.",
          variant: "destructive"
        });
      } finally {
        setIsGenerating(false);
      }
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
                      Input Blocks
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

              {/* Topic Input */}
              {selectedContentType && (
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

              {/* Model Selection */}
              <div className="mb-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">GPT-3.5 Turbo</span>
                  <ChevronDown className="w-4 h-4 text-gray-400" />
                </div>
                <p className="text-xs text-gray-500 mt-1">Low cost, fast generation</p>
              </div>

              {/* Content Options */}
              {selectedContentType && (
                <div className="space-y-4">
                  {(selectedContentType === 'flashcards' || selectedContentType === 'adaptive-quiz') && (
                    <div>
                      <label className="text-sm font-medium text-gray-700 mb-2 block">
                        {selectedContentType === 'flashcards' ? 'Number of Flashcards' : 'Number of Questions'}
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

                  {/* Comic-specific options */}
                  {selectedContentType === 'comic-strip' && (
                    <div className="space-y-4 mt-4 p-4 bg-purple-50 rounded-lg border border-purple-200">
                      <h4 className="text-sm font-medium text-purple-800">Comic Settings</h4>
                      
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

                  {/* Video CI Controls */}
                  {selectedContentType === 'video-ci' && (
                    <div className="border-t border-emerald-200 pt-4">
                      <h4 className="font-medium text-emerald-800 mb-3 flex items-center gap-2">
                        <Video className="w-4 h-4" />
                        Video CI Settings
                      </h4>
                      
                      <div className="space-y-3">
                        <div>
                          <label className="text-sm font-medium text-gray-700 mb-2 block">
                            Video Duration
                          </label>
                          <Select defaultValue="90s">
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="60s">60 seconds</SelectItem>
                              <SelectItem value="90s">90 seconds</SelectItem>
                              <SelectItem value="2min">2 minutes</SelectItem>
                              <SelectItem value="3min">3 minutes</SelectItem>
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
                              <SelectItem value="A1">A1 - Super Beginner</SelectItem>
                              <SelectItem value="A2">A2 - Beginner</SelectItem>
                              <SelectItem value="B1">B1 - Intermediate</SelectItem>
                              <SelectItem value="B2">B2 - Upper Intermediate</SelectItem>
                              <SelectItem value="C1">C1 - Advanced</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        
                        <div>
                          <label className="text-sm font-medium text-gray-700 mb-2 block">
                            Scene Setting
                          </label>
                          <Select defaultValue="kitchen">
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="kitchen">🍳 Kitchen</SelectItem>
                              <SelectItem value="cafe">☕ Café</SelectItem>
                              <SelectItem value="office">🏢 Office</SelectItem>
                              <SelectItem value="home">🏠 Home</SelectItem>
                              <SelectItem value="park">🌳 Park</SelectItem>
                              <SelectItem value="shopping">🛍️ Shopping</SelectItem>
                              <SelectItem value="classroom">📚 Classroom</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        
                        <div>
                          <label className="text-sm font-medium text-gray-700 mb-2 block">
                            Avatar Style
                          </label>
                          <Select defaultValue="realistic">
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="realistic">👤 Realistic</SelectItem>
                              <SelectItem value="cartoon">🎨 Cartoon</SelectItem>
                              <SelectItem value="minimalist">✨ Minimalist</SelectItem>
                              <SelectItem value="teacher">👩‍🏫 Teacher Style</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        
                        <div>
                          <label className="text-sm font-medium text-gray-700 mb-2 block">
                            i+1 Vocabulary Count
                          </label>
                          <Select defaultValue="3-5">
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="2-3">2-3 new words</SelectItem>
                              <SelectItem value="3-5">3-5 new words</SelectItem>
                              <SelectItem value="5-8">5-8 new words</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        
                        <div>
                          <label className="text-sm font-medium text-gray-700 mb-2 block">
                            Grammar Focus (Optional)
                          </label>
                          <Input 
                            placeholder="e.g., Present tense, Ser vs Estar..."
                            className="text-sm"
                          />
                        </div>
                        
                        <div className="bg-cyan-50 border border-cyan-200 rounded-lg p-3">
                          <div className="flex items-center gap-2 mb-2">
                            <Target className="w-4 h-4 text-cyan-600" />
                            <span className="text-sm font-medium text-cyan-800">CI Principles</span>
                          </div>
                          <ul className="text-xs text-cyan-700 space-y-1">
                            <li>• Rich visual context before translation</li>
                            <li>• Natural gestures and expressions</li>
                            <li>• Massive comprehensible exposure</li>
                            <li>• Low affective filter (no pressure)</li>
                          </ul>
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
                    
                    {block.type === 'flashcards' && Array.isArray(block.content) && (
                      <div className="space-y-3">
                        <p className="text-sm text-gray-600">{block.content.length} flashcards generated</p>
                        {block.content.slice(0, 2).map((card: any, idx: number) => (
                          <div key={idx} className="border border-gray-200 rounded-lg p-3 bg-gray-50">
                            <div className="text-sm font-medium text-gray-900">{card.front || card.question}</div>
                            <div className="text-sm text-gray-600 mt-1">{card.back || card.answer}</div>
                          </div>
                        ))}
                        {block.content.length > 2 && (
                          <p className="text-xs text-gray-500">...and {block.content.length - 2} more</p>
                        )}
                      </div>
                    )}
                    
                    {block.type === 'adaptive-quiz' && Array.isArray(block.content) && (
                      <div className="space-y-3">
                        <p className="text-sm text-gray-600">{block.content.length} quiz questions generated</p>
                        {block.content.slice(0, 2).map((question: any, idx: number) => (
                          <div key={idx} className="border border-gray-200 rounded-lg p-3 bg-gray-50">
                            <div className="text-sm font-medium text-gray-900">{question.question}</div>
                            {question.options && (
                              <div className="mt-2 space-y-1">
                                {question.options.slice(0, 2).map((option: string, optIdx: number) => (
                                  <div key={optIdx} className="text-xs text-gray-600">• {option}</div>
                                ))}
                              </div>
                            )}
                          </div>
                        ))}
                        {block.content.length > 2 && (
                          <p className="text-xs text-gray-500">...and {block.content.length - 2} more</p>
                        )}
                      </div>
                    )}
                    

                    
                    {/* Enhanced Video CI Block */}
                    {block.type === 'video-ci' && (
                      <div className="space-y-4">
                        {/* Video Display Area */}
                        <div className="bg-gradient-to-br from-cyan-50 to-emerald-50 border-2 border-emerald-300 rounded-lg p-4">
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-2">
                              <Video className="w-5 h-5 text-emerald-600" />
                              <span className="font-medium text-emerald-800">Comprehensible Input Video</span>
                            </div>
                            {block.content?.videoUrl && (
                              <Badge variant="outline" className="bg-emerald-100 text-emerald-700 border-emerald-300">
                                {block.content.duration || '2-3 min'}
                              </Badge>
                            )}
                          </div>
                          
                          {/* Video Player or Placeholder */}
                          <div className="aspect-video bg-white border border-emerald-200 rounded-lg overflow-hidden">
                            {block.content?.videoUrl ? (
                              <video 
                                controls 
                                className="w-full h-full"
                                poster={block.content.thumbnailUrl}
                              >
                                <source src={block.content.videoUrl} type="video/mp4" />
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
                            ) : isGenerating ? (
                              <div className="w-full h-full flex flex-col items-center justify-center text-emerald-600">
                                <div className="w-16 h-16 mb-3 border-4 border-emerald-300 border-t-emerald-600 rounded-full animate-spin"></div>
                                <p className="text-lg font-medium mb-2">Generating Video CI Content</p>
                                <p className="text-sm text-center px-4">
                                  AI is creating comprehensive video content with script, vocabulary, and learning objectives...
                                </p>
                              </div>
                            ) : (
                              <div className="w-full h-full flex flex-col items-center justify-center text-emerald-600">
                                <PlayCircle className="w-16 h-16 mb-3 text-emerald-400" />
                                <p className="text-lg font-medium mb-2">AI-Generated CI Video</p>
                                <p className="text-sm text-center px-4 mb-4">
                                  {block.content?.scenario || 'Immersive language learning experience with natural conversation and visual context'}
                                </p>
                                <Button 
                                  onClick={() => {
                                    setSelectedContentType('video-ci');
                                    setAiTopic('Video CI lesson');
                                    // Focus on AI generator panel
                                    document.querySelector('.ai-generator-panel')?.scrollIntoView({ behavior: 'smooth' });
                                  }}
                                  className="bg-emerald-600 hover:bg-emerald-700 text-white"
                                  size="sm"
                                >
                                  <Wand2 className="w-4 h-4 mr-2" />
                                  Generate Video Content
                                </Button>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* CI Learning Features */}
                        {block.content && (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Vocabulary Tracking */}
                            {block.content.targetVocabulary && block.content.targetVocabulary.length > 0 && (
                              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                                <h4 className="text-sm font-medium text-blue-800 mb-2 flex items-center gap-2">
                                  <BookOpen className="w-4 h-4" />
                                  Target Vocabulary (i+1)
                                </h4>
                                <div className="flex flex-wrap gap-1">
                                  {block.content.targetVocabulary.map((word: string, idx: number) => (
                                    <Badge key={idx} variant="secondary" className="text-xs bg-blue-100 text-blue-700">
                                      {word}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* Grammar Focus */}
                            {block.content.grammarFocus && (
                              <div className="bg-purple-50 border border-purple-200 rounded-lg p-3">
                                <h4 className="text-sm font-medium text-purple-800 mb-2 flex items-center gap-2">
                                  <PenTool className="w-4 h-4" />
                                  Grammar Focus
                                </h4>
                                <p className="text-sm text-purple-700">{block.content.grammarFocus}</p>
                              </div>
                            )}

                            {/* Difficulty Level */}
                            {block.content.cefrLevel && (
                              <div className="bg-orange-50 border border-orange-200 rounded-lg p-3">
                                <h4 className="text-sm font-medium text-orange-800 mb-2 flex items-center gap-2">
                                  <Trophy className="w-4 h-4" />
                                  CEFR Level
                                </h4>
                                <Badge variant="outline" className="bg-orange-100 text-orange-700 border-orange-300">
                                  {block.content.cefrLevel}
                                </Badge>
                              </div>
                            )}

                            {/* Scene Context */}
                            {block.content.sceneContext && (
                              <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                                <h4 className="text-sm font-medium text-green-800 mb-2 flex items-center gap-2">
                                  <MapPin className="w-4 h-4" />
                                  Scene Context
                                </h4>
                                <p className="text-sm text-green-700">{block.content.sceneContext}</p>
                              </div>
                            )}
                          </div>
                        )}

                        {/* Interactive Transcript */}
                        {block.content?.transcript && (
                          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                            <h4 className="text-sm font-medium text-gray-800 mb-3 flex items-center gap-2">
                              <FileText className="w-4 h-4" />
                              Interactive Transcript
                            </h4>
                            <div className="space-y-2 max-h-40 overflow-y-auto">
                              {block.content.transcript.split('\n').map((line: string, idx: number) => (
                                <div key={idx} className="flex items-start gap-3 text-sm">
                                  <span className="text-xs text-gray-500 mt-1 font-mono min-w-[40px]">
                                    {String(idx * 5).padStart(2, '0')}s
                                  </span>
                                  <p className="text-gray-700 leading-relaxed">{line}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Video CI Script */}
                        {block.content?.script && (
                          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                            <h4 className="text-sm font-medium text-blue-800 mb-2 flex items-center gap-2">
                              <FileText className="w-4 h-4" />
                              Video Script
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
                            </h4>
                            <div className="text-sm text-blue-700 leading-relaxed max-h-40 overflow-y-auto">
                              {block.content.script}
                            </div>
                          </div>
                        )}

                        {/* Video CI Vocabulary */}
                        {block.content?.vocabulary && block.content.vocabulary.length > 0 && (
                          <div className="bg-gradient-to-r from-emerald-50 to-cyan-50 border border-emerald-200 rounded-lg p-4">
                            <h4 className="text-sm font-medium text-emerald-800 mb-2 flex items-center gap-2">
                              <BookOpen className="w-4 h-4" />
                              Target Vocabulary
                            </h4>
                            <div className="flex flex-wrap gap-1">
                              {block.content.vocabulary.map((word: string, idx: number) => (
                                <Badge key={idx} variant="secondary" className="text-xs bg-emerald-100 text-emerald-700">
                                  {word}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Video CI Supporting Images */}
                        {block.content?.supportingImages && block.content.supportingImages.length > 0 && (
                          <div className="bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-200 rounded-lg p-4">
                            <h4 className="text-sm font-medium text-purple-800 mb-2 flex items-center gap-2">
                              <Image className="w-4 h-4" />
                              Supporting Visuals
                            </h4>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                              {block.content.supportingImages.map((imageUrl: string, idx: number) => (
                                <div key={idx} className="relative group">
                                  <img
                                    src={imageUrl}
                                    alt={`Supporting visual ${idx + 1}`}
                                    className="w-full h-24 object-cover rounded-lg border border-purple-200 group-hover:border-purple-300 transition-colors"
                                  />
                                  <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 rounded-lg transition-opacity"></div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Video CI Learning Goals */}
                        {block.content?.learningGoals && (
                          <div className="bg-gradient-to-r from-emerald-50 to-cyan-50 border border-emerald-200 rounded-lg p-4">
                            <h4 className="text-sm font-medium text-emerald-800 mb-2 flex items-center gap-2">
                              <Target className="w-4 h-4" />
                              Learning Objectives
                            </h4>
                            <p className="text-sm text-emerald-700">{block.content.learningGoals}</p>
                          </div>
                        )}

                        {/* AI Generation Prompt for Video CI */}
                        {!block.content?.script && (
                          <div className="bg-gradient-to-r from-cyan-100 to-emerald-100 border border-cyan-300 rounded-lg p-4">
                            <div className="flex items-center gap-2 mb-3">
                              <Sparkles className="w-5 h-5 text-cyan-600" />
                              <h4 className="font-medium text-cyan-800">AI Video CI Generator</h4>
                            </div>
                            <p className="text-sm text-cyan-700 mb-3">
                              Generate comprehensible input video content with avatars, scenes, and i+1 vocabulary
                            </p>
                            <Button 
                              onClick={() => {
                                setSelectedContentType('video-ci');
                                // Focus on AI generator panel
                                document.querySelector('.ai-generator-panel')?.scrollIntoView({ behavior: 'smooth' });
                              }}
                              className="bg-cyan-600 hover:bg-cyan-700 text-white"
                              size="sm"
                            >
                              <Wand2 className="w-4 h-4 mr-2" />
                              Generate Video CI
                            </Button>
                          </div>
                        )}
                      </div>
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
                      <div className="space-y-3">
                        <div className="border border-green-200 rounded-lg p-4 bg-green-50">
                          <FileText className="w-6 h-6 text-green-600 mb-2" />
                          <div className="space-y-3">
                            <div className="border-2 border-dashed border-green-300 rounded-lg p-4 text-center bg-white">
                              <Upload className="w-6 h-6 text-green-500 mx-auto mb-2" />
                              <p className="text-sm text-green-700">Upload image for Picture Talk activity</p>
                              <input type="file" accept="image/*" className="hidden" />
                            </div>
                            <div>
                              <label className="text-sm font-medium text-green-700 mb-2 block">Guided Narrative Script</label>
                              <Textarea 
                                placeholder="Write guided narrative that describes the image for comprehensible input..."
                                className="min-h-[100px] bg-white"
                                value={block.content || ''}
                                onChange={(e) => {
                                  const updatedBlocks = lessonData.blocks.map((b: ContentBlock) => 
                                    b.id === block.id ? { ...b, content: e.target.value } : b
                                  );
                                  setLessonData({ ...lessonData, blocks: updatedBlocks });
                                }}
                              />
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-4 text-sm text-gray-600">
                          <span>🖼️ Visual support</span>
                          <span>🗣️ Oral narrative</span>
                          <span>💭 Comprehensible input</span>
                        </div>
                      </div>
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

                    {/* Fallback for other content types */}
                    {!['text-content', 'flashcards', 'adaptive-quiz', 'video-ci', 'podcast-ci', 'picture-talk', 'comic-strip'].includes(block.type) && (
                      <div className="p-3 bg-gray-50 rounded border border-gray-200">
                        <p className="text-sm text-gray-600">
                          {typeof block.content === 'string' ? block.content : 'Content will be displayed here'}
                        </p>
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
            {/* Input Blocks Category */}
            <div className="p-4">
              <div className="mb-4">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => toggleCategory('Input Blocks')}
                  className="w-full justify-between p-2 h-auto"
                >
                  <div className="flex items-center space-x-2">
                    <span className="font-medium text-gray-700">Input Blocks</span>
                    <Badge variant="secondary" className="text-xs">
                      {getBlocksByCategory('Input Blocks').length}
                    </Badge>
                  </div>
                  {showLibraryCategories['Input Blocks'] ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </Button>
              </div>

              {showLibraryCategories['Input Blocks'] && (
                <div className="space-y-3 mb-6">
                  {getBlocksByCategory('Input Blocks').map((block) => {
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

              {/* Practice Blocks Category */}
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
    </div>
  );
};

export default LanguageLessonEditor;