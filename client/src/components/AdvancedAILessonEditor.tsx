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
          contentType: selectedContentType, // Add the selected content type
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
        const newBlock: LessonBlock = {
          id: Date.now().toString(),
          type: response.blockType || selectedContentType,
          content: response.content,
          aiGenerated: true,
          metadata: {
            aiModel: aiState.selectedModel,
            confidence: response.confidence,
            suggestions: response.suggestions
          }
        };

        setBlocks(prev => [...prev, newBlock]);
        setPreviewContent(response.content);
        setAiSuggestions(response.suggestions || []);

        toast({
          title: "Success",
          description: `${CONTENT_BLOCKS.find(block => block.type === selectedContentType)?.label} generated successfully!`
        });

        // Clear the command after successful generation
        setAiState(prev => ({ ...prev, command: '' }));
      }
    } catch (error) {
      console.error('AI Generation Error:', error);
      toast({
        title: "Error",
        description: "Failed to generate content. Please try again.",
        variant: "destructive"
      });
    } finally {
      setAiState(prev => ({ ...prev, isGenerating: false }));
    }
  };

  const addBlock = (type: string) => {
    const newBlock: LessonBlock = {
      id: Date.now().toString(),
      type,
      content: getDefaultContent(type)
    };
    setBlocks(prev => [...prev, newBlock]);
  };

  const removeBlock = (id: string) => {
    setBlocks(prev => prev.filter(block => block.id !== id));
  };

  const updateBlock = (id: string, content: any) => {
    setBlocks(prev => prev.map(block => 
      block.id === id ? { ...block, content } : block
    ));
  };

  const moveBlock = (index: number, direction: number) => {
    const newIndex = index + direction;
    if (newIndex < 0 || newIndex >= blocks.length) return;
    
    setBlocks(prev => {
      const newBlocks = [...prev];
      [newBlocks[index], newBlocks[newIndex]] = [newBlocks[newIndex], newBlocks[index]];
      return newBlocks;
    });
  };

  const getDefaultContent = (type: string) => {
    switch (type) {
      case 'text':
        return { html: '<p>Enter your text content here...</p>' };
      case 'flashcards':
        return { cards: [{ front: 'Question or term', back: 'Answer or definition' }] };
      case 'quiz':
        return { questions: [{ question: 'Enter your question', options: ['Option A', 'Option B', 'Option C', 'Option D'], correct: 0 }] };
      case 'lesson':
        return { title: 'New Lesson Section', content: 'Describe the main concepts and learning objectives for this section.' };
      case 'code':
        return { code: '// Enter your code example here\nconsole.log("Hello, World!");', language: 'javascript', explanation: 'Explain what this code does...' };
      case 'audio':
        return { title: 'Audio Content', script: 'Enter your audio script or podcast outline here...', duration: '5 minutes' };
      
      // Role-Play Category
      case 'dialogue-simulator':
        return { scenario: 'Conversation scenario', characters: ['Character A', 'Character B'], dialogue: [{ character: 'Character A', text: 'Hello, how can I help you?' }, { character: 'Character B', text: 'I need assistance with...' }] };
      case 'scenario-builder':
        return { title: 'Decision Scenario', description: 'Describe the situation...', choices: [{ text: 'Choice 1', outcome: 'Result of choice 1' }, { text: 'Choice 2', outcome: 'Result of choice 2' }] };
      case 'writing-prompts':
        return { prompts: ['Write about a time when...', 'Describe your ideal...', 'Explain why...'], guidelines: 'Writing guidelines and tips...', examples: 'Example responses...' };
      
      // Games Category
      case 'cloze-generator':
        return { passage: 'Enter your text with [blank] spaces for students to fill in...', blanks: ['word1', 'word2'], hints: 'Optional hints for students...' };
      case 'speed-drill':
        return { questions: [{ q: 'Quick question 1?', a: 'Answer 1' }, { q: 'Quick question 2?', a: 'Answer 2' }], timeLimit: 60, instructions: 'Answer as many as you can in 60 seconds!' };
      case 'boss-battle':
        return { title: 'Final Challenge', questions: [{ question: 'Advanced question 1', difficulty: 'hard', points: 10 }], totalPoints: 100, passThreshold: 70 };
      
      // Visual Category
      case 'ai-image-flashcards':
        return { cards: [{ term: 'Concept name', definition: 'Definition', imagePrompt: 'Description for AI image generation' }], style: 'educational' };
      case 'interactive-diagram':
        return { title: 'System Diagram', elements: [{ id: 1, label: 'Component 1', x: 100, y: 100 }, { id: 2, label: 'Component 2', x: 300, y: 100 }], connections: [{ from: 1, to: 2, label: 'connects to' }] };
      case 'video-micro-lesson':
        return { title: 'Mini Video Lesson', slides: [{ title: 'Introduction', content: 'Welcome to...', duration: 30 }, { title: 'Main Concept', content: 'The key idea is...', duration: 60 }], totalDuration: 90 };
      
      // Thinking Category
      case 'case-study':
        return { title: 'Case Study', background: 'Situation description...', data: 'Relevant information and data...', questions: ['What would you do?', 'Why is this important?', 'What are the implications?'] };
      case 'debate-deck':
        return { motion: 'This house believes that...', proArguments: ['Pro argument 1', 'Pro argument 2'], conArguments: ['Con argument 1', 'Con argument 2'], evidence: 'Supporting facts and statistics...' };
      case 'project-brief':
        return { title: 'Mini Project', objective: 'What students will create...', steps: ['Step 1: Research', 'Step 2: Plan', 'Step 3: Execute'], deliverables: 'What to submit...', rubric: 'Grading criteria...' };
      
      default:
        return { content: `New ${type} content block. Click to edit...` };
    }
  };

  const handleSave = async () => {
    setIsSubmitting(true);
    try {
      await onSave({
        title,
        description,
        blocks,
        courseId
      });
      toast({
        title: "Success",
        description: "Lesson saved successfully!"
      });
    } catch (error) {
      console.error('Save error:', error);
      toast({
        title: "Error",
        description: "Failed to save lesson",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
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
          <div className="space-y-4">
            {block.content.cards?.map((card: any, index: number) => (
              <div key={index} className="grid grid-cols-2 gap-4 p-4 border rounded">
                <div>
                  <Label>Front of Card</Label>
                  <Input 
                    placeholder="Question or term"
                    value={card.front}
                    onChange={(e) => {
                      const newCards = [...block.content.cards];
                      newCards[index].front = e.target.value;
                      updateBlock(block.id, { cards: newCards });
                    }}
                  />
                </div>
                <div>
                  <Label>Back of Card</Label>
                  <Input 
                    placeholder="Answer or definition"
                    value={card.back}
                    onChange={(e) => {
                      const newCards = [...block.content.cards];
                      newCards[index].back = e.target.value;
                      updateBlock(block.id, { cards: newCards });
                    }}
                  />
                </div>
              </div>
            ))}
            <Button 
              onClick={() => {
                const newCards = [...(block.content.cards || []), { front: '', back: '' }];
                updateBlock(block.id, { cards: newCards });
              }}
              variant="outline"
              size="sm"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Card
            </Button>
          </div>
        );
      
      case 'quiz':
        return (
          <div className="space-y-4">
            {block.content.questions?.map((q: any, index: number) => (
              <div key={index} className="border p-4 rounded space-y-3">
                <div>
                  <Label>Question</Label>
                  <Input 
                    placeholder="Enter your question"
                    value={q.question}
                    onChange={(e) => {
                      const newQuestions = [...block.content.questions];
                      newQuestions[index].question = e.target.value;
                      updateBlock(block.id, { questions: newQuestions });
                    }}
                  />
                </div>
                <div>
                  <Label>Answer Options</Label>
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
                <div>
                  <Label>Correct Answer</Label>
                  <Select 
                    value={q.correct?.toString()} 
                    onValueChange={(value) => {
                      const newQuestions = [...block.content.questions];
                      newQuestions[index].correct = parseInt(value);
                      updateBlock(block.id, { questions: newQuestions });
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select correct option" />
                    </SelectTrigger>
                    <SelectContent>
                      {q.options?.map((option: string, optIndex: number) => (
                        <SelectItem key={optIndex} value={optIndex.toString()}>
                          Option {optIndex + 1}: {option.substring(0, 30)}...
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            ))}
            <Button 
              onClick={() => {
                const newQuestions = [...(block.content.questions || []), { question: '', options: ['', '', '', ''], correct: 0 }];
                updateBlock(block.id, { questions: newQuestions });
              }}
              variant="outline"
              size="sm"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Question
            </Button>
          </div>
        );
      
      case 'lesson':
        return (
          <div className="space-y-4">
            <div>
              <Label>Section Title</Label>
              <Input 
                placeholder="Section title"
                value={block.content.title || ''}
                onChange={(e) => updateBlock(block.id, { ...block.content, title: e.target.value })}
              />
            </div>
            <div>
              <Label>Content</Label>
              <Textarea 
                placeholder="Describe the main concepts and learning objectives..."
                value={block.content.content || ''}
                onChange={(e) => updateBlock(block.id, { ...block.content, content: e.target.value })}
                rows={4}
              />
            </div>
          </div>
        );
      
      case 'code':
        return (
          <div className="space-y-4">
            <div>
              <Label>Programming Language</Label>
              <Select 
                value={block.content.language || 'javascript'} 
                onValueChange={(value) => updateBlock(block.id, { ...block.content, language: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="javascript">JavaScript</SelectItem>
                  <SelectItem value="python">Python</SelectItem>
                  <SelectItem value="java">Java</SelectItem>
                  <SelectItem value="html">HTML</SelectItem>
                  <SelectItem value="css">CSS</SelectItem>
                  <SelectItem value="sql">SQL</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Code</Label>
              <Textarea 
                placeholder="Enter your code example..."
                value={block.content.code || ''}
                onChange={(e) => updateBlock(block.id, { ...block.content, code: e.target.value })}
                rows={6}
                className="font-mono"
              />
            </div>
            <div>
              <Label>Explanation</Label>
              <Textarea 
                placeholder="Explain what this code does..."
                value={block.content.explanation || ''}
                onChange={(e) => updateBlock(block.id, { ...block.content, explanation: e.target.value })}
                rows={3}
              />
            </div>
          </div>
        );
      
      // For other content types, show a simplified editor
      default:
        return (
          <div className="p-4 border border-dashed border-gray-300 rounded-lg text-center text-gray-500">
            <div className="mb-2">
              <strong>{CONTENT_BLOCKS.find(b => b.type === block.type)?.label || block.type}</strong>
            </div>
            <p className="text-sm mb-4">
              {CONTENT_BLOCKS.find(b => b.type === block.type)?.description || 'Advanced content block'}
            </p>
            <Textarea 
              placeholder={`Configure your ${block.type} content...`}
              value={JSON.stringify(block.content, null, 2)}
              onChange={(e) => {
                try {
                  const newContent = JSON.parse(e.target.value);
                  updateBlock(block.id, newContent);
                } catch {
                  // Invalid JSON, ignore
                }
              }}
              rows={6}
              className="font-mono text-xs"
            />
            <p className="text-xs text-gray-400 mt-2">
              Edit the JSON structure above or use AI Generator to create content
            </p>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button 
                variant="ghost" 
                onClick={onCancel}
                className="text-gray-600 hover:text-gray-800"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Lesson Editor</h1>
                <p className="text-sm text-gray-500">Create and edit lesson content with AI assistance</p>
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

                  {/* Content-Specific Options */}
                  <div className="mb-4 space-y-3">
                    <Label className="text-sm font-medium text-gray-700">Content Options</Label>
                    
                    {selectedContentType === 'flashcards' && (
                      <div className="space-y-3">
                        <div>
                          <Label className="text-xs text-gray-600">Number of Flashcards</Label>
                          <Select 
                            value={aiState.flashcardCount.toString()} 
                            onValueChange={(value) => setAiState(prev => ({ ...prev, flashcardCount: parseInt(value) }))}
                          >
                            <SelectTrigger className="h-8">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {[3, 5, 8, 10, 15, 20].map(count => (
                                <SelectItem key={count} value={count.toString()}>{count} cards</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label className="text-xs text-gray-600">Difficulty Level</Label>
                          <Select 
                            value={aiState.difficultyLevel} 
                            onValueChange={(value) => setAiState(prev => ({ ...prev, difficultyLevel: value }))}
                          >
                            <SelectTrigger className="h-8">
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

                    {selectedContentType === 'quiz' && (
                      <div className="space-y-3">
                        <div>
                          <Label className="text-xs text-gray-600">Number of Questions</Label>
                          <Select 
                            value={aiState.quizQuestionCount.toString()} 
                            onValueChange={(value) => setAiState(prev => ({ ...prev, quizQuestionCount: parseInt(value) }))}
                          >
                            <SelectTrigger className="h-8">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {[3, 5, 8, 10, 12, 15].map(count => (
                                <SelectItem key={count} value={count.toString()}>{count} questions</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label className="text-xs text-gray-600">Question Difficulty</Label>
                          <Select 
                            value={aiState.difficultyLevel} 
                            onValueChange={(value) => setAiState(prev => ({ ...prev, difficultyLevel: value }))}
                          >
                            <SelectTrigger className="h-8">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="beginner">Easy Questions</SelectItem>
                              <SelectItem value="intermediate">Medium Questions</SelectItem>
                              <SelectItem value="advanced">Hard Questions</SelectItem>
                              <SelectItem value="mixed">Mixed Difficulty</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    )}

                    {selectedContentType === 'text' && (
                      <div className="space-y-3">
                        <div>
                          <Label className="text-xs text-gray-600">Text Length</Label>
                          <Select 
                            value={aiState.textBlockLength} 
                            onValueChange={(value) => setAiState(prev => ({ ...prev, textBlockLength: value }))}
                          >
                            <SelectTrigger className="h-8">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="sentence">Brief (1-2 sentences)</SelectItem>
                              <SelectItem value="paragraph">Paragraph</SelectItem>
                              <SelectItem value="section">Full Section</SelectItem>
                              <SelectItem value="comprehensive">Comprehensive</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label className="text-xs text-gray-600">Writing Style</Label>
                          <Select 
                            value={aiState.writingStyle} 
                            onValueChange={(value) => setAiState(prev => ({ ...prev, writingStyle: value }))}
                          >
                            <SelectTrigger className="h-8">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="educational">Educational</SelectItem>
                              <SelectItem value="conversational">Conversational</SelectItem>
                              <SelectItem value="academic">Academic</SelectItem>
                              <SelectItem value="simple">Simple & Clear</SelectItem>
                              <SelectItem value="engaging">Engaging</SelectItem>
                              <SelectItem value="professional">Professional</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    )}

                    {(selectedContentType === 'lesson' || selectedContentType === 'code') && (
                      <div className="space-y-3">
                        <div>
                          <Label className="text-xs text-gray-600">Content Depth</Label>
                          <Select 
                            value={aiState.technicalDepth} 
                            onValueChange={(value) => setAiState(prev => ({ ...prev, technicalDepth: value }))}
                          >
                            <SelectTrigger className="h-8">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="beginner">Beginner Level</SelectItem>
                              <SelectItem value="intermediate">Intermediate</SelectItem>
                              <SelectItem value="advanced">Advanced</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label className="text-xs text-gray-600">Include Examples</Label>
                          <Select 
                            value={aiState.includeExamples.toString()} 
                            onValueChange={(value) => setAiState(prev => ({ ...prev, includeExamples: value === 'true' }))}
                          >
                            <SelectTrigger className="h-8">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="true">Yes, include examples</SelectItem>
                              <SelectItem value="false">No examples</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    )}

                    {/* Advanced content types */}
                    {['dialogue-simulator', 'scenario-builder', 'writing-prompts', 'cloze-generator', 'speed-drill', 'boss-battle', 'ai-image-flashcards', 'interactive-diagram', 'video-micro-lesson', 'case-study', 'debate-deck', 'project-brief'].includes(selectedContentType) && (
                      <div className="space-y-3">
                        <div>
                          <Label className="text-xs text-gray-600">Complexity Level</Label>
                          <Select 
                            value={aiState.difficultyLevel} 
                            onValueChange={(value) => setAiState(prev => ({ ...prev, difficultyLevel: value }))}
                          >
                            <SelectTrigger className="h-8">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="beginner">Basic</SelectItem>
                              <SelectItem value="intermediate">Intermediate</SelectItem>
                              <SelectItem value="advanced">Advanced</SelectItem>
                              <SelectItem value="mixed">Progressive</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label className="text-xs text-gray-600">Content Tone</Label>
                          <Select 
                            value={aiState.contentTone} 
                            onValueChange={(value) => setAiState(prev => ({ ...prev, contentTone: value }))}
                          >
                            <SelectTrigger className="h-8">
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
                      </div>
                    )}
                  </div>

                  {/* Advanced Options Toggle */}
                  <div className="mb-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setAiState(prev => ({ ...prev, showAdvancedOptions: !prev.showAdvancedOptions }))}
                      className="w-full text-xs"
                    >
                      <Settings className="h-3 w-3 mr-2" />
                      {aiState.showAdvancedOptions ? 'Hide Advanced Options' : 'Show Advanced Options'}
                    </Button>
                  </div>

                  {/* Advanced Options */}
                  {aiState.showAdvancedOptions && (
                    <div className="mb-4 space-y-3 p-3 bg-gray-50 rounded-lg border">
                      <div>
                        <Label className="text-xs text-gray-600">Language</Label>
                        <Select 
                          value={aiState.contentLanguage} 
                          onValueChange={(value) => setAiState(prev => ({ ...prev, contentLanguage: value }))}
                        >
                          <SelectTrigger className="h-8">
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
                      
                      <div>
                        <Label className="text-xs text-gray-600">Creativity Level</Label>
                        <div className="flex items-center space-x-2">
                          <span className="text-xs text-gray-500">Structured</span>
                          <input
                            type="range"
                            min="0"
                            max="100"
                            value={aiState.creativity}
                            onChange={(e) => setAiState(prev => ({ ...prev, creativity: parseInt(e.target.value) }))}
                            className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
                          />
                          <span className="text-xs text-gray-500">Creative</span>
                        </div>
                        <div className="text-xs text-center text-gray-400 mt-1">{aiState.creativity}%</div>
                      </div>

                      <div className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          id="autoFormat"
                          checked={aiState.autoFormat}
                          onChange={(e) => setAiState(prev => ({ ...prev, autoFormat: e.target.checked }))}
                          className="rounded"
                        />
                        <Label htmlFor="autoFormat" className="text-xs text-gray-600">Auto-format content</Label>
                      </div>

                      <div className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          id="addEmojiVisuals"
                          checked={aiState.addEmojiVisuals}
                          onChange={(e) => setAiState(prev => ({ ...prev, addEmojiVisuals: e.target.checked }))}
                          className="rounded"
                        />
                        <Label htmlFor="addEmojiVisuals" className="text-xs text-gray-600">Add emoji visuals</Label>
                      </div>
                    </div>
                  )}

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

                  {/* Cost Estimate */}
                  {selectedContentType && (
                    <div className="text-xs text-gray-500 text-center mb-2">
                      Est. cost: {estimateContentCost(selectedContentType, aiState.selectedModel).aiCoins} AI Coins
                    </div>
                  )}
                  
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
                            onClick={() => {
                              setSelectedContentType(block.type);
                              // Add the content block immediately when clicked
                              addBlock(block.type);
                            }}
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
                            <div className="text-xs text-blue-600 mt-1">Click to add block</div>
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
                          <div key={block.type} className="relative group">
                            <button
                              onClick={() => {
                                setSelectedContentType(block.type);
                                addBlock(block.type);
                              }}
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
                              <div className="text-xs text-gray-500 mt-1">{block.description}</div>
                              <div className="text-xs text-blue-600 mt-1">Click to add block</div>
                            </button>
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
                          <div key={block.type} className="relative group">
                            <button
                              onClick={() => {
                                setSelectedContentType(block.type);
                                addBlock(block.type);
                              }}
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
                              <div className="text-xs text-gray-500 mt-1">{block.description}</div>
                              <div className="text-xs text-blue-600 mt-1">Click to add block</div>
                            </button>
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
                          <div key={block.type} className="relative group">
                            <button
                              onClick={() => {
                                setSelectedContentType(block.type);
                                addBlock(block.type);
                              }}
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
                              <div className="text-xs text-gray-500 mt-1">{block.description}</div>
                              <div className="text-xs text-blue-600 mt-1">Click to add block</div>
                            </button>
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
                          <div key={block.type} className="relative group">
                            <button
                              onClick={() => {
                                setSelectedContentType(block.type);
                                addBlock(block.type);
                              }}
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
                              <div className="text-xs text-gray-500 mt-1">{block.description}</div>
                              <div className="text-xs text-blue-600 mt-1">Click to add block</div>
                            </button>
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
                
                </CardContent>
              )}
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}