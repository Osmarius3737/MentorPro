import React, { useState, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  Sparkles, Brain, Lightbulb, Code, Image, Video, FileText, 
  HelpCircle, Zap, Settings, Eye, Save, Share, ArrowLeft,
  Plus, Trash2, MoveUp, MoveDown, RotateCcw, TrendingUp,
  Users, Clock, Target, Palette, Volume2, Play
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import RichTextEditor from '@/components/RichTextEditor';

// AI Models Configuration with Token-Based Pricing
const AI_MODELS = [
  { 
    id: 'gpt-3.5-turbo', 
    name: 'GPT-3.5 Turbo', 
    description: 'Low cost, fast generation', 
    icon: '💡',
    quality: 'basic',
    costPerToken: 0.007, // 0.007 AI Coins per token
    estimatedTokens: { flashcard: 100, quiz: 300, text: 500, lesson: 1000 }
  },
  { 
    id: 'gpt-4-turbo', 
    name: 'GPT-4 Turbo', 
    description: 'Balanced quality and speed', 
    icon: '🚀',
    quality: 'premium',
    costPerToken: 0.08, // 0.08 AI Coins per token
    estimatedTokens: { flashcard: 100, quiz: 300, text: 500, lesson: 1000 }
  },
  { 
    id: 'gpt-4', 
    name: 'GPT-4', 
    description: 'Highest quality content', 
    icon: '🧠',
    quality: 'ultra',
    costPerToken: 0.18, // 0.18 AI Coins per token
    estimatedTokens: { flashcard: 100, quiz: 300, text: 500, lesson: 1000 }
  }
];

// Content Block Types
const CONTENT_BLOCKS = [
  { type: 'text', icon: FileText, label: 'Rich Text', color: 'bg-blue-500' },
  { type: 'flashcards', icon: Brain, label: 'Flashcard Generator', color: 'bg-purple-500' },
  { type: 'quiz', icon: HelpCircle, label: 'Adaptive Quiz Builder', color: 'bg-green-500' },
  { type: 'code', icon: Code, label: 'Code Sandbox', color: 'bg-orange-500' },
  { type: 'knowledge-graph', icon: Zap, label: 'Knowledge Graph', color: 'bg-pink-500' },
  { type: 'image', icon: Image, label: 'AI-Generated Image', color: 'bg-indigo-500' },
  { type: 'video', icon: Video, label: 'Video Content', color: 'bg-red-500' },
  { type: 'audio', icon: Volume2, label: 'Audio/Podcast', color: 'bg-yellow-500' }
];

// Quiz Types
const QUIZ_TYPES = [
  { id: 'mcq', label: 'Multiple Choice', icon: '📝' },
  { id: 'fill-blank', label: 'Fill in the Blank', icon: '✏️' },
  { id: 'code-debug', label: 'Code Debugging', icon: '🐛' },
  { id: 'diagram-label', label: 'Diagram Labeling', icon: '🎯' }
];

interface LessonBlock {
  id: string;
  type: string;
  content: any;
  aiGenerated?: boolean;
  metadata?: {
    aiModel?: string;
    confidence?: number;
    suggestions?: string[];
  };
}

interface AIGenerationState {
  isGenerating: boolean;
  selectedModel: string;
  creativity: number;
  technicalDepth: string;
  outputLength: string;
  command: string;
  showAdvancedOptions: boolean;
  autoFormat: boolean;
  generateMultipleLevels: boolean;
  addEmojiVisuals: boolean;
}

interface AdvancedAILessonEditorProps {
  courseId?: number;
  lessonId?: number;
  lesson?: any;
  onSave: (data: any) => Promise<void>;
  onCancel: () => void;
}

const AdvancedAILessonEditor: React.FC<AdvancedAILessonEditorProps> = ({
  courseId,
  lessonId,
  lesson,
  onSave,
  onCancel
}) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Lesson state
  const [title, setTitle] = useState(lesson?.title || '');
  const [description, setDescription] = useState(lesson?.description || '');
  const [blocks, setBlocks] = useState<LessonBlock[]>(lesson?.content?.blocks || []);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState('editor');
  const [previewMode, setPreviewMode] = useState(false);

  // AI Generation state
  const [aiState, setAiState] = useState<AIGenerationState>({
    isGenerating: false,
    selectedModel: 'gpt-3.5-turbo',
    creativity: 70,
    technicalDepth: 'intermediate',
    outputLength: 'medium',
    command: '',
    showAdvancedOptions: false,
    autoFormat: true,
    generateMultipleLevels: false,
    addEmojiVisuals: true
  });

  // AI Suggestions state
  const [aiSuggestions, setAiSuggestions] = useState<string[]>([]);
  const [showAiDialog, setShowAiDialog] = useState(false);
  const [selectedBlockType, setSelectedBlockType] = useState<string>('text');
  const [selectedContentType, setSelectedContentType] = useState<string>('text');

  // Fetch lesson data if lessonId is provided
  const { data: lessonData } = useQuery({
    queryKey: ['/api/lessons', lessonId],
    enabled: !!lessonId,
  });

  // Load existing lesson data
  useEffect(() => {
    const currentLesson = lesson || lessonData;
    if (currentLesson) {
      setTitle(currentLesson.title || '');
      setDescription(currentLesson.description || '');
      
      // Parse lesson content if it's a string
      let contentBlocks = [];
      if (typeof currentLesson.content === 'string') {
        try {
          const parsed = JSON.parse(currentLesson.content);
          contentBlocks = parsed.blocks || [];
        } catch (e) {
          // If parsing fails, create a single text block with the content
          contentBlocks = [{
            id: Date.now().toString(),
            type: 'text',
            content: currentLesson.content,
            metadata: {}
          }];
        }
      } else if (currentLesson.content?.blocks) {
        contentBlocks = currentLesson.content.blocks;
      }
      
      setBlocks(contentBlocks);
    }
  }, [lesson, lessonData]);

  // Generate AI suggestions based on content
  useEffect(() => {
    if (blocks.length > 0) {
      generateAISuggestions();
    }
  }, [blocks]);

  const generateAISuggestions = async () => {
    try {
      const response = await apiRequest('POST', '/api/ai/suggestions', {
        title,
        blocks: blocks.slice(0, 3), // Send first 3 blocks for context
        model: aiState.selectedModel
      });
      
      const data = await response.json();
      if (data.suggestions) {
        setAiSuggestions(data.suggestions);
      }
    } catch (error) {
      console.error('Failed to generate AI suggestions:', error);
    }
  };

  // Token-based cost estimation function
  const estimateContentCost = (contentType: string, model: string) => {
    const modelConfig = AI_MODELS.find(m => m.id === model);
    if (!modelConfig) return { aiCoins: 0, contentType: 'unknown', estimatedTokens: 0 };

    const estimatedTokens = modelConfig.estimatedTokens;
    
    // Determine content type from command and calculate cost
    let tokenCount = 0;
    let type = 'text';
    
    if (contentType.includes('flashcard') || contentType.includes('fiszka')) {
      tokenCount = estimatedTokens.flashcard;
      type = 'flashcard';
    } else if (contentType.includes('quiz') || contentType.includes('test')) {
      tokenCount = estimatedTokens.quiz;
      type = 'quiz';
    } else if (contentType.includes('lesson') || contentType.includes('lekcja')) {
      tokenCount = estimatedTokens.lesson;
      type = 'lesson';
    } else {
      tokenCount = estimatedTokens.text;
      type = 'text';
    }
    
    const totalCost = Math.ceil(tokenCount * modelConfig.costPerToken * 100) / 100;
    
    return { 
      aiCoins: totalCost, 
      contentType: type, 
      estimatedTokens: tokenCount 
    };
  };

  const getCurrentModelConfig = () => {
    return AI_MODELS.find(m => m.id === aiState.selectedModel) || AI_MODELS[0];
  };

  const handleAICommand = async () => {
    if (!aiState.command.trim()) {
      toast({
        title: "Command Required",
        description: "Please enter an AI command to generate content.",
        variant: "destructive",
      });
      return;
    }

    setAiState(prev => ({ ...prev, isGenerating: true }));

    try {
      const response = await apiRequest('POST', '/api/ai/advanced-generate', {
        command: aiState.command,
        model: aiState.selectedModel,
        settings: {
          creativity: aiState.creativity,
          technicalDepth: aiState.technicalDepth,
          outputLength: aiState.outputLength,
          autoFormat: aiState.autoFormat,
          generateMultipleLevels: aiState.generateMultipleLevels,
          addEmojiVisuals: aiState.addEmojiVisuals
        },
        context: {
          title,
          description,
          existingBlocks: blocks.length,
          courseId
        }
      });

      const data = await response.json();
      if (data.content) {
        const newBlock: LessonBlock = {
          id: Date.now().toString(),
          type: data.blockType || selectedBlockType,
          content: data.content,
          aiGenerated: true,
          metadata: {
            aiModel: aiState.selectedModel,
            confidence: data.confidence || 0.85,
            suggestions: data.suggestions || []
          }
        };

        setBlocks(prev => [...prev, newBlock]);
        setAiState(prev => ({ ...prev, command: '' }));
        
        toast({
          title: "Content Generated",
          description: `${data.blockType} content generated successfully using ${aiState.selectedModel}`,
        });
      }
    } catch (error) {
      console.error('AI generation failed:', error);
      toast({
        title: "Generation Failed",
        description: "Failed to generate content. Please check your settings and try again.",
        variant: "destructive",
      });
    } finally {
      setAiState(prev => ({ ...prev, isGenerating: false }));
    }
  };

  const addContentBlock = (type: string) => {
    const newBlock: LessonBlock = {
      id: Date.now().toString(),
      type,
      content: getDefaultContent(type),
      aiGenerated: false
    };
    setBlocks(prev => [...prev, newBlock]);
  };

  const getDefaultContent = (type: string) => {
    switch (type) {
      case 'text': return { text: '<p>Start typing your content here...</p>' };
      case 'flashcards': return { cards: [] };
      case 'quiz': return { questions: [] };
      case 'code': return { language: 'javascript', code: '// Your code here', explanation: '' };
      case 'knowledge-graph': return { nodes: [], connections: [] };
      case 'image': return { url: '', alt: '', caption: '' };
      case 'video': return { url: '', title: '', transcript: '' };
      case 'audio': return { url: '', title: '', transcript: '' };
      default: return {};
    }
  };

  const updateBlock = (blockId: string, content: any) => {
    setBlocks(prev => prev.map(block => 
      block.id === blockId ? { ...block, content } : block
    ));
  };

  const removeBlock = (blockId: string) => {
    setBlocks(prev => prev.filter(block => block.id !== blockId));
  };

  const moveBlock = (blockId: string, direction: 'up' | 'down') => {
    setBlocks(prev => {
      const index = prev.findIndex(block => block.id === blockId);
      if (index === -1) return prev;
      
      const newIndex = direction === 'up' ? index - 1 : index + 1;
      if (newIndex < 0 || newIndex >= prev.length) return prev;
      
      const newBlocks = [...prev];
      [newBlocks[index], newBlocks[newIndex]] = [newBlocks[newIndex], newBlocks[index]];
      return newBlocks;
    });
  };

  const handleSave = async () => {
    if (!title.trim()) {
      toast({
        title: "Title Required",
        description: "Please provide a title for the lesson.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const lessonData = {
        courseId,
        title,
        description,
        content: { blocks },
        metadata: {
          aiGenerated: blocks.some(block => block.aiGenerated),
          aiModelsUsed: Array.from(new Set(blocks.filter(b => b.aiGenerated).map(b => b.metadata?.aiModel).filter(Boolean))),
          totalBlocks: blocks.length,
          blockTypes: Array.from(new Set(blocks.map(b => b.type)))
        }
      };

      await onSave(lessonData);
    } catch (error) {
      console.error('Save failed:', error);
      toast({
        title: "Save Failed",
        description: "Failed to save the lesson. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderBlock = (block: LessonBlock) => {
    const blockConfig = CONTENT_BLOCKS.find(b => b.type === block.type);
    const Icon = blockConfig?.icon || FileText;

    return (
      <motion.div
        key={block.id}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        className="group"
      >
        <Card className={`relative border-l-4 ${block.aiGenerated ? 'border-l-purple-500 bg-purple-50/50' : 'border-l-gray-300'}`}>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className={`p-1 rounded ${blockConfig?.color || 'bg-gray-500'} text-white`}>
                  <Icon className="h-4 w-4" />
                </div>
                <div>
                  <span className="font-medium text-sm">{blockConfig?.label || block.type}</span>
                  {block.aiGenerated && (
                    <Badge variant="secondary" className="ml-2 text-xs">
                      <Sparkles className="h-3 w-3 mr-1" />
                      AI Generated
                    </Badge>
                  )}
                </div>
              </div>
              <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button variant="ghost" size="sm" onClick={() => moveBlock(block.id, 'up')}>
                  <MoveUp className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="sm" onClick={() => moveBlock(block.id, 'down')}>
                  <MoveDown className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="sm" onClick={() => removeBlock(block.id)} className="text-red-500">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {renderBlockContent(block)}
            {block.metadata?.suggestions && block.metadata.suggestions.length > 0 && (
              <div className="mt-3 p-2 bg-blue-50 rounded border-l-2 border-blue-300">
                <p className="text-xs font-medium text-blue-700 mb-1">AI Suggestions:</p>
                <ul className="text-xs text-blue-600 space-y-1">
                  {block.metadata.suggestions.slice(0, 2).map((suggestion, idx) => (
                    <li key={idx}>• {suggestion}</li>
                  ))}
                </ul>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    );
  };

  const renderBlockContent = (block: LessonBlock) => {
    switch (block.type) {
      case 'text':
        return (
          <RichTextEditor
            value={block.content.text || ''}
            onChange={(text) => updateBlock(block.id, { ...block.content, text })}
            placeholder="Start typing your content..."
          />
        );
      
      case 'flashcards':
        return (
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Flashcards ({block.content.cards?.length || 0})</span>
              <Button size="sm" variant="outline" onClick={() => {
                const newCard = { front: 'Question', back: 'Answer' };
                updateBlock(block.id, { 
                  ...block.content, 
                  cards: [...(block.content.cards || []), newCard] 
                });
              }}>
                <Plus className="h-4 w-4 mr-1" />
                Add Card
              </Button>
            </div>
            {block.content.cards?.map((card: any, idx: number) => (
              <div key={idx} className="grid grid-cols-2 gap-2 p-2 border rounded">
                <Input 
                  placeholder="Front"
                  value={card.front}
                  onChange={(e) => {
                    const newCards = [...block.content.cards];
                    newCards[idx] = { ...card, front: e.target.value };
                    updateBlock(block.id, { ...block.content, cards: newCards });
                  }}
                />
                <Input 
                  placeholder="Back"
                  value={card.back}
                  onChange={(e) => {
                    const newCards = [...block.content.cards];
                    newCards[idx] = { ...card, back: e.target.value };
                    updateBlock(block.id, { ...block.content, cards: newCards });
                  }}
                />
              </div>
            ))}
          </div>
        );

      case 'quiz':
        return (
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Quiz Questions ({block.content.questions?.length || 0})</span>
              <Select value={block.content.quizType || 'mcq'} onValueChange={(value) => 
                updateBlock(block.id, { ...block.content, quizType: value })
              }>
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {QUIZ_TYPES.map(type => (
                    <SelectItem key={type.id} value={type.id}>
                      {type.icon} {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button size="sm" variant="outline" onClick={() => {
              const newQuestion = { 
                question: 'Your question here', 
                options: ['Option 1', 'Option 2', 'Option 3', 'Option 4'],
                correct: 0,
                explanation: ''
              };
              updateBlock(block.id, { 
                ...block.content, 
                questions: [...(block.content.questions || []), newQuestion] 
              });
            }}>
              <Plus className="h-4 w-4 mr-1" />
              Add Question
            </Button>
          </div>
        );

      case 'code':
        return (
          <div className="space-y-3">
            <div className="flex space-x-2">
              <Select value={block.content.language || 'javascript'} onValueChange={(value) =>
                updateBlock(block.id, { ...block.content, language: value })
              }>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="javascript">JavaScript</SelectItem>
                  <SelectItem value="python">Python</SelectItem>
                  <SelectItem value="java">Java</SelectItem>
                  <SelectItem value="cpp">C++</SelectItem>
                </SelectContent>
              </Select>
              <Button size="sm" variant="outline">
                <Play className="h-4 w-4 mr-1" />
                Run Code
              </Button>
            </div>
            <Textarea
              value={block.content.code || ''}
              onChange={(e) => updateBlock(block.id, { ...block.content, code: e.target.value })}
              placeholder="// Your code here"
              className="font-mono text-sm"
              rows={8}
            />
            <Textarea
              value={block.content.explanation || ''}
              onChange={(e) => updateBlock(block.id, { ...block.content, explanation: e.target.value })}
              placeholder="Explain what this code does..."
              rows={3}
            />
          </div>
        );

      default:
        return (
          <div className="p-4 text-center text-gray-500 bg-gray-50 rounded">
            Content block type "{block.type}" not yet implemented
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <div className="bg-white border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button variant="ghost" onClick={onCancel}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  {lessonId ? 'Edit Lesson' : 'Create New Lesson'}
                </h1>
                <div className="flex items-center space-x-2 text-sm text-gray-500">
                  <span>AI Model: {AI_MODELS.find(m => m.id === aiState.selectedModel)?.name}</span>
                  <Sparkles className="h-4 w-4 text-purple-500" />
                </div>
              </div>
            </div>
            <div className="flex space-x-2">
              <Button variant="outline" onClick={() => setPreviewMode(!previewMode)}>
                <Eye className="h-4 w-4 mr-2" />
                {previewMode ? 'Edit' : 'Preview'}
              </Button>
              <Button onClick={handleSave} disabled={isSubmitting}>
                <Save className="h-4 w-4 mr-2" />
                {isSubmitting ? 'Saving...' : 'Save'}
              </Button>
              <Button variant="outline">
                <Share className="h-4 w-4 mr-2" />
                Publish
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-12 gap-6">
          {/* AI Content Generator */}
          <div className="col-span-12">
            <Card className="border border-gray-200 bg-white">
              <CardContent className="p-4">
                <div className="flex items-center space-x-2 mb-4">
                  <Brain className="h-5 w-5 text-blue-600" />
                  <span className="font-medium text-gray-900">AI Content Generator</span>
                </div>
                
                {/* Content Type Selection */}
                <div className="mb-4">
                  <Label className="text-sm font-medium text-gray-700 mb-2 block">Content Type</Label>
                  <div className="grid grid-cols-4 gap-2">
                    {[
                      { id: 'flashcards', label: 'Flashcards', icon: '🧠', desc: 'Interactive cards' },
                      { id: 'quiz', label: 'Quiz', icon: '❓', desc: 'Multiple choice tests' },
                      { id: 'text', label: 'Text Content', icon: '📝', desc: 'Rich text blocks' },
                      { id: 'lesson', label: 'Full Lesson', icon: '📚', desc: 'Complete structure' }
                    ].map(type => (
                      <button
                        key={type.id}
                        onClick={() => setSelectedContentType(type.id)}
                        className={`p-3 rounded-lg border text-left transition-colors ${
                          selectedContentType === type.id
                            ? 'border-blue-500 bg-blue-50 text-blue-900'
                            : 'border-gray-200 hover:border-gray-300 text-gray-700'
                        }`}
                      >
                        <div className="text-lg mb-1">{type.icon}</div>
                        <div className="font-medium text-sm">{type.label}</div>
                        <div className="text-xs opacity-75">{type.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex space-x-2">
                  <Input
                    value={aiState.command}
                    onChange={(e) => setAiState(prev => ({ ...prev, command: e.target.value }))}
                    placeholder={`Describe your ${selectedContentType} content...`}
                    className="flex-1"
                  />
                  <Select value={aiState.selectedModel} onValueChange={(value) => 
                    setAiState(prev => ({ ...prev, selectedModel: value }))
                  }>
                    <SelectTrigger className="w-48 bg-white/10 border-white/20 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {AI_MODELS.map(model => (
                        <SelectItem key={model.id} value={model.id}>
                          <div className="flex items-center space-x-2">
                            <span>{model.icon}</span>
                            <div>
                              <div className="font-medium">{model.name}</div>
                              <div className="text-xs text-gray-500">{model.description}</div>
                            </div>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <div className="flex flex-col gap-2">
                    {/* Cost Display */}
                    {aiState.command && (
                      <div className="bg-white/10 rounded-lg p-3 backdrop-blur-sm">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                            <span className="text-white/90 text-sm">
                              Estimated Cost: {estimateContentCost(aiState.command.toLowerCase(), aiState.selectedModel).aiCoins} AI Coins
                            </span>
                          </div>
                          <Badge variant="secondary" className="bg-white/20 text-white">
                            {getCurrentModelConfig().quality}
                          </Badge>
                        </div>
                        <div className="text-white/70 text-xs mt-1">
                          {getCurrentModelConfig().name} • {estimateContentCost(aiState.command.toLowerCase(), aiState.selectedModel).contentType}
                        </div>
                      </div>
                    )}
                    
                    <Button 
                      onClick={handleAICommand}
                      disabled={aiState.isGenerating}
                      className="bg-white text-purple-600 hover:bg-white/90"
                    >
                      {aiState.isGenerating ? (
                        <>
                          <div className="animate-spin h-4 w-4 mr-2 border-2 border-purple-600 border-t-transparent rounded-full" />
                          Generating...
                        </>
                      ) : (
                        <>
                          <Zap className="h-4 w-4 mr-2" />
                          Generate
                        </>
                      )}
                    </Button>
                  </div>
                </div>
                
                {/* Advanced Options Toggle */}
                <div className="mt-4">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setAiState(prev => ({ ...prev, showAdvancedOptions: !prev.showAdvancedOptions }))}
                    className="text-white hover:bg-white/10"
                  >
                    <Settings className="h-4 w-4 mr-2" />
                    Advanced Options
                  </Button>
                  
                  <AnimatePresence>
                    {aiState.showAdvancedOptions && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mt-3 grid grid-cols-3 gap-4"
                      >
                        <div>
                          <Label className="text-white/90 text-xs">Creativity ({aiState.creativity}%)</Label>
                          <Slider
                            value={[aiState.creativity]}
                            onValueChange={(value) => setAiState(prev => ({ ...prev, creativity: value[0] }))}
                            max={100}
                            step={1}
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <Label className="text-white/90 text-xs">Technical Depth</Label>
                          <Select value={aiState.technicalDepth} onValueChange={(value) => 
                            setAiState(prev => ({ ...prev, technicalDepth: value }))
                          }>
                            <SelectTrigger className="mt-1 bg-white/10 border-white/20 text-white">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="beginner">Beginner</SelectItem>
                              <SelectItem value="intermediate">Intermediate</SelectItem>
                              <SelectItem value="advanced">Advanced</SelectItem>
                              <SelectItem value="expert">Expert</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label className="text-white/90 text-xs">Output Length</Label>
                          <Select value={aiState.outputLength} onValueChange={(value) => 
                            setAiState(prev => ({ ...prev, outputLength: value }))
                          }>
                            <SelectTrigger className="mt-1 bg-white/10 border-white/20 text-white">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="short">Short</SelectItem>
                              <SelectItem value="medium">Medium</SelectItem>
                              <SelectItem value="long">Long</SelectItem>
                              <SelectItem value="comprehensive">Comprehensive</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="col-span-8">
            {/* Lesson Metadata */}
            <Card className="mb-6">
              <CardContent className="p-6">
                <div className="space-y-4">
                  <div>
                    <Label>Lesson Title</Label>
                    <Input
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Enter lesson title..."
                      className="text-lg font-semibold"
                    />
                  </div>
                  <div>
                    <Label>Description</Label>
                    <Textarea
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Brief description of what students will learn..."
                      rows={2}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Content Blocks */}
            <div className="space-y-4">
              <AnimatePresence>
                {blocks.map(block => renderBlock(block))}
              </AnimatePresence>
              
              {blocks.length === 0 && (
                <Card className="border-dashed border-2 border-gray-300">
                  <CardContent className="p-12 text-center">
                    <Brain className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No content blocks yet</h3>
                    <p className="text-gray-600 mb-4">Use the AI command bar above or add blocks manually</p>
                    <Button onClick={() => setShowAiDialog(true)}>
                      <Plus className="h-4 w-4 mr-2" />
                      Add Your First Block
                    </Button>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="col-span-4 space-y-6">
            {/* Smart Content Blocks */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Lightbulb className="h-5 w-5 mr-2" />
                  Smart Content Blocks
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {CONTENT_BLOCKS.map(block => {
                  const Icon = block.icon;
                  return (
                    <Button
                      key={block.type}
                      variant="outline"
                      className="w-full justify-start"
                      onClick={() => addContentBlock(block.type)}
                    >
                      <div className={`p-1 rounded ${block.color} text-white mr-3`}>
                        <Icon className="h-4 w-4" />
                      </div>
                      {block.label}
                    </Button>
                  );
                })}
              </CardContent>
            </Card>

            {/* AI Suggestions */}
            {aiSuggestions.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <TrendingUp className="h-5 w-5 mr-2" />
                    AI Suggestions
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {aiSuggestions.slice(0, 3).map((suggestion, idx) => (
                      <div key={idx} className="p-3 bg-blue-50 rounded-lg border-l-2 border-blue-300">
                        <p className="text-sm text-blue-700">{suggestion}</p>
                        <Button size="sm" variant="ghost" className="mt-2 text-blue-600">
                          Apply Suggestion
                        </Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Tools */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Settings className="h-5 w-5 mr-2" />
                  Tools
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button variant="outline" className="w-full justify-start">
                  <Target className="h-4 w-4 mr-2" />
                  Style Check
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <Users className="h-4 w-4 mr-2" />
                  Accessibility Scan
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <RotateCcw className="h-4 w-4 mr-2" />
                  Version History
                </Button>
              </CardContent>
            </Card>

            {/* Performance Stats */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <TrendingUp className="h-5 w-5 mr-2" />
                  Performance
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Style Match</span>
                    <span className="text-sm font-medium">85%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Readability</span>
                    <span className="text-sm font-medium">Good</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Engagement Score</span>
                    <span className="text-sm font-medium">92%</span>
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

export default AdvancedAILessonEditor;