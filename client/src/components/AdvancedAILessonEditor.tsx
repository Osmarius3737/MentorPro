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
  Users, Clock, Target, Palette, Volume2, Play, MessageCircle,
  Map, PenTool, Edit3, Timer, Sword, Camera, Layers, 
  BookOpen, Scale, Briefcase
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

// Content Block Types - Core + 12 New AI-Powered Types
const CONTENT_BLOCKS = [
  // Core Content Types
  { type: 'text', icon: FileText, label: 'Rich Text', color: 'bg-blue-500', category: 'core' },
  { type: 'flashcards', icon: Brain, label: 'Flashcard Generator', color: 'bg-purple-500', category: 'core' },
  { type: 'quiz', icon: HelpCircle, label: 'Adaptive Quiz Builder', color: 'bg-green-500', category: 'core' },
  { type: 'lesson', icon: BookOpen, label: 'Full Lesson', color: 'bg-teal-500', category: 'core' },
  
  // A. Active Production & Role-Play
  { type: 'dialogue-simulator', icon: MessageCircle, label: 'Dialogue Simulator', color: 'bg-emerald-500', category: 'roleplay', description: 'Multi-turn role-play scripts' },
  { type: 'scenario-builder', icon: Map, label: 'Scenario Builder', color: 'bg-cyan-500', category: 'roleplay', description: 'Branching choose-your-path cases' },
  { type: 'writing-prompts', icon: PenTool, label: 'Writing Prompt Pack', color: 'bg-violet-500', category: 'roleplay', description: '5-10 calibrated prompts with model answers' },
  
  // B. Retrieval & Mastery Games  
  { type: 'cloze-generator', icon: Edit3, label: 'Cloze Generator', color: 'bg-amber-500', category: 'games', description: 'Fill-in-the-blank passages' },
  { type: 'speed-drill', icon: Timer, label: 'Speed Drill', color: 'bg-rose-500', category: 'games', description: '60-second rapid-fire Q&A sets' },
  { type: 'boss-battle', icon: Sword, label: 'Boss Battle', color: 'bg-red-600', category: 'games', description: 'End-of-unit mixed quiz with RPG elements' },
  
  // C. Visual & Multimedia
  { type: 'ai-image-flashcards', icon: Camera, label: 'AI Image Flashcards', color: 'bg-pink-500', category: 'visual', description: 'Cards with auto-generated pictures' },
  { type: 'interactive-diagram', icon: Layers, label: 'Interactive Diagram', color: 'bg-indigo-600', category: 'visual', description: 'SVG diagram with draggable labels' },
  { type: 'video-micro-lesson', icon: Video, label: 'Video Micro-Lesson', color: 'bg-orange-600', category: 'visual', description: '1-2 min narrated slideshow script' },
  
  // D. Higher-Order Thinking
  { type: 'case-study', icon: Briefcase, label: 'Case Study Kit', color: 'bg-slate-600', category: 'thinking', description: 'Brief, data set, guiding questions' },
  { type: 'debate-deck', icon: Scale, label: 'Debate Deck', color: 'bg-purple-600', category: 'thinking', description: 'Motion + pro/contra arguments' },
  { type: 'project-brief', icon: Target, label: 'Project Brief', color: 'bg-green-600', category: 'thinking', description: 'Step-by-step mini-project with rubric' },
  
  // Additional Core Types
  { type: 'code', icon: Code, label: 'Code Sandbox', color: 'bg-orange-500', category: 'core' },
  { type: 'audio', icon: Volume2, label: 'Audio/Podcast', color: 'bg-yellow-500', category: 'core' }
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

  // Helper functions
  const getContentTypeDescription = (contentType: string): string => {
    const descriptions: Record<string, string> = {
      'text': 'Rich text content with formatting and structure',
      'flashcards': 'Interactive question-answer card pairs',
      'quiz': 'Multiple choice questions with explanations',
      'lesson': 'Complete lesson with multiple content blocks',
      'code': 'Code examples with explanations',
      'audio': 'Audio content or podcast scripts',
      'dialogue-simulator': 'Interactive conversation practice scenarios',
      'scenario-builder': 'Branching decision-based learning cases',
      'writing-prompts': 'Creative and analytical writing exercises',
      'cloze-generator': 'Fill-in-the-blank comprehension exercises',
      'speed-drill': 'Rapid-fire Q&A for knowledge recall',
      'boss-battle': 'Gamified end-of-unit assessment quiz',
      'ai-image-flashcards': 'Visual flashcards with AI-generated images',
      'interactive-diagram': 'Clickable diagrams with explanations',
      'video-micro-lesson': 'Short video lesson scripts and storyboards',
      'case-study': 'Real-world problem analysis scenarios',
      'debate-deck': 'Structured argument sets for discussions',
      'project-brief': 'Step-by-step mini-project instructions'
    };
    return descriptions[contentType] || 'Educational content block';
  };

  const getContentTypePlaceholder = (contentType: string): string => {
    const placeholders: Record<string, string> = {
      'text': 'Describe the topic you want to explain...',
      'flashcards': 'Topic for flashcards (e.g., "Spanish vocabulary for travel")',
      'quiz': 'Topic for quiz questions (e.g., "World War 2 major events")',
      'lesson': 'Lesson topic and learning objectives...',
      'code': 'Programming concept or language to demonstrate...',
      'audio': 'Audio content topic or script outline...',
      'dialogue-simulator': 'Conversation scenario topic (e.g., "Restaurant ordering in French")',
      'scenario-builder': 'Decision-making scenario topic (e.g., "Ethical business dilemmas")',
      'writing-prompts': 'Writing theme or subject area (e.g., "Creative writing about space exploration")',
      'cloze-generator': 'Text passage topic for fill-in-the-blanks...',
      'speed-drill': 'Subject for rapid-fire Q&A (e.g., "Math multiplication tables")',
      'boss-battle': 'Unit topic for final assessment (e.g., "Ancient Roman Empire")',
      'ai-image-flashcards': 'Visual concept topic (e.g., "Animal classification")',
      'interactive-diagram': 'System or process to diagram (e.g., "Human digestive system")',
      'video-micro-lesson': 'Short lesson topic (e.g., "How photosynthesis works")',
      'case-study': 'Real-world problem area (e.g., "Environmental conservation challenges")',
      'debate-deck': 'Debate topic (e.g., "Should AI replace human teachers?")',
      'project-brief': 'Mini-project theme (e.g., "Design a sustainable city")'
    };
    return placeholders[contentType] || `Describe your ${contentType} content...`;
  };

  const getQuickStartPrompt = (contentType: string): string => {
    const quickPrompts: Record<string, string> = {
      'text': 'Introduction to machine learning basics',
      'flashcards': 'Spanish vocabulary for restaurant dining',
      'quiz': 'World War 2 key events and dates',
      'lesson': 'Complete lesson on photosynthesis process',
      'code': 'Python functions and parameters',
      'audio': 'Podcast script about climate change',
      'dialogue-simulator': 'Ordering food in a French restaurant',
      'scenario-builder': 'Ethical dilemma in workplace management',
      'writing-prompts': 'Creative writing about space exploration',
      'cloze-generator': 'Text about the water cycle with blanks',
      'speed-drill': 'Basic math multiplication tables',
      'boss-battle': 'Ancient Roman Empire final quiz',
      'ai-image-flashcards': 'Animal classification with pictures',
      'interactive-diagram': 'Human digestive system diagram',
      'video-micro-lesson': 'How batteries work explained simply',
      'case-study': 'Environmental conservation in cities',
      'debate-deck': 'Should schools ban smartphones?',
      'project-brief': 'Design an eco-friendly school garden'
    };
    return quickPrompts[contentType] || '';
  };
  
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
  const [collapsedCategories, setCollapsedCategories] = useState<Set<string>>(new Set());
  
  // New collapse states
  const [isAiGeneratorCollapsed, setIsAiGeneratorCollapsed] = useState(false);
  const [isContentLibraryCollapsed, setIsContentLibraryCollapsed] = useState(false);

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

  const toggleCategory = (category: string) => {
    setCollapsedCategories(prev => {
      const newSet = new Set(prev);
      if (newSet.has(category)) {
        newSet.delete(category);
      } else {
        newSet.add(category);
      }
      return newSet;
    });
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
              <Button 
                variant={showAiAssistant ? "default" : "outline"}
                onClick={() => setShowAiAssistant(!showAiAssistant)}
              >
                <Brain className="h-4 w-4 mr-2" />
                AI Assistant
              </Button>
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
        <div className="flex gap-6">
          {/* AI Content Generator - Left Side (Collapsible) */}
          <div className={`transition-all duration-300 ${isAiGeneratorCollapsed ? 'w-12' : 'w-80'} flex-shrink-0`}>
            <Card className="border border-gray-200 bg-white h-fit">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  {!isAiGeneratorCollapsed && (
                    <div className="flex items-center space-x-2">
                      <Brain className="h-5 w-5 text-blue-600" />
                      <span className="font-medium text-gray-900">AI Generator</span>
                    </div>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsAiGeneratorCollapsed(!isAiGeneratorCollapsed)}
                    className="p-1 h-8 w-8"
                  >
                    {isAiGeneratorCollapsed ? '▶️' : '◀️'}
                  </Button>
                </div>
              </CardHeader>
              {!isAiGeneratorCollapsed && (
                <CardContent className="p-4 pt-0">
                
                {/* Selected Content Type Display */}
                {selectedContentType && (
                  <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="flex items-center space-x-3">
                      {(() => {
                        const selectedBlock = CONTENT_BLOCKS.find(block => block.type === selectedContentType);
                        if (selectedBlock) {
                          const IconComponent = selectedBlock.icon;
                          return (
                            <>
                              <div className={`w-10 h-10 rounded-lg ${selectedBlock.color} flex items-center justify-center`}>
                                <IconComponent className="h-5 w-5 text-white" />
                              </div>
                              <div>
                                <div className="font-medium text-blue-900">{selectedBlock.label}</div>
                                <div className="text-sm text-blue-700">{selectedBlock.description || getContentTypeDescription(selectedContentType)}</div>
                              </div>
                            </>
                          );
                        }
                        return null;
                      })()}
                    </div>
                  </div>
                )}

                <div className="flex space-x-2 mb-4">
                  <Input
                    value={aiState.command}
                    onChange={(e) => setAiState(prev => ({ ...prev, command: e.target.value }))}
                    placeholder={getContentTypePlaceholder(selectedContentType)}
                    className="flex-1"
                  />
                </div>
                
                <div className="mb-4">
                  <Select value={aiState.selectedModel} onValueChange={(value) => 
                    setAiState(prev => ({ ...prev, selectedModel: value }))
                  }>
                    <SelectTrigger className="w-full">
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

                {/* Generate Button */}
                <div className="mb-4">
                  <Button
                    onClick={handleAICommand}
                    disabled={!aiState.command.trim() || aiState.isGenerating}
                    className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white py-3 text-base font-medium"
                    size="lg"
                  >
                    {aiState.isGenerating ? (
                      <>
                        <div className="animate-spin h-4 w-4 mr-2 border-2 border-white border-t-transparent rounded-full"></div>
                        Generating...
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4 mr-2" />
                        Generate Content
                      </>
                    )}
                  </Button>
                </div>
                
                </CardContent>
              )}
            </Card>
          </div>

          {/* Main Lesson Content - Center */}
          <div className="flex-1 min-w-0">
            <Card className="border border-gray-200 bg-white">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Lesson Content</CardTitle>
                  <div className="flex items-center space-x-2">
                    <Button variant="outline" onClick={() => setPreviewMode(!previewMode)}>
                      <Eye className="h-4 w-4 mr-2" />
                      {previewMode ? 'Edit' : 'Preview'}
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {/* Lesson Title and Description */}
                <div className="space-y-4 mb-6">
                  <div>
                    <Label htmlFor="title">Lesson Title</Label>
                    <Input
                      id="title"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Enter lesson title..."
                    />
                  </div>
                  <div>
                    <Label htmlFor="description">Lesson Description</Label>
                    <Textarea
                      id="description"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Brief description of the lesson..."
                      rows={3}
                    />
                  </div>
                </div>

                {/* Lesson Blocks */}
                <div className="space-y-4">
                  {blocks.map((block, index) => (
                    <div key={block.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-2">
                          <Badge variant="secondary">{block.type}</Badge>
                          {block.aiGenerated && (
                            <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">
                              <Sparkles className="h-3 w-3 mr-1" />
                              AI Generated
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center space-x-2">
                          <Button variant="ghost" size="sm" onClick={() => moveBlock(index, -1)} disabled={index === 0}>
                            <MoveUp className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => moveBlock(index, 1)} disabled={index === blocks.length - 1}>
                            <MoveDown className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => removeBlock(block.id)} className="text-red-600 hover:text-red-700">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                      {renderBlockContent(block)}
                    </div>
                  ))}
                  
                  {blocks.length === 0 && (
                    <div className="text-center py-12 text-gray-500">
                      <BookOpen className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                      <p>No content blocks yet. Use the Content Library to add blocks or AI Generator to create content.</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Content Block Library - Right Side (Collapsible) */}
          <div className={`transition-all duration-300 ${isContentLibraryCollapsed ? 'w-12' : 'w-80'} flex-shrink-0`}>
            <Card className="border border-gray-200 bg-white h-fit">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsContentLibraryCollapsed(!isContentLibraryCollapsed)}
                    className="p-1 h-8 w-8"
                  >
                    {isContentLibraryCollapsed ? '◀️' : '▶️'}
                  </Button>
                  {!isContentLibraryCollapsed && (
                    <div className="flex items-center space-x-2">
                      <Palette className="h-5 w-5 text-purple-600" />
                      <span className="font-medium text-gray-900">Content Library</span>
                    </div>
                  )}
                </div>
              </CardHeader>
              {!isContentLibraryCollapsed && (
                <CardContent className="p-4 pt-0">
                
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-2">
                    <Badge variant="secondary" className="bg-purple-100 text-purple-800">
                      <Sparkles className="h-3 w-3 mr-1" />
                      16 Types Available
                    </Badge>
                  </div>
                  {selectedContentType && (
                    <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                      Selected: {CONTENT_BLOCKS.find(b => b.type === selectedContentType)?.label}
                    </Badge>
                  )}
                </div>

                {/* Essential Content */}
                <div className="mb-4">
                  <button 
                    onClick={() => toggleCategory('core')}
                    className="w-full text-left mb-2 p-2 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <h4 className="text-xs font-medium text-gray-500 flex items-center justify-between">
                      <div className="flex items-center">
                        <Target className="h-3 w-3 mr-1" />
                        Essential Content ({CONTENT_BLOCKS.filter(b => b.category === 'core').length})
                      </div>
                      {collapsedCategories.has('core') ? '▶️' : '▼'}
                    </h4>
                  </button>
                  {!collapsedCategories.has('core') && (
                    <div className="grid grid-cols-2 gap-2">
                      {CONTENT_BLOCKS.filter(block => block.category === 'core').map(block => {
                        const IconComponent = block.icon;
                        return (
                        <div key={block.type} className="relative group">
                          <button
                            onClick={() => setSelectedContentType(block.type)}
                            className={`w-full p-3 rounded-lg border text-left transition-all hover:scale-105 ${
                              selectedContentType === block.type
                                ? 'border-blue-500 bg-blue-50 text-blue-900 shadow-md'
                                : 'border-gray-200 hover:border-gray-300 text-gray-700 hover:shadow-sm'
                            }`}
                          >
                            <div className={`w-8 h-8 rounded-md ${block.color} flex items-center justify-center mb-2`}>
                              <IconComponent className="h-4 w-4 text-white" />
                            </div>
                            <div className="font-medium text-sm">{block.label}</div>
                          </button>
                          
                          {/* Quick Generate Button */}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedContentType(block.type);
                              const prompt = getQuickStartPrompt(block.type);
                              if (prompt) {
                                setAiState(prev => ({ ...prev, command: prompt }));
                              }
                            }}
                            className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity bg-purple-600 hover:bg-purple-700 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs"
                            title={`Quick start ${block.label}`}
                          >
                            <Zap className="h-3 w-3" />
                          </button>
                        </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Active Production & Role-Play */}
                <div className="mb-4">
                  <button 
                    onClick={() => toggleCategory('roleplay')}
                    className="w-full text-left mb-2 p-2 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <h4 className="text-xs font-medium text-gray-500 flex items-center justify-between">
                      <div className="flex items-center">
                        <Users className="h-3 w-3 mr-1" />
                        Active Production & Role-Play ({CONTENT_BLOCKS.filter(b => b.category === 'roleplay').length})
                      </div>
                      {collapsedCategories.has('roleplay') ? '▶️' : '▼'}
                    </h4>
                  </button>
                  {!collapsedCategories.has('roleplay') && (
                    <div className="grid grid-cols-1 gap-2">
                      {CONTENT_BLOCKS.filter(block => block.category === 'roleplay').map(block => {
                        const IconComponent = block.icon;
                        return (
                          <button
                            key={block.type}
                            onClick={() => setSelectedContentType(block.type)}
                            className={`p-3 rounded-lg border text-left transition-all hover:scale-105 ${
                              selectedContentType === block.type
                                ? 'border-blue-500 bg-blue-50 text-blue-900 shadow-md'
                                : 'border-gray-200 hover:border-gray-300 text-gray-700 hover:shadow-sm'
                            }`}
                          >
                            <div className={`w-8 h-8 rounded-md ${block.color} flex items-center justify-center mb-2`}>
                              <IconComponent className="h-4 w-4 text-white" />
                            </div>
                            <div className="font-medium text-sm">{block.label}</div>
                            <div className="text-xs text-gray-500 mt-1">{block.description}</div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Retrieval & Mastery Games */}
                <div className="mb-4">
                  <button 
                    onClick={() => toggleCategory('games')}
                    className="w-full text-left mb-2 p-2 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <h4 className="text-xs font-medium text-gray-500 flex items-center justify-between">
                      <div className="flex items-center">
                        <Zap className="h-3 w-3 mr-1" />
                        Retrieval & Mastery Games ({CONTENT_BLOCKS.filter(b => b.category === 'games').length})
                      </div>
                      {collapsedCategories.has('games') ? '▶️' : '▼'}
                    </h4>
                  </button>
                  {!collapsedCategories.has('games') && (
                    <div className="grid grid-cols-1 gap-2">
                      {CONTENT_BLOCKS.filter(block => block.category === 'games').map(block => {
                        const IconComponent = block.icon;
                        return (
                          <button
                            key={block.type}
                            onClick={() => setSelectedContentType(block.type)}
                            className={`p-3 rounded-lg border text-left transition-all hover:scale-105 ${
                              selectedContentType === block.type
                                ? 'border-blue-500 bg-blue-50 text-blue-900 shadow-md'
                                : 'border-gray-200 hover:border-gray-300 text-gray-700 hover:shadow-sm'
                            }`}
                          >
                            <div className={`w-8 h-8 rounded-md ${block.color} flex items-center justify-center mb-2`}>
                              <IconComponent className="h-4 w-4 text-white" />
                            </div>
                            <div className="font-medium text-sm">{block.label}</div>
                            <div className="text-xs text-gray-500 mt-1">{block.description}</div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Visual & Multimedia */}
                <div className="mb-4">
                  <button 
                    onClick={() => toggleCategory('visual')}
                    className="w-full text-left mb-2 p-2 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <h4 className="text-xs font-medium text-gray-500 flex items-center justify-between">
                      <div className="flex items-center">
                        <Image className="h-3 w-3 mr-1" />
                        Visual & Multimedia ({CONTENT_BLOCKS.filter(b => b.category === 'visual').length})
                      </div>
                      {collapsedCategories.has('visual') ? '▶️' : '▼'}
                    </h4>
                  </button>
                  {!collapsedCategories.has('visual') && (
                    <div className="grid grid-cols-1 gap-2">
                      {CONTENT_BLOCKS.filter(block => block.category === 'visual').map(block => {
                        const IconComponent = block.icon;
                        return (
                          <button
                            key={block.type}
                            onClick={() => setSelectedContentType(block.type)}
                            className={`p-3 rounded-lg border text-left transition-all hover:scale-105 ${
                              selectedContentType === block.type
                                ? 'border-blue-500 bg-blue-50 text-blue-900 shadow-md'
                                : 'border-gray-200 hover:border-gray-300 text-gray-700 hover:shadow-sm'
                            }`}
                          >
                            <div className={`w-8 h-8 rounded-md ${block.color} flex items-center justify-center mb-2`}>
                              <IconComponent className="h-4 w-4 text-white" />
                            </div>
                            <div className="font-medium text-sm">{block.label}</div>
                            <div className="text-xs text-gray-500 mt-1">{block.description}</div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Higher-Order Thinking */}
                <div className="mb-4">
                  <button 
                    onClick={() => toggleCategory('thinking')}
                    className="w-full text-left mb-2 p-2 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <h4 className="text-xs font-medium text-gray-500 flex items-center justify-between">
                      <div className="flex items-center">
                        <Lightbulb className="h-3 w-3 mr-1" />
                        Higher-Order Thinking ({CONTENT_BLOCKS.filter(b => b.category === 'thinking').length})
                      </div>
                      {collapsedCategories.has('thinking') ? '▶️' : '▼'}
                    </h4>
                  </button>
                  {!collapsedCategories.has('thinking') && (
                    <div className="grid grid-cols-1 gap-2">
                      {CONTENT_BLOCKS.filter(block => block.category === 'thinking').map(block => {
                        const IconComponent = block.icon;
                        return (
                          <button
                            key={block.type}
                            onClick={() => setSelectedContentType(block.type)}
                            className={`p-3 rounded-lg border text-left transition-all hover:scale-105 ${
                              selectedContentType === block.type
                                ? 'border-blue-500 bg-blue-50 text-blue-900 shadow-md'
                                : 'border-gray-200 hover:border-gray-300 text-gray-700 hover:shadow-sm'
                            }`}
                          >
                            <div className={`w-8 h-8 rounded-md ${block.color} flex items-center justify-center mb-2`}>
                              <IconComponent className="h-4 w-4 text-white" />
                            </div>
                            <div className="font-medium text-sm">{block.label}</div>
                            <div className="text-xs text-gray-500 mt-1">{block.description}</div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
                
                </CardContent>
              )}
            </Card>
          </div>
        </div>
      </div>
                  </div>

                  {/* Higher-Order Thinking */}
                  <div className="mb-4">
                    <h4 className="text-xs font-medium text-gray-500 mb-2 flex items-center">
                      <Brain className="h-3 w-3 mr-1" />
                      Higher-Order Thinking
                    </h4>
                    <div className="grid grid-cols-3 gap-2">
                      {CONTENT_BLOCKS.filter(block => block.category === 'thinking').map(block => {
                        const IconComponent = block.icon;
                        return (
                          <button
                            key={block.type}
                            onClick={() => setSelectedContentType(block.type)}
                            className={`p-3 rounded-lg border text-left transition-all hover:scale-105 ${
                              selectedContentType === block.type
                                ? 'border-blue-500 bg-blue-50 text-blue-900 shadow-md'
                                : 'border-gray-200 hover:border-gray-300 text-gray-700 hover:shadow-sm'
                            }`}
                          >
                            <div className={`w-8 h-8 rounded-md ${block.color} flex items-center justify-center mb-2`}>
                              <IconComponent className="h-4 w-4 text-white" />
                            </div>
                            <div className="font-medium text-sm">{block.label}</div>
                            <div className="text-xs text-gray-500 mt-1">{block.description}</div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Selected Content Type Display */}
                {selectedContentType && (
                  <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="flex items-center space-x-3">
                      {(() => {
                        const selectedBlock = CONTENT_BLOCKS.find(block => block.type === selectedContentType);
                        if (selectedBlock) {
                          const IconComponent = selectedBlock.icon;
                          return (
                            <>
                              <div className={`w-10 h-10 rounded-lg ${selectedBlock.color} flex items-center justify-center`}>
                                <IconComponent className="h-5 w-5 text-white" />
                              </div>
                              <div>
                                <div className="font-medium text-blue-900">{selectedBlock.label}</div>
                                <div className="text-sm text-blue-700">{selectedBlock.description || getContentTypeDescription(selectedContentType)}</div>
                              </div>
                            </>
                          );
                        }
                        return null;
                      })()}
                    </div>
                  </div>
                )}

                <div className="flex space-x-2 mb-4">
                  <Input
                    value={aiState.command}
                    onChange={(e) => setAiState(prev => ({ ...prev, command: e.target.value }))}
                    placeholder={getContentTypePlaceholder(selectedContentType)}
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

                {/* Prominent Generate Button */}
                <div className="mb-4">
                  <Button
                    onClick={handleAICommand}
                    disabled={!aiState.command.trim() || aiState.isGenerating}
                    className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white py-3 text-base font-medium"
                    size="lg"
                  >
                    {aiState.isGenerating ? (
                      <>
                        <div className="animate-spin h-4 w-4 mr-2 border-2 border-white border-t-transparent rounded-full"></div>
                        Generating {CONTENT_BLOCKS.find(block => block.type === selectedContentType)?.label}...
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4 mr-2" />
                        Generate {CONTENT_BLOCKS.find(block => block.type === selectedContentType)?.label}
                      </>
                    )}
                  </Button>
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
          <div className={`${showAiAssistant ? 'col-span-8' : 'col-span-12'}`}>
            <div className="space-y-6">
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
                  <CardTitle className="flex items-center gap-2">
                    <Plus className="h-5 w-5" />
                    Content Block Library
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Core Content Types */}
                  <div>
                    <h4 className="font-medium text-sm text-gray-700 mb-3 flex items-center gap-2">
                      <Sparkles className="h-4 w-4" />
                      Essential Content
                    </h4>
                    <div className="grid grid-cols-2 gap-2">
                      {CONTENT_BLOCKS.filter(block => block.category === 'core').map(block => {
                        const IconComponent = block.icon;
                        return (
                          <Button
                            key={block.type}
                            variant="outline"
                            className="h-auto p-3 flex flex-col items-center space-y-2 hover:shadow-md transition-all"
                            onClick={() => addContentBlock(block.type)}
                          >
                            <div className={`p-2 rounded-lg ${block.color} text-white`}>
                              <IconComponent className="h-5 w-5" />
                            </div>
                            <span className="text-xs text-center font-medium">{block.label}</span>
                          </Button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Active Production & Role-Play */}
                  <div>
                    <h4 className="font-medium text-sm text-gray-700 mb-3 flex items-center gap-2">
                      <MessageCircle className="h-4 w-4" />
                      Active Production & Role-Play
                    </h4>
                    <div className="grid grid-cols-1 gap-3">
                      {CONTENT_BLOCKS.filter(block => block.category === 'roleplay').map(block => {
                        const IconComponent = block.icon;
                        return (
                          <Button
                            key={block.type}
                            variant="outline"
                            className="h-auto p-3 flex items-start gap-3 text-left hover:shadow-md transition-all"
                            onClick={() => addContentBlock(block.type)}
                          >
                            <div className={`p-2 rounded-lg ${block.color} text-white flex-shrink-0`}>
                              <IconComponent className="h-4 w-4" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="font-medium text-sm">{block.label}</div>
                              <div className="text-xs text-gray-500 mt-1">{block.description}</div>
                            </div>
                          </Button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Retrieval & Mastery Games */}
                  <div>
                    <h4 className="font-medium text-sm text-gray-700 mb-3 flex items-center gap-2">
                      <Timer className="h-4 w-4" />
                      Retrieval & Mastery Games
                    </h4>
                    <div className="grid grid-cols-1 gap-3">
                      {CONTENT_BLOCKS.filter(block => block.category === 'games').map(block => {
                        const IconComponent = block.icon;
                        return (
                          <Button
                            key={block.type}
                            variant="outline"
                            className="h-auto p-3 flex items-start gap-3 text-left hover:shadow-md transition-all"
                            onClick={() => addContentBlock(block.type)}
                          >
                            <div className={`p-2 rounded-lg ${block.color} text-white flex-shrink-0`}>
                              <IconComponent className="h-4 w-4" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="font-medium text-sm">{block.label}</div>
                              <div className="text-xs text-gray-500 mt-1">{block.description}</div>
                            </div>
                          </Button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Visual & Multimedia */}
                  <div>
                    <h4 className="font-medium text-sm text-gray-700 mb-3 flex items-center gap-2">
                      <Camera className="h-4 w-4" />
                      Visual & Multimedia
                    </h4>
                    <div className="grid grid-cols-1 gap-3">
                      {CONTENT_BLOCKS.filter(block => block.category === 'visual').map(block => {
                        const IconComponent = block.icon;
                        return (
                          <Button
                            key={block.type}
                            variant="outline"
                            className="h-auto p-3 flex items-start gap-3 text-left hover:shadow-md transition-all"
                            onClick={() => addContentBlock(block.type)}
                          >
                            <div className={`p-2 rounded-lg ${block.color} text-white flex-shrink-0`}>
                              <IconComponent className="h-4 w-4" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="font-medium text-sm">{block.label}</div>
                              <div className="text-xs text-gray-500 mt-1">{block.description}</div>
                            </div>
                          </Button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Higher-Order Thinking */}
                  <div>
                    <h4 className="font-medium text-sm text-gray-700 mb-3 flex items-center gap-2">
                      <Brain className="h-4 w-4" />
                      Higher-Order Thinking
                    </h4>
                    <div className="grid grid-cols-1 gap-3">
                      {CONTENT_BLOCKS.filter(block => block.category === 'thinking').map(block => {
                        const IconComponent = block.icon;
                        return (
                          <Button
                            key={block.type}
                            variant="outline"
                            className="h-auto p-3 flex items-start gap-3 text-left hover:shadow-md transition-all"
                            onClick={() => addContentBlock(block.type)}
                          >
                            <div className={`p-2 rounded-lg ${block.color} text-white flex-shrink-0`}>
                              <IconComponent className="h-4 w-4" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="font-medium text-sm">{block.label}</div>
                              <div className="text-xs text-gray-500 mt-1">{block.description}</div>
                            </div>
                          </Button>
                        );
                      })}
                    </div>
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