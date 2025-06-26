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
import { Badge } from '@/components/ui/badge';
import { 
  Sparkles, Brain, Lightbulb, Code, Image, Video, FileText, 
  HelpCircle, Zap, Settings, Eye, Save, Share, ArrowLeft,
  Plus, Trash2, MoveUp, MoveDown, RotateCcw, TrendingUp,
  Users, Clock, Target, Palette, Volume2, Play
} from 'lucide-react';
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
  // Enhanced options
  contentLanguage: string;
  writingStyle: string;
  textBlockLength: string;
  flashcardCount: number;
  quizQuestionCount: number;
  includeExamples: boolean;
  difficultyLevel: string;
  contentTone: string;
}

interface AdvancedAILessonEditorProps {
  courseId?: number;
  lessonId?: number;
  lesson?: any;
  onSave: (data: any) => Promise<void>;
  onCancel: () => void;
}

// Estimate content cost based on content type and model
function estimateContentCost(contentType: string, modelId: string) {
  const model = AI_MODELS.find(m => m.id === modelId) || AI_MODELS[0];
  const estimatedTokens = model.estimatedTokens[contentType as keyof typeof model.estimatedTokens] || 500;
  const aiCoins = Math.round(estimatedTokens * model.costPerToken * 100) / 100;
  
  return {
    aiCoins,
    contentType,
    estimatedTokens
  };
}

export default function AdvancedAILessonEditor({ 
  courseId, 
  lessonId, 
  lesson, 
  onSave, 
  onCancel 
}: AdvancedAILessonEditorProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [title, setTitle] = useState(lesson?.title || '');
  const [description, setDescription] = useState(lesson?.description || '');
  const [blocks, setBlocks] = useState<LessonBlock[]>(lesson?.blocks || []);
  const [selectedContentType, setSelectedContentType] = useState('flashcards');
  const [previewMode, setPreviewMode] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState<string[]>([]);
  const [showAiDialog, setShowAiDialog] = useState(false);
  const [showAiAssistant, setShowAiAssistant] = useState(false);
  const [previewContent, setPreviewContent] = useState<any>(null);
  const [smartFeedbackMode, setSmartFeedbackMode] = useState(false);
  const [activePreviewTab, setActivePreviewTab] = useState<'preview' | 'raw' | 'suggestion'>('preview');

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
    addEmojiVisuals: true,
    // Enhanced options
    contentLanguage: 'en',
    writingStyle: 'educational',
    textBlockLength: 'paragraph',
    flashcardCount: 5,
    quizQuestionCount: 3,
    includeExamples: true,
    difficultyLevel: 'mixed',
    contentTone: 'neutral'
  });

  const getCurrentModelConfig = () => {
    return AI_MODELS.find(m => m.id === aiState.selectedModel) || AI_MODELS[0];
  };

  const handleAICommand = async () => {
    if (!aiState.command.trim()) {
      toast({
        title: "Error",
        description: "Please enter a command for AI generation",
        variant: "destructive"
      });
      return;
    }

    setAiState(prev => ({ ...prev, isGenerating: true }));

    try {
      const response = await apiRequest(`/api/ai/advanced-generate`, {
        method: 'POST',
        body: JSON.stringify({
          command: aiState.command,
          model: aiState.selectedModel,
          settings: {
            creativity: aiState.creativity,
            technicalDepth: aiState.technicalDepth,
            outputLength: aiState.outputLength,
            autoFormat: aiState.autoFormat,
            generateMultipleLevels: aiState.generateMultipleLevels,
            addEmojiVisuals: aiState.addEmojiVisuals,
            contentLanguage: aiState.contentLanguage,
            writingStyle: aiState.writingStyle,
            textBlockLength: aiState.textBlockLength,
            flashcardCount: aiState.flashcardCount,
            quizQuestionCount: aiState.quizQuestionCount,
            includeExamples: aiState.includeExamples,
            difficultyLevel: aiState.difficultyLevel,
            contentTone: aiState.contentTone
          },
          context: {
            title,
            description,
            existingBlocks: blocks.length,
            courseId
          }
        })
      });

      if (response.content) {
        // Ensure content structure matches what the frontend expects
        let processedContent = response.content;
        const blockType = response.blockType || selectedContentType;
        
        // Fix content structure for different block types
        if (blockType === 'text') {
          if (response.content.html) {
            // Already has HTML structure
            processedContent = { html: response.content.html };
          } else if (response.content.text) {
            // Has text field, use it as HTML
            processedContent = { html: response.content.text };
          } else if (typeof response.content === 'string') {
            // Raw string content, use as HTML
            processedContent = { html: response.content };
          } else {
            // Fallback: convert content to HTML
            processedContent = { html: JSON.stringify(response.content) };
          }
        }

        const newBlock: LessonBlock = {
          id: Date.now().toString(),
          type: blockType,
          content: processedContent,
          aiGenerated: true,
          metadata: {
            aiModel: aiState.selectedModel,
            confidence: response.confidence,
            suggestions: response.suggestions
          }
        };

        setBlocks(prev => [...prev, newBlock]);
        setAiSuggestions(response.suggestions || []);
        setPreviewContent(response.content); // Set preview content for live preview
        
        toast({
          title: "Content Generated!",
          description: `Successfully created ${blockType} content with ${response.confidence}% confidence`,
        });
      }
    } catch (error) {
      console.error('AI generation failed:', error);
      toast({
        title: "Generation Failed",
        description: "Failed to generate content. Please try again.",
        variant: "destructive"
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
    setBlocks([...blocks, newBlock]);
  };

  const getDefaultContent = (type: string) => {
    switch (type) {
      case 'text':
        return { html: '<p>Start writing your content here...</p>' };
      case 'flashcards':
        return { cards: [{ front: 'Question', back: 'Answer' }] };
      case 'quiz':
        return { questions: [{ question: 'Sample question?', options: ['A', 'B', 'C', 'D'], correct: 0 }] };
      default:
        return {};
    }
  };

  const updateBlock = (blockId: string, content: any) => {
    setBlocks(blocks.map(block => 
      block.id === blockId ? { ...block, content } : block
    ));
  };

  const deleteBlock = (blockId: string) => {
    setBlocks(blocks.filter(block => block.id !== blockId));
  };

  const handleSave = async () => {
    if (!title.trim()) {
      toast({
        title: "Error",
        description: "Please enter a lesson title",
        variant: "destructive"
      });
      return;
    }

    setIsSubmitting(true);
    try {
      await onSave({
        title: title.trim(),
        description: description.trim(),
        blocks,
        courseId
      });
      
      toast({
        title: "Success",
        description: "Lesson saved successfully",
      });
    } catch (error) {
      console.error('Save failed:', error);
      toast({
        title: "Error",
        description: "Failed to save lesson. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderBlock = (block: LessonBlock) => {
    return (
      <Card key={block.id} className="mb-4">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium capitalize">
            {block.type} Block
          </CardTitle>
          <div className="flex space-x-2">
            {block.aiGenerated && (
              <Badge variant="secondary" className="text-xs">
                <Sparkles className="h-3 w-3 mr-1" />
                AI Generated
              </Badge>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => deleteBlock(block.id)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {renderBlockContent(block)}
        </CardContent>
      </Card>
    );
  };

  const renderBlockContent = (block: LessonBlock) => {
    switch (block.type) {
      case 'text':
        return (
          <RichTextEditor 
            value={block.content.html || ''} 
            onChange={(html) => updateBlock(block.id, { html })}
          />
        );
      case 'flashcards':
        return (
          <div className="space-y-2">
            {block.content.cards?.map((card: any, index: number) => (
              <div key={index} className="grid grid-cols-2 gap-2">
                <Input 
                  placeholder="Front of card"
                  value={card.front}
                  onChange={(e) => {
                    const newCards = [...block.content.cards];
                    newCards[index].front = e.target.value;
                    updateBlock(block.id, { cards: newCards });
                  }}
                />
                <Input 
                  placeholder="Back of card"
                  value={card.back}
                  onChange={(e) => {
                    const newCards = [...block.content.cards];
                    newCards[index].back = e.target.value;
                    updateBlock(block.id, { cards: newCards });
                  }}
                />
              </div>
            ))}
          </div>
        );
      case 'quiz':
        return (
          <div className="space-y-4">
            {block.content.questions?.map((q: any, index: number) => (
              <div key={index} className="border p-4 rounded">
                <Input 
                  placeholder="Question"
                  value={q.question}
                  className="mb-2"
                  onChange={(e) => {
                    const newQuestions = [...block.content.questions];
                    newQuestions[index].question = e.target.value;
                    updateBlock(block.id, { questions: newQuestions });
                  }}
                />
                <div className="grid grid-cols-2 gap-2">
                  {q.options?.map((option: string, optIndex: number) => (
                    <Input 
                      key={optIndex}
                      placeholder={`Option ${optIndex + 1}`}
                      value={option}
                      onChange={(e) => {
                        const newQuestions = [...block.content.questions];
                        newQuestions[index].options[optIndex] = e.target.value;
                        updateBlock(block.id, { questions: newQuestions });
                      }}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        );
      default:
        return <div>Content block type: {block.type}</div>;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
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
              <Button 
                variant="outline" 
                onClick={() => setShowAiAssistant(!showAiAssistant)}
                className={showAiAssistant ? 'bg-purple-100 border-purple-300' : ''}
              >
                <Brain className="h-4 w-4 mr-2" />
                AI Assistant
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
          <div className={`${showAiAssistant ? 'col-span-8' : 'col-span-12'} transition-all duration-300`}>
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
                    <SelectTrigger className="w-48">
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
                </div>
                
                {/* Cost Display */}
                {aiState.command && (
                  <div className="bg-gray-50 rounded-lg p-3 border mt-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                        <span className="text-gray-700 text-sm font-medium">
                          Cost: {estimateContentCost(selectedContentType, aiState.selectedModel).aiCoins} AI Coins
                        </span>
                      </div>
                      <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                        {getCurrentModelConfig().quality}
                      </Badge>
                    </div>
                    <div className="text-gray-600 text-xs mt-1">
                      {getCurrentModelConfig().name} • {estimateContentCost(selectedContentType, aiState.selectedModel).estimatedTokens} tokens • {selectedContentType}
                    </div>
                  </div>
                )}

                {/* Advanced Options Toggle */}
                <div className="mt-4">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setAiState(prev => ({ ...prev, showAdvancedOptions: !prev.showAdvancedOptions }))}
                    className="text-gray-600 hover:text-gray-800"
                  >
                    <Settings className="h-4 w-4 mr-2" />
                    {aiState.showAdvancedOptions ? 'Hide' : 'Show'} Advanced Options
                  </Button>
                </div>

                {/* Advanced Options Panel */}
                {aiState.showAdvancedOptions && (
                  <div className="mt-4 p-4 bg-gray-50 rounded-lg border space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      {/* Language Selection */}
                      <div>
                        <Label className="text-sm font-medium text-gray-700">Content Language</Label>
                        <Select 
                          value={aiState.contentLanguage} 
                          onValueChange={(value) => setAiState(prev => ({ ...prev, contentLanguage: value }))}
                        >
                          <SelectTrigger className="mt-1">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="en">English</SelectItem>
                            <SelectItem value="es">Spanish</SelectItem>
                            <SelectItem value="fr">French</SelectItem>
                            <SelectItem value="de">German</SelectItem>
                            <SelectItem value="it">Italian</SelectItem>
                            <SelectItem value="pl">Polish</SelectItem>
                            <SelectItem value="pt">Portuguese</SelectItem>
                            <SelectItem value="ru">Russian</SelectItem>
                            <SelectItem value="zh">Chinese</SelectItem>
                            <SelectItem value="ja">Japanese</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Writing Style */}
                      <div>
                        <Label className="text-sm font-medium text-gray-700">Writing Style</Label>
                        <Select 
                          value={aiState.writingStyle} 
                          onValueChange={(value) => setAiState(prev => ({ ...prev, writingStyle: value }))}
                        >
                          <SelectTrigger className="mt-1">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="educational">Educational</SelectItem>
                            <SelectItem value="conversational">Conversational</SelectItem>
                            <SelectItem value="academic">Academic</SelectItem>
                            <SelectItem value="simple">Simple & Clear</SelectItem>
                            <SelectItem value="engaging">Engaging & Fun</SelectItem>
                            <SelectItem value="professional">Professional</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Content Tone */}
                      <div>
                        <Label className="text-sm font-medium text-gray-700">Content Tone</Label>
                        <Select 
                          value={aiState.contentTone} 
                          onValueChange={(value) => setAiState(prev => ({ ...prev, contentTone: value }))}
                        >
                          <SelectTrigger className="mt-1">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="neutral">Neutral</SelectItem>
                            <SelectItem value="friendly">Friendly</SelectItem>
                            <SelectItem value="formal">Formal</SelectItem>
                            <SelectItem value="enthusiastic">Enthusiastic</SelectItem>
                            <SelectItem value="encouraging">Encouraging</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Text Block Length */}
                      <div>
                        <Label className="text-sm font-medium text-gray-700">Text Block Length</Label>
                        <Select 
                          value={aiState.textBlockLength} 
                          onValueChange={(value) => setAiState(prev => ({ ...prev, textBlockLength: value }))}
                        >
                          <SelectTrigger className="mt-1">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="sentence">Single Sentence</SelectItem>
                            <SelectItem value="paragraph">Paragraph</SelectItem>
                            <SelectItem value="section">Full Section</SelectItem>
                            <SelectItem value="comprehensive">Comprehensive</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    {/* Content-Specific Options */}
                    {selectedContentType === 'flashcards' && (
                      <div className="grid grid-cols-3 gap-4">
                        <div>
                          <Label className="text-sm font-medium text-gray-700">Number of Flashcards</Label>
                          <Select 
                            value={aiState.flashcardCount.toString()} 
                            onValueChange={(value) => setAiState(prev => ({ ...prev, flashcardCount: parseInt(value) }))}
                          >
                            <SelectTrigger className="mt-1">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="3">3 Cards</SelectItem>
                              <SelectItem value="5">5 Cards</SelectItem>
                              <SelectItem value="10">10 Cards</SelectItem>
                              <SelectItem value="15">15 Cards</SelectItem>
                              <SelectItem value="20">20 Cards</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label className="text-sm font-medium text-gray-700">Difficulty Level</Label>
                          <Select 
                            value={aiState.difficultyLevel} 
                            onValueChange={(value) => setAiState(prev => ({ ...prev, difficultyLevel: value }))}
                          >
                            <SelectTrigger className="mt-1">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="beginner">Beginner</SelectItem>
                              <SelectItem value="intermediate">Intermediate</SelectItem>
                              <SelectItem value="advanced">Advanced</SelectItem>
                              <SelectItem value="mixed">Mixed Levels</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="flex items-center space-x-2 mt-6">
                          <input
                            type="checkbox"
                            id="includeExamples"
                            checked={aiState.includeExamples}
                            onChange={(e) => setAiState(prev => ({ ...prev, includeExamples: e.target.checked }))}
                            className="h-4 w-4 text-blue-600"
                          />
                          <Label htmlFor="includeExamples" className="text-sm text-gray-700">Include Examples</Label>
                        </div>
                      </div>
                    )}

                    {selectedContentType === 'quiz' && (
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label className="text-sm font-medium text-gray-700">Number of Questions</Label>
                          <Select 
                            value={aiState.quizQuestionCount.toString()} 
                            onValueChange={(value) => setAiState(prev => ({ ...prev, quizQuestionCount: parseInt(value) }))}
                          >
                            <SelectTrigger className="mt-1">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="3">3 Questions</SelectItem>
                              <SelectItem value="5">5 Questions</SelectItem>
                              <SelectItem value="10">10 Questions</SelectItem>
                              <SelectItem value="15">15 Questions</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label className="text-sm font-medium text-gray-700">Difficulty Level</Label>
                          <Select 
                            value={aiState.difficultyLevel} 
                            onValueChange={(value) => setAiState(prev => ({ ...prev, difficultyLevel: value }))}
                          >
                            <SelectTrigger className="mt-1">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="beginner">Beginner</SelectItem>
                              <SelectItem value="intermediate">Intermediate</SelectItem>
                              <SelectItem value="advanced">Advanced</SelectItem>
                              <SelectItem value="mixed">Mixed Levels</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    )}
                  </div>
                )}
                    
                <Button 
                  onClick={handleAICommand}
                  disabled={aiState.isGenerating}
                  className="bg-blue-600 text-white hover:bg-blue-700 mt-4"
                >
                  {aiState.isGenerating ? (
                    <>
                      <div className="animate-spin h-4 w-4 mr-2 border-2 border-white border-t-transparent rounded-full" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Zap className="h-4 w-4 mr-2" />
                      Generate Content
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* AI Assistant Sidebar */}
          {showAiAssistant && (
            <div className="col-span-4">
              <Card className="border border-purple-200 bg-gradient-to-br from-purple-50 to-indigo-50">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Brain className="h-5 w-5 text-purple-600" />
                      AI Assistant
                    </CardTitle>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowAiAssistant(false)}
                      className="h-8 w-8 p-0"
                    >
                      ×
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Smart Feedback Toggle */}
                  <div className="flex items-center justify-between p-3 bg-white rounded-lg border">
                    <span className="text-sm font-medium">Smart Review</span>
                    <Button
                      variant={smartFeedbackMode ? "default" : "outline"}
                      size="sm"
                      onClick={() => setSmartFeedbackMode(!smartFeedbackMode)}
                    >
                      {smartFeedbackMode ? "ON" : "OFF"}
                    </Button>
                  </div>

                  {/* AI Suggestions */}
                  <div className="space-y-2">
                    <h4 className="font-medium text-sm text-gray-700">Suggestions</h4>
                    {aiSuggestions.length > 0 ? (
                      <div className="space-y-2">
                        {aiSuggestions.map((suggestion, index) => (
                          <div key={index} className="p-3 bg-white rounded-lg border text-sm">
                            <Lightbulb className="h-4 w-4 text-yellow-500 inline mr-2" />
                            {suggestion}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-gray-500 italic">Generate content to see AI suggestions</p>
                    )}
                  </div>

                  {/* Quick Actions */}
                  <div className="space-y-2">
                    <h4 className="font-medium text-sm text-gray-700">Quick Actions</h4>
                    <div className="grid grid-cols-1 gap-2">
                      <Button variant="outline" size="sm" className="justify-start">
                        <Target className="h-4 w-4 mr-2" />
                        Auto-generate Quiz
                      </Button>
                      <Button variant="outline" size="sm" className="justify-start">
                        <Palette className="h-4 w-4 mr-2" />
                        Suggest Visuals
                      </Button>
                      <Button variant="outline" size="sm" className="justify-start">
                        <Users className="h-4 w-4 mr-2" />
                        Translate Content
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Lesson Content */}
          <div className={`${showAiAssistant ? 'col-span-8' : 'col-span-8'} space-y-6`}>
            <div className="space-y-6">
              {/* Visual Course Map */}
              <Card className="border border-indigo-200 bg-gradient-to-r from-indigo-50 to-purple-50">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-indigo-600" />
                    Lesson Progress Map
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center space-x-4 overflow-x-auto pb-2">
                    {[
                      { step: 'Setup', icon: '⚙️', status: 'completed', desc: 'Basic info' },
                      { step: 'Content', icon: '📝', status: 'current', desc: 'Add blocks' },
                      { step: 'Flashcards', icon: '🧠', status: blocks.some(b => b.type === 'flashcards') ? 'completed' : 'locked', desc: `${blocks.filter(b => b.type === 'flashcards').length} cards` },
                      { step: 'Quiz', icon: '❓', status: blocks.some(b => b.type === 'quiz') ? 'completed' : 'locked', desc: `${blocks.filter(b => b.type === 'quiz').length} questions` },
                      { step: 'Review', icon: '🔍', status: smartFeedbackMode ? 'current' : 'locked', desc: 'AI feedback' },
                      { step: 'Publish', icon: '🚀', status: 'locked', desc: 'Go live' }
                    ].map((item, index) => (
                      <div key={item.step} className="flex items-center">
                        <div className={`flex flex-col items-center min-w-[80px] ${
                          item.status === 'completed' ? 'text-green-600' :
                          item.status === 'current' ? 'text-blue-600' :
                          'text-gray-400'
                        }`}>
                          <div className={`w-12 h-12 rounded-full flex items-center justify-center text-lg border-2 ${
                            item.status === 'completed' ? 'bg-green-100 border-green-300' :
                            item.status === 'current' ? 'bg-blue-100 border-blue-300 animate-pulse' :
                            'bg-gray-100 border-gray-300'
                          }`}>
                            {item.icon}
                          </div>
                          <div className="text-xs font-medium mt-1">{item.step}</div>
                          <div className="text-xs text-gray-500 text-center">{item.desc}</div>
                        </div>
                        {index < 5 && (
                          <div className={`w-8 h-0.5 mx-2 ${
                            item.status === 'completed' ? 'bg-green-300' : 'bg-gray-300'
                          }`} />
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Basic Info */}
              <Card>
                <CardHeader>
                  <CardTitle>Lesson Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="title">Title</Label>
                    <Input
                      id="title"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Enter lesson title..."
                    />
                  </div>
                  <div>
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Enter lesson description..."
                      rows={3}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Content Blocks */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold">Lesson Content</h3>
                  <Button
                    variant="outline"
                    onClick={() => setShowAiDialog(true)}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add Content Block
                  </Button>
                </div>

                {/* Dynamic Preview Panel */}
                {previewContent && (
                  <Card className="mb-6 border-blue-200 bg-blue-50">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-lg flex items-center gap-2">
                          <Eye className="h-5 w-5 text-blue-600" />
                          Live Preview
                        </CardTitle>
                        <div className="flex items-center gap-1">
                          {['preview', 'raw', 'suggestion'].map((tab) => (
                            <Button
                              key={tab}
                              variant={activePreviewTab === tab ? "default" : "ghost"}
                              size="sm"
                              onClick={() => setActivePreviewTab(tab as any)}
                            >
                              {tab === 'preview' && 'Card View'}
                              {tab === 'raw' && 'Raw Text'}
                              {tab === 'suggestion' && 'AI Suggestion'}
                            </Button>
                          ))}
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      {activePreviewTab === 'preview' && (
                        <div className="space-y-3">
                          {selectedContentType === 'flashcards' && Array.isArray(previewContent) && (
                            <div className="grid gap-3">
                              {previewContent.map((card: any, index: number) => (
                                <div key={index} className="bg-white p-4 rounded-lg border shadow-sm">
                                  <div className="font-medium text-sm text-gray-600 mb-2">Card {index + 1}</div>
                                  <div className="mb-3">
                                    <div className="text-sm font-medium text-gray-700">Front:</div>
                                    <div className="text-gray-900">{card.front}</div>
                                  </div>
                                  <div>
                                    <div className="text-sm font-medium text-gray-700">Back:</div>
                                    <div className="text-gray-900">{card.back}</div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                          {selectedContentType === 'quiz' && Array.isArray(previewContent) && (
                            <div className="space-y-4">
                              {previewContent.map((question: any, index: number) => (
                                <div key={index} className="bg-white p-4 rounded-lg border shadow-sm">
                                  <div className="font-medium text-sm text-gray-600 mb-2">Question {index + 1}</div>
                                  <div className="font-medium mb-3">{question.question}</div>
                                  <div className="space-y-2">
                                    {question.options?.map((option: string, optIndex: number) => (
                                      <div 
                                        key={optIndex} 
                                        className={`p-2 rounded ${
                                          optIndex === question.correctAnswer 
                                            ? 'bg-green-100 border border-green-300' 
                                            : 'bg-gray-50 border'
                                        }`}
                                      >
                                        {String.fromCharCode(65 + optIndex)}. {option}
                                      </div>
                                    ))}
                                  </div>
                                  {question.explanation && (
                                    <div className="mt-3 p-3 bg-blue-50 rounded text-sm">
                                      <strong>Explanation:</strong> {question.explanation}
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}
                          {selectedContentType === 'text' && (
                            <div className="bg-white p-4 rounded-lg border shadow-sm">
                              <div dangerouslySetInnerHTML={{ __html: previewContent }} />
                            </div>
                          )}
                        </div>
                      )}
                      {activePreviewTab === 'raw' && (
                        <div className="bg-gray-900 text-green-400 p-4 rounded-lg font-mono text-sm overflow-auto max-h-64">
                          <pre>{JSON.stringify(previewContent, null, 2)}</pre>
                        </div>
                      )}
                      {activePreviewTab === 'suggestion' && (
                        <div className="space-y-3">
                          <div className="text-sm text-gray-600">AI-powered content analysis and suggestions:</div>
                          <div className="space-y-2">
                            <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-sm">
                              <Lightbulb className="h-4 w-4 text-yellow-600 inline mr-2" />
                              Content complexity appears suitable for {aiState.difficultyLevel} level
                            </div>
                            <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm">
                              <Target className="h-4 w-4 text-blue-600 inline mr-2" />
                              Consider adding visual aids to enhance comprehension
                            </div>
                            <div className="p-3 bg-green-50 border border-green-200 rounded-lg text-sm">
                              <TrendingUp className="h-4 w-4 text-green-600 inline mr-2" />
                              Content structure follows educational best practices
                            </div>
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )}

                {blocks.length === 0 ? (
                  <Card className="border-dashed">
                    <CardContent className="flex flex-col items-center justify-center py-12">
                      <FileText className="h-12 w-12 text-gray-400 mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No content blocks yet</h3>
                      <p className="text-gray-500 text-center mb-4">
                        Start building your lesson by adding content blocks or using AI generation
                      </p>
                      <Button onClick={() => addContentBlock('text')}>
                        <Plus className="h-4 w-4 mr-2" />
                        Add Your First Block
                      </Button>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="space-y-4">
                    {blocks.map(renderBlock)}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="col-span-4">
            <div className="space-y-6">
              {/* AI Suggestions */}
              {aiSuggestions.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Lightbulb className="h-5 w-5 mr-2 text-yellow-500" />
                      AI Suggestions
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {aiSuggestions.map((suggestion, idx) => (
                        <div
                          key={idx}
                          className="p-2 bg-gray-50 rounded text-sm cursor-pointer hover:bg-gray-100"
                          onClick={() => setAiState(prev => ({ ...prev, command: suggestion }))}
                        >
                          {suggestion}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Content Block Library */}
              <Card>
                <CardHeader>
                  <CardTitle>Content Blocks</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-2">
                    {CONTENT_BLOCKS.map(block => {
                      const IconComponent = block.icon;
                      return (
                        <Button
                          key={block.type}
                          variant="outline"
                          className="h-auto p-3 flex flex-col items-center space-y-2"
                          onClick={() => addContentBlock(block.type)}
                        >
                          <IconComponent className="h-6 w-6" />
                          <span className="text-xs text-center">{block.label}</span>
                        </Button>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}