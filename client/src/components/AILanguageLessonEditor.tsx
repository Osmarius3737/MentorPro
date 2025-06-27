import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Progress } from '@/components/ui/progress';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { useToast } from '@/hooks/use-toast';
import { 
  Languages, 
  BookOpen, 
  Volume2, 
  Target, 
  Star,
  Plus,
  X,
  Globe,
  Users,
  Clock,
  Award,
  MessageCircle,
  Headphones,
  PenTool,
  Eye,
  Mic,
  Book,
  Coffee,
  Heart,
  Sparkles,
  Zap,
  Brain,
  Map,
  Compass,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  Wand2,
  FileText,
  Image,
  PlayCircle,
  Gamepad2,
  Puzzle,
  MessageSquare,
  Shuffle,
  CheckCircle,
  ArrowLeft,
  Save,
  Loader2,
  Settings,
  RefreshCw
} from 'lucide-react';

interface AILanguageLessonEditorProps {
  lessonId?: number;
  courseId: number;
  onSave?: (lesson: any) => void;
  onCancel?: () => void;
  initialData?: any;
}

interface LanguageBlock {
  id: string;
  type: string;
  title: string;
  content: any;
  order: number;
}

interface AISettings {
  targetLanguage: string;
  nativeLanguage: string;
  proficiencyLevel: string;
  contentTone: string;
  creativity: number;
  includeImages: boolean;
  includeAudio: boolean;
  difficultyLevel: string;
}

const LANGUAGE_CONTENT_TYPES = [
  {
    id: 'vocabulary-flashcards',
    title: 'AI Vocabulary Flashcards',
    description: 'Generate flashcards with word, translation, example sentence, and optional AI images',
    icon: <Target className="w-5 h-5" />,
    category: 'Vocabulary & Words',
    estimatedCost: 15
  },
  {
    id: 'mini-dialog',
    title: 'Mini Dialog Generator',
    description: 'Create simple A-B conversations for real-life situations',
    icon: <MessageSquare className="w-5 h-5" />,
    category: 'Speaking & Conversation',
    estimatedCost: 20
  },
  {
    id: 'comic-strip',
    title: 'AI Comic Strip Generator',
    description: 'Generate 3-5 panel comic with consistent characters, speech bubbles, and interactive vocabulary overlays',
    icon: <Image className="w-5 h-5" />,
    category: 'Visual Learning',
    estimatedCost: 65
  },
  {
    id: 'reading-text',
    title: 'AI Reading Text',
    description: 'Generate reading passages with vocabulary highlights and comprehension',
    icon: <BookOpen className="w-5 h-5" />,
    category: 'Reading & Comprehension',
    estimatedCost: 25
  },
  {
    id: 'grammar-exercises',
    title: 'Grammar Exercises',
    description: 'Create gap-fill, transformation, and multiple choice grammar practice',
    icon: <PenTool className="w-5 h-5" />,
    category: 'Grammar & Structure',
    estimatedCost: 18
  },
  {
    id: 'langbuddy-chat',
    title: 'LangBuddy Chat Simulator',
    description: 'Interactive AI conversation partner for real-time practice',
    icon: <Brain className="w-5 h-5" />,
    category: 'Speaking & Conversation',
    estimatedCost: 30
  },
  {
    id: 'mixed-quiz',
    title: 'Mixed Language Quiz',
    description: 'Comprehensive quiz with multiple question types and formats',
    icon: <Gamepad2 className="w-5 h-5" />,
    category: 'Assessment & Practice',
    estimatedCost: 22
  },
  {
    id: 'video-lesson',
    title: 'AI Video Lesson Generator',
    description: 'Cinematic language lesson with AI avatars, auto-subtitles, and interactive checkpoints',
    icon: <PlayCircle className="w-5 h-5" />,
    category: 'Visual Learning',
    estimatedCost: 85
  }
];

const LANGUAGES = [
  { code: 'en', name: 'English', flag: '🇺🇸' },
  { code: 'es', name: 'Spanish', flag: '🇪🇸' },
  { code: 'fr', name: 'French', flag: '🇫🇷' },
  { code: 'de', name: 'German', flag: '🇩🇪' },
  { code: 'it', name: 'Italian', flag: '🇮🇹' },
  { code: 'pt', name: 'Portuguese', flag: '🇵🇹' },
  { code: 'ru', name: 'Russian', flag: '🇷🇺' },
  { code: 'zh', name: 'Chinese', flag: '🇨🇳' },
  { code: 'ja', name: 'Japanese', flag: '🇯🇵' },
  { code: 'fa', name: 'Persian', flag: '🇮🇷' },
  { code: 'pl', name: 'Polish', flag: '🇵🇱' },
  { code: 'ar', name: 'Arabic', flag: '🇸🇦' }
];

const PROFICIENCY_LEVELS = [
  { id: 'A1', name: 'A1 - Beginner', description: 'Basic words and phrases' },
  { id: 'A2', name: 'A2 - Elementary', description: 'Simple conversations' },
  { id: 'B1', name: 'B1 - Intermediate', description: 'Clear standard speech' },
  { id: 'B2', name: 'B2 - Upper Intermediate', description: 'Complex texts and topics' },
  { id: 'C1', name: 'C1 - Advanced', description: 'Flexible and effective use' },
  { id: 'C2', name: 'C2 - Proficient', description: 'Near-native fluency' }
];

export default function AILanguageLessonEditor({ 
  lessonId, 
  courseId, 
  onSave, 
  onCancel, 
  initialData 
}: AILanguageLessonEditorProps) {
  
  // Debug logging
  console.log('AILanguageLessonEditor mounted with:', { lessonId, courseId, initialData });
  const { toast } = useToast();
  
  // Lesson state
  const [lessonTitle, setLessonTitle] = useState('');
  const [lessonDescription, setLessonDescription] = useState('');
  const [blocks, setBlocks] = useState<LanguageBlock[]>([]);
  const [selectedContentType, setSelectedContentType] = useState<string | null>(null);
  
  // AI Generator state
  const [aiSettings, setAiSettings] = useState<AISettings>({
    targetLanguage: 'fa', // Persian by default
    nativeLanguage: 'en',
    proficiencyLevel: 'A1',
    contentTone: 'friendly',
    creativity: 0.7,
    includeImages: true,
    includeAudio: false,
    difficultyLevel: 'beginner'
  });
  
  // UI state
  const [isGenerating, setIsGenerating] = useState(false);
  const [showAIPanel, setShowAIPanel] = useState(true);
  const [showContentLibrary, setShowContentLibrary] = useState(true);
  const [generationPrompt, setGenerationPrompt] = useState('');
  const [showAdvancedSettings, setShowAdvancedSettings] = useState(false);
  
  // Content type specific settings
  const [contentSpecificSettings, setContentSpecificSettings] = useState({
    vocabularyCount: 10,
    dialogLength: 6,
    textLength: 150,
    exerciseCount: 8,
    quizQuestions: 5,
    panelCount: 4,
    artStyle: 'modern',
    videoDuration: 90,
    videoStyle: 'avatar',
    includeSubtitles: true
  });

  useEffect(() => {
    if (initialData) {
      setLessonTitle(initialData.title || '');
      setLessonDescription(initialData.description || '');
      setBlocks(initialData.blocks || []);
    }
  }, [initialData]);

  const handleGenerateContent = async () => {
    if (!selectedContentType) {
      toast({
        title: "Select Content Type",
        description: "Please select a content type before generating.",
        variant: "destructive"
      });
      return;
    }

    setIsGenerating(true);
    
    try {
      const response = await fetch('/api/ai/generate-language-content', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          contentType: selectedContentType,
          prompt: generationPrompt,
          settings: aiSettings,
          contentSettings: contentSpecificSettings,
          courseId: courseId
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      
      // Add generated content as new block
      const newBlock: LanguageBlock = {
        id: `block-${Date.now()}`,
        type: selectedContentType,
        title: result.title || `Generated ${selectedContentType}`,
        content: result.content,
        order: blocks.length
      };
      
      setBlocks([...blocks, newBlock]);
      setGenerationPrompt('');
      setSelectedContentType(null);
      
      toast({
        title: "Content Generated!",
        description: `${result.title} has been added to your lesson.`,
      });
      
    } catch (error) {
      console.error('Error generating content:', error);
      toast({
        title: "Generation Failed",
        description: "Failed to generate content. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveLesson = async () => {
    if (!lessonTitle.trim()) {
      toast({
        title: "Missing Title",
        description: "Please provide a lesson title.",
        variant: "destructive"
      });
      return;
    }

    const lessonData = {
      title: lessonTitle,
      description: lessonDescription,
      blocks: blocks,
      courseId: courseId,
      metadata: {
        targetLanguage: aiSettings.targetLanguage,
        proficiencyLevel: aiSettings.proficiencyLevel,
        contentCount: blocks.length
      }
    };

    try {
      let response;
      if (lessonId) {
        response = await fetch(`/api/lessons/${lessonId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(lessonData)
        });
      } else {
        response = await fetch('/api/lessons', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(lessonData)
        });
      }

      if (!response.ok) {
        throw new Error('Failed to save lesson');
      }

      toast({
        title: "Lesson Saved!",
        description: "Your language lesson has been saved successfully.",
      });

      if (onSave) {
        onSave(lessonData);
      }
    } catch (error) {
      console.error('Error saving lesson:', error);
      toast({
        title: "Save Failed",
        description: "Failed to save lesson. Please try again.",
        variant: "destructive"
      });
    }
  };

  const removeBlock = (blockId: string) => {
    setBlocks(blocks.filter(block => block.id !== blockId));
  };

  const moveBlock = (blockId: string, direction: 'up' | 'down') => {
    const blockIndex = blocks.findIndex(block => block.id === blockId);
    if (blockIndex === -1) return;

    const newBlocks = [...blocks];
    const targetIndex = direction === 'up' ? blockIndex - 1 : blockIndex + 1;
    
    if (targetIndex >= 0 && targetIndex < blocks.length) {
      [newBlocks[blockIndex], newBlocks[targetIndex]] = [newBlocks[targetIndex], newBlocks[blockIndex]];
      newBlocks.forEach((block, index) => {
        block.order = index;
      });
      setBlocks(newBlocks);
    }
  };

  const getEstimatedCost = () => {
    const contentType = LANGUAGE_CONTENT_TYPES.find(t => t.id === selectedContentType);
    return contentType?.estimatedCost || 0;
  };

  const groupedContentTypes = LANGUAGE_CONTENT_TYPES.reduce((acc, type) => {
    const category = type.category;
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(type);
    return acc;
  }, {} as Record<string, typeof LANGUAGE_CONTENT_TYPES>);

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-cyan-50">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex items-center gap-4 mb-8">
            <Button
              variant="ghost"
              size="sm"
              onClick={onCancel}
              className="text-emerald-600 hover:text-emerald-700"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Course
            </Button>
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-gray-900">
                {lessonId ? 'Edit Language Lesson' : 'Create New Language Lesson'}
              </h1>
              <p className="text-gray-600">Build interactive language learning content with AI assistance</p>
            </div>
            <Button onClick={handleSaveLesson} className="bg-emerald-600 hover:bg-emerald-700">
              <Save className="w-4 h-4 mr-2" />
              Save Lesson
            </Button>
          </div>

          {/* Three-column layout */}
          <div className="flex gap-6">
            {/* Left Panel - AI Generator */}
            <div className={`${showAIPanel ? 'w-80' : 'w-12'} transition-all duration-300 flex-shrink-0`}>
              <Collapsible open={showAIPanel} onOpenChange={setShowAIPanel}>
                <CollapsibleTrigger asChild>
                  <Button variant="outline" className={`${showAIPanel ? 'w-full' : 'w-12 h-12'} justify-between mb-4`}>
                    {showAIPanel ? (
                      <>
                        <div className="flex items-center gap-2">
                          <Wand2 className="w-4 h-4" />
                          AI Generator
                        </div>
                        <ChevronLeft className="w-4 h-4" />
                      </>
                    ) : (
                      <Wand2 className="w-4 h-4" />
                    )}
                  </Button>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <Card className="border-emerald-200">
                    <CardHeader className="pb-4">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <Sparkles className="w-5 h-5 text-emerald-600" />
                        Language AI Generator
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {/* Language Settings */}
                      <div className="space-y-3">
                        <Label className="text-sm font-medium">Target Language</Label>
                        <Select value={aiSettings.targetLanguage} onValueChange={(value) => 
                          setAiSettings({...aiSettings, targetLanguage: value})
                        }>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {LANGUAGES.map(lang => (
                              <SelectItem key={lang.code} value={lang.code}>
                                {lang.flag} {lang.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-3">
                        <Label className="text-sm font-medium">Proficiency Level</Label>
                        <Select value={aiSettings.proficiencyLevel} onValueChange={(value) =>
                          setAiSettings({...aiSettings, proficiencyLevel: value})
                        }>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {PROFICIENCY_LEVELS.map(level => (
                              <SelectItem key={level.id} value={level.id}>
                                {level.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Content-specific settings */}
                      {selectedContentType && (
                        <div className="space-y-3 p-3 bg-emerald-50 rounded-lg">
                          <Label className="text-sm font-medium">Content Settings</Label>
                          {selectedContentType === 'vocabulary-flashcards' && (
                            <div>
                              <Label className="text-xs">Number of flashcards: {contentSpecificSettings.vocabularyCount}</Label>
                              <Slider
                                value={[contentSpecificSettings.vocabularyCount]}
                                onValueChange={(value) => setContentSpecificSettings({
                                  ...contentSpecificSettings,
                                  vocabularyCount: value[0]
                                })}
                                min={5}
                                max={20}
                                step={1}
                                className="mt-2"
                              />
                            </div>
                          )}
                          {selectedContentType === 'mixed-quiz' && (
                            <div>
                              <Label className="text-xs">Number of questions: {contentSpecificSettings.quizQuestions}</Label>
                              <Slider
                                value={[contentSpecificSettings.quizQuestions]}
                                onValueChange={(value) => setContentSpecificSettings({
                                  ...contentSpecificSettings,
                                  quizQuestions: value[0]
                                })}
                                min={3}
                                max={15}
                                step={1}
                                className="mt-2"
                              />
                            </div>
                          )}
                          {selectedContentType === 'comic-strip' && (
                            <div className="space-y-3">
                              <div>
                                <Label className="text-xs">Number of panels: {contentSpecificSettings.panelCount || 4}</Label>
                                <Slider
                                  value={[contentSpecificSettings.panelCount || 4]}
                                  onValueChange={(value) => setContentSpecificSettings({
                                    ...contentSpecificSettings,
                                    panelCount: value[0]
                                  })}
                                  min={3}
                                  max={6}
                                  step={1}
                                  className="mt-2"
                                />
                              </div>
                              <div>
                                <Label className="text-xs">Art style</Label>
                                <Select 
                                  value={contentSpecificSettings.artStyle || 'modern'}
                                  onValueChange={(value) => setContentSpecificSettings({
                                    ...contentSpecificSettings,
                                    artStyle: value
                                  })}
                                >
                                  <SelectTrigger className="mt-1">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="modern">Modern & Clean</SelectItem>
                                    <SelectItem value="cartoon">Cartoon Style</SelectItem>
                                    <SelectItem value="manga">Manga/Anime</SelectItem>
                                    <SelectItem value="realistic">Realistic</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                            </div>
                          )}
                          {selectedContentType === 'video-lesson' && (
                            <div className="space-y-3">
                              <div>
                                <Label className="text-xs">Video duration: {contentSpecificSettings.videoDuration || 90} seconds</Label>
                                <Slider
                                  value={[contentSpecificSettings.videoDuration || 90]}
                                  onValueChange={(value) => setContentSpecificSettings({
                                    ...contentSpecificSettings,
                                    videoDuration: value[0]
                                  })}
                                  min={30}
                                  max={180}
                                  step={15}
                                  className="mt-2"
                                />
                              </div>
                              <div>
                                <Label className="text-xs">Video style</Label>
                                <Select 
                                  value={contentSpecificSettings.videoStyle || 'avatar'}
                                  onValueChange={(value) => setContentSpecificSettings({
                                    ...contentSpecificSettings,
                                    videoStyle: value
                                  })}
                                >
                                  <SelectTrigger className="mt-1">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="avatar">AI Avatar Teacher</SelectItem>
                                    <SelectItem value="animated">Animated Scenes</SelectItem>
                                    <SelectItem value="cinematic">Cinematic B-Roll</SelectItem>
                                    <SelectItem value="whiteboard">Whiteboard Style</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                              <div className="flex items-center space-x-2">
                                <Switch 
                                  id="subtitles"
                                  checked={contentSpecificSettings.includeSubtitles !== false}
                                  onCheckedChange={(checked) => setContentSpecificSettings({
                                    ...contentSpecificSettings,
                                    includeSubtitles: checked
                                  })}
                                />
                                <Label htmlFor="subtitles" className="text-xs">Auto-generate subtitles</Label>
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Generation prompt */}
                      <div className="space-y-3">
                        <Label className="text-sm font-medium">Content Topic/Prompt</Label>
                        <Textarea
                          placeholder="e.g., At the Restaurant, Family Life, Travel, Daily Routine..."
                          value={generationPrompt}
                          onChange={(e) => setGenerationPrompt(e.target.value)}
                          className="min-h-[80px]"
                        />
                      </div>

                      {/* Advanced Settings */}
                      <Collapsible open={showAdvancedSettings} onOpenChange={setShowAdvancedSettings}>
                        <CollapsibleTrigger asChild>
                          <Button variant="ghost" size="sm" className="w-full justify-between">
                            <div className="flex items-center gap-2">
                              <Settings className="w-4 h-4" />
                              Advanced Settings
                            </div>
                            {showAdvancedSettings ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                          </Button>
                        </CollapsibleTrigger>
                        <CollapsibleContent className="space-y-3 pt-3">
                          <div>
                            <Label className="text-xs">Creativity: {aiSettings.creativity}</Label>
                            <Slider
                              value={[aiSettings.creativity]}
                              onValueChange={(value) => setAiSettings({...aiSettings, creativity: value[0]})}
                              min={0.1}
                              max={1.0}
                              step={0.1}
                              className="mt-2"
                            />
                          </div>
                          <div className="flex items-center justify-between">
                            <Label className="text-xs">Include AI Images</Label>
                            <Switch
                              checked={aiSettings.includeImages}
                              onCheckedChange={(checked) => 
                                setAiSettings({...aiSettings, includeImages: checked})
                              }
                            />
                          </div>
                          <div className="flex items-center justify-between">
                            <Label className="text-xs">Include Audio</Label>
                            <Switch
                              checked={aiSettings.includeAudio}
                              onCheckedChange={(checked) => 
                                setAiSettings({...aiSettings, includeAudio: checked})
                              }
                            />
                          </div>
                        </CollapsibleContent>
                      </Collapsible>

                      {/* Generate Button */}
                      <div className="pt-4">
                        <Button 
                          onClick={handleGenerateContent}
                          disabled={!selectedContentType || isGenerating}
                          className="w-full bg-emerald-600 hover:bg-emerald-700"
                        >
                          {isGenerating ? (
                            <>
                              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                              Generating...
                            </>
                          ) : (
                            <>
                              <Wand2 className="w-4 h-4 mr-2" />
                              Generate Content ({getEstimatedCost()} AI Coins)
                            </>
                          )}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </CollapsibleContent>
              </Collapsible>
            </div>

            {/* Center Panel - Lesson Content */}
            <div className="flex-1 min-w-0">
              <Card>
                <CardHeader>
                  <div className="space-y-4">
                    <Input
                      placeholder="Lesson Title"
                      value={lessonTitle}
                      onChange={(e) => setLessonTitle(e.target.value)}
                      className="text-xl font-semibold"
                    />
                    <Textarea
                      placeholder="Lesson Description (optional)"
                      value={lessonDescription}
                      onChange={(e) => setLessonDescription(e.target.value)}
                      className="min-h-[60px]"
                    />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold">Lesson Content</h3>
                      <Badge variant="secondary">{blocks.length} blocks</Badge>
                    </div>
                    
                    {blocks.length === 0 ? (
                      <div className="text-center py-12 text-gray-500">
                        <BookOpen className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                        <p>No content blocks yet. Generate content using the AI generator or add manually.</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {blocks.map((block, index) => (
                          <Card key={block.id} className="border-l-4 border-l-emerald-500">
                            <CardContent className="p-4">
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <div className="flex items-center gap-2 mb-2">
                                    <Badge variant="outline" className="text-xs">
                                      {block.type.replace('-', ' ')}
                                    </Badge>
                                    <span className="text-sm text-gray-500">#{index + 1}</span>
                                  </div>
                                  <h4 className="font-semibold mb-2">{block.title}</h4>
                                  <div className="text-sm text-gray-600">
                                    {block.type === 'vocabulary-flashcards' && (
                                      <p>{block.content?.flashcards?.length || 0} flashcards</p>
                                    )}
                                    {block.type === 'reading-text' && (
                                      <p>{block.content?.text?.length || 0} characters</p>
                                    )}
                                    {block.type === 'mixed-quiz' && (
                                      <p>{block.content?.questions?.length || 0} questions</p>
                                    )}
                                  </div>
                                </div>
                                <div className="flex items-center gap-2">
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => moveBlock(block.id, 'up')}
                                    disabled={index === 0}
                                  >
                                    ↑
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => moveBlock(block.id, 'down')}
                                    disabled={index === blocks.length - 1}
                                  >
                                    ↓
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => removeBlock(block.id)}
                                    className="text-red-500 hover:text-red-700"
                                  >
                                    <X className="w-4 h-4" />
                                  </Button>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Right Panel - Content Library */}
            <div className={`${showContentLibrary ? 'w-96' : 'w-12'} transition-all duration-300 flex-shrink-0`}>
              <Collapsible open={showContentLibrary} onOpenChange={setShowContentLibrary}>
                <CollapsibleTrigger asChild>
                  <Button variant="outline" className={`${showContentLibrary ? 'w-full' : 'w-12 h-12'} justify-between mb-4`}>
                    {showContentLibrary ? (
                      <>
                        <div className="flex items-center gap-2">
                          <Puzzle className="w-4 h-4" />
                          Content Library
                        </div>
                        <ChevronRight className="w-4 h-4" />
                      </>
                    ) : (
                      <Puzzle className="w-4 h-4" />
                    )}
                  </Button>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <Card className="border-emerald-200">
                    <CardHeader className="pb-4">
                      <CardTitle className="text-lg">Language Content Types</CardTitle>
                    </CardHeader>
                    <CardContent className="max-h-[600px] overflow-y-auto">
                      <div className="space-y-4">
                        {Object.entries(groupedContentTypes).map(([category, types]) => (
                          <div key={category}>
                            <h4 className="font-semibold text-sm text-gray-700 mb-2">{category}</h4>
                            <div className="space-y-2">
                              {types.map(type => (
                                <Button
                                  key={type.id}
                                  variant={selectedContentType === type.id ? "default" : "outline"}
                                  className={`w-full justify-start text-left h-auto p-3 ${
                                    selectedContentType === type.id 
                                      ? 'bg-emerald-100 border-emerald-300' 
                                      : 'hover:bg-emerald-50'
                                  }`}
                                  onClick={() => setSelectedContentType(type.id)}
                                >
                                  <div className="flex items-start gap-3 w-full">
                                    <div className="text-emerald-600 mt-1 flex-shrink-0">
                                      {type.icon}
                                    </div>
                                    <div className="flex-1 text-left min-w-0 overflow-hidden">
                                      <div className="font-medium text-sm mb-1">{type.title}</div>
                                      <div className="text-xs text-gray-600 leading-relaxed break-words">
                                        {type.description}
                                      </div>
                                      <div className="text-xs text-emerald-600 mt-2 font-medium">
                                        {type.estimatedCost} AI Coins
                                      </div>
                                    </div>
                                  </div>
                                </Button>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </CollapsibleContent>
              </Collapsible>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}