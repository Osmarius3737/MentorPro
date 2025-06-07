import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { 
  Card, 
  CardContent,
  CardHeader,
  CardTitle,
  CardFooter
} from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { apiRequest } from '@/lib/queryClient';
import { queryClient } from '@/lib/queryClient';
import { 
  Loader2, 
  Plus, 
  Trash2, 
  MoveUp, 
  MoveDown,
  Pencil,
  Save,
  Eye,
  FileText,
  Image,
  Video,
  Music,
  HelpCircle,
  Sparkles,
  Brain,
  Code,
  BookOpen,
  Zap,
  Wand2,
  Lightbulb,
  Target,
  Clock,
  Users,
  ChevronDown
} from 'lucide-react';

// Local interfaces to avoid import conflicts
interface Lesson {
  id?: number;
  courseId: number;
  title: string;
  content: LessonContent;
  order: number;
  createdAt?: string;
  updatedAt?: string;
}

interface LessonContent {
  blocks: LessonBlock[];
}

type LessonBlock = 
  | { type: 'text'; content: string }
  | { type: 'image'; url: string; alt: string }
  | { type: 'video'; url: string }
  | { type: 'audio'; url: string }
  | { type: 'quiz'; questions: QuizQuestion[] };

interface QuizQuestion {
  question: string;
  options: string[];
  correctOptionIndex: number;
}

interface LessonEditorProps {
  courseId: number;
  lesson?: Lesson;
  lessonOrder: number;
  onSave: () => void;
  onCancel: () => void;
}

interface AIGenerationRequest {
  type: 'text' | 'quiz' | 'code' | 'flashcards' | 'lesson';
  prompt: string;
  options: {
    style?: string;
    length?: string;
    quizType?: string;
    numQuestions?: number;
    programmingLanguage?: string;
    complexity?: string;
    numFlashcards?: number;
    theme?: string;
    template?: string;
    structure?: string;
    duration?: number;
    context?: {
      courseTitle?: string;
      lessonTitle?: string;
      selectedStructure?: string;
    };
  };
}

const defaultBlock: LessonBlock = { 
  type: 'text', 
  content: '<p>Enter your content here...</p>' 
};

const defaultQuizQuestion = {
  question: 'What is your question?',
  options: ['Option 1', 'Option 2', 'Option 3', 'Option 4'],
  correctOptionIndex: 0
};

const EnhancedLessonEditor = ({ 
  courseId, 
  lesson, 
  lessonOrder, 
  onSave, 
  onCancel 
}: LessonEditorProps) => {
  const { toast } = useToast();
  const [title, setTitle] = useState(lesson?.title || '');
  const [blocks, setBlocks] = useState<LessonBlock[]>(
    lesson?.content.blocks || [{ ...defaultBlock }]
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [activeTab, setActiveTab] = useState('editor');
  
  // AI Generation states
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiContentType, setAiContentType] = useState<'text' | 'quiz' | 'code' | 'flashcards'>('text');
  const [aiOptions, setAiOptions] = useState({
    style: 'professional',
    length: 'medium',
    quizType: 'multiple-choice',
    numQuestions: 5,
    programmingLanguage: 'javascript',
    complexity: 'beginner',
    theme: 'standard'
  });
  const [showAiDialog, setShowAiDialog] = useState(false);
  const [selectedBlockIndex, setSelectedBlockIndex] = useState<number | null>(null);

  // AI Content Generation
  const generateAIContent = async () => {
    if (!aiPrompt.trim()) {
      toast({
        title: "Prompt Required",
        description: "Please enter a prompt for AI content generation.",
        variant: "destructive",
      });
      return;
    }

    setIsGenerating(true);

    try {
      const request: AIGenerationRequest = {
        type: aiContentType,
        prompt: aiPrompt,
        options: {
          ...aiOptions,
          context: {
            courseTitle: 'Current Course',
            lessonTitle: title,
          }
        }
      };

      const data = await apiRequest('POST', '/api/ai/generate-content', request);
      
      if (data.content) {
        // Create new block with AI-generated content
        let newBlock: LessonBlock;
        
        switch (aiContentType) {
          case 'text':
            newBlock = { 
              type: 'text', 
              content: data.content 
            };
            break;
          case 'quiz':
            newBlock = { 
              type: 'quiz', 
              questions: data.questions || [{ ...defaultQuizQuestion }]
            };
            break;
          case 'code':
            newBlock = { 
              type: 'text', 
              content: `<pre><code>${data.content}</code></pre>`
            };
            break;
          default:
            newBlock = { 
              type: 'text', 
              content: data.content 
            };
        }

        if (selectedBlockIndex !== null) {
          // Replace selected block
          const newBlocks = [...blocks];
          newBlocks[selectedBlockIndex] = newBlock;
          setBlocks(newBlocks);
        } else {
          // Add as new block
          setBlocks([...blocks, newBlock]);
        }

        toast({
          title: "Content Generated",
          description: "AI content has been added to your lesson.",
        });

        setShowAiDialog(false);
        setAiPrompt('');
        setSelectedBlockIndex(null);
      }
    } catch (error) {
      toast({
        title: "Generation Failed",
        description: "Failed to generate AI content. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  // Quick AI Content Templates
  const quickAITemplates = [
    {
      name: "Introduction",
      prompt: "Create an engaging introduction that explains the topic clearly with practical examples",
      type: "text" as const,
      icon: <BookOpen className="h-4 w-4" />
    },
    {
      name: "Key Concepts",
      prompt: "Explain the main concepts and terminology with clear definitions and examples",
      type: "text" as const,
      icon: <Lightbulb className="h-4 w-4" />
    },
    {
      name: "Practice Quiz",
      prompt: "Create a comprehensive quiz to test understanding of the lesson material",
      type: "quiz" as const,
      icon: <HelpCircle className="h-4 w-4" />
    },
    {
      name: "Code Example",
      prompt: "Provide a practical code example that demonstrates the concepts discussed",
      type: "code" as const,
      icon: <Code className="h-4 w-4" />
    },
    {
      name: "Summary",
      prompt: "Create a comprehensive summary that reinforces the key learning points",
      type: "text" as const,
      icon: <Target className="h-4 w-4" />
    }
  ];

  // Enhanced Block Management
  const addBlock = (type: LessonBlock['type']) => {
    let newBlock: LessonBlock;
    
    switch (type) {
      case 'text':
        newBlock = { type, content: '<p>Enter your content here...</p>' };
        break;
      case 'image':
        newBlock = { type, url: '', alt: '' };
        break;
      case 'video':
        newBlock = { type, url: '' };
        break;
      case 'audio':
        newBlock = { type, url: '' };
        break;
      case 'quiz':
        newBlock = { type, questions: [{ ...defaultQuizQuestion }] };
        break;
      default:
        newBlock = { ...defaultBlock };
    }
    
    setBlocks([...blocks, newBlock]);
  };

  const removeBlock = (index: number) => {
    const newBlocks = [...blocks];
    newBlocks.splice(index, 1);
    setBlocks(newBlocks);
  };

  const moveBlockUp = (index: number) => {
    if (index === 0) return;
    const newBlocks = [...blocks];
    const temp = newBlocks[index];
    newBlocks[index] = newBlocks[index - 1];
    newBlocks[index - 1] = temp;
    setBlocks(newBlocks);
  };

  const moveBlockDown = (index: number) => {
    if (index === blocks.length - 1) return;
    const newBlocks = [...blocks];
    const temp = newBlocks[index];
    newBlocks[index] = newBlocks[index + 1];
    newBlocks[index + 1] = temp;
    setBlocks(newBlocks);
  };

  const updateBlockContent = (index: number, content: string) => {
    const newBlocks = [...blocks];
    if (newBlocks[index].type === 'text') {
      (newBlocks[index] as { type: 'text', content: string }).content = content;
      setBlocks(newBlocks);
    }
  };

  const updateBlockUrl = (index: number, url: string) => {
    const newBlocks = [...blocks];
    const block = newBlocks[index];
    
    if (block.type === 'image' || block.type === 'video' || block.type === 'audio') {
      (block as any).url = url;
      setBlocks(newBlocks);
    }
  };

  const updateBlockAlt = (index: number, alt: string) => {
    const newBlocks = [...blocks];
    const block = newBlocks[index];
    
    if (block.type === 'image') {
      block.alt = alt;
      setBlocks(newBlocks);
    }
  };

  // Quiz functions
  const addQuizQuestion = (blockIndex: number) => {
    const newBlocks = [...blocks];
    const block = newBlocks[blockIndex];
    
    if (block.type === 'quiz') {
      block.questions.push({ ...defaultQuizQuestion });
      setBlocks(newBlocks);
    }
  };

  const removeQuizQuestion = (blockIndex: number, questionIndex: number) => {
    const newBlocks = [...blocks];
    const block = newBlocks[blockIndex];
    
    if (block.type === 'quiz' && block.questions.length > 1) {
      block.questions.splice(questionIndex, 1);
      setBlocks(newBlocks);
    }
  };

  const updateQuizQuestion = (blockIndex: number, questionIndex: number, field: keyof typeof defaultQuizQuestion, value: any) => {
    const newBlocks = [...blocks];
    const block = newBlocks[blockIndex];
    
    if (block.type === 'quiz') {
      if (field === 'options') {
        block.questions[questionIndex].options[value.index] = value.text;
      } else if (field === 'correctOptionIndex') {
        block.questions[questionIndex].correctOptionIndex = parseInt(value);
      } else {
        (block.questions[questionIndex] as any)[field] = value;
      }
      
      setBlocks(newBlocks);
    }
  };

  // Save lesson
  const handleSave = async () => {
    if (!title.trim()) {
      toast({
        title: "Title Required",
        description: "Please provide a title for the lesson.",
        variant: "destructive",
      });
      return;
    }
    
    if (blocks.length === 0) {
      toast({
        title: "Content Required",
        description: "Please add at least one content block to the lesson.",
        variant: "destructive",
      });
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      const lessonData = {
        courseId,
        title,
        content: { blocks },
        order: lesson?.order || lessonOrder,
      };
      
      if (lesson) {
        await apiRequest('PUT', `/api/lessons/${lesson.id}`, lessonData);
        queryClient.invalidateQueries({ queryKey: [`/api/courses/${courseId}/lessons`] });
        queryClient.invalidateQueries({ queryKey: [`/api/lessons/${lesson.id}`] });
      } else {
        await apiRequest('POST', '/api/lessons', lessonData);
        queryClient.invalidateQueries({ queryKey: [`/api/courses/${courseId}/lessons`] });
      }
      
      toast({
        title: "Success",
        description: `Lesson ${lesson ? 'updated' : 'created'} successfully.`,
      });
      
      onSave();
    } catch (error) {
      toast({
        title: "Error",
        description: `Failed to ${lesson ? 'update' : 'create'} lesson.`,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Render preview
  const renderPreview = (block: LessonBlock, index: number) => {
    switch (block.type) {
      case 'text':
        return (
          <div className="prose prose-neutral max-w-none">
            <div dangerouslySetInnerHTML={{ __html: block.content }} />
          </div>
        );
        
      case 'image':
        return (
          <div>
            {block.url ? (
              <img 
                src={block.url} 
                alt={block.alt || 'Image preview'} 
                className="max-w-full h-auto rounded-lg" 
              />
            ) : (
              <div className="bg-gray-100 p-12 text-center text-gray-400 rounded-lg">
                Image Preview (URL not provided)
              </div>
            )}
            {block.alt && <p className="text-sm text-gray-500 mt-2">{block.alt}</p>}
          </div>
        );
        
      case 'video':
        return (
          <div>
            {block.url ? (
              <div className="aspect-w-16 aspect-h-9">
                <iframe 
                  src={block.url} 
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                  allowFullScreen
                  className="w-full h-64 rounded-lg"
                ></iframe>
              </div>
            ) : (
              <div className="bg-gray-100 p-12 text-center text-gray-400 rounded-lg">
                Video Preview (URL not provided)
              </div>
            )}
          </div>
        );
        
      case 'audio':
        return (
          <div>
            {block.url ? (
              <audio controls className="w-full">
                <source src={block.url} />
                Your browser does not support the audio element.
              </audio>
            ) : (
              <div className="bg-gray-100 p-12 text-center text-gray-400 rounded-lg">
                Audio Preview (URL not provided)
              </div>
            )}
          </div>
        );
        
      case 'quiz':
        return (
          <div className="bg-blue-50 p-6 rounded-lg border border-blue-200">
            <h3 className="text-xl font-semibold mb-4 text-blue-900">Quiz</h3>
            {block.questions.map((question, qIndex) => (
              <div key={qIndex} className="mb-6 bg-white p-4 rounded-lg border border-blue-100">
                <h4 className="text-md font-medium mb-3 text-gray-800">{qIndex + 1}. {question.question}</h4>
                {question.options.map((option, oIndex) => (
                  <div key={oIndex} className={`p-3 rounded-lg mb-2 transition-colors ${
                    oIndex === question.correctOptionIndex 
                      ? 'bg-green-50 border-2 border-green-200' 
                      : 'bg-gray-50 border border-gray-200 hover:bg-gray-100'
                  }`}>
                    <label className="flex items-center space-x-3 cursor-pointer">
                      <input 
                        type="radio" 
                        checked={oIndex === question.correctOptionIndex} 
                        readOnly 
                        className="h-4 w-4 text-blue-600"
                      />
                      <span className="text-gray-700">{option}</span>
                      {oIndex === question.correctOptionIndex && (
                        <span className="ml-auto bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full">
                          Correct Answer
                        </span>
                      )}
                    </label>
                  </div>
                ))}
              </div>
            ))}
          </div>
        );
        
      default:
        return null;
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>{lesson ? 'Edit Lesson' : 'Create New Lesson'}</span>
            <div className="flex items-center space-x-2">
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => setPreviewMode(!previewMode)}
              >
                {previewMode ? (
                  <>
                    <Pencil className="h-4 w-4 mr-2" />
                    Edit Mode
                  </>
                ) : (
                  <>
                    <Eye className="h-4 w-4 mr-2" />
                    Preview
                  </>
                )}
              </Button>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <Label htmlFor="title">Lesson Title</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter lesson title"
                className="mt-1"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Editor */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="editor" className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Content Editor
          </TabsTrigger>
          <TabsTrigger value="ai-tools" className="flex items-center gap-2">
            <Sparkles className="h-4 w-4" />
            AI Tools
          </TabsTrigger>
        </TabsList>

        <TabsContent value="editor" className="space-y-4">
          {/* Add Content Buttons */}
          {!previewMode && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Add Content</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => addBlock('text')}
                    className="flex flex-col h-16"
                  >
                    <FileText className="h-5 w-5 mb-1" />
                    Text
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => addBlock('image')}
                    className="flex flex-col h-16"
                  >
                    <Image className="h-5 w-5 mb-1" />
                    Image
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => addBlock('video')}
                    className="flex flex-col h-16"
                  >
                    <Video className="h-5 w-5 mb-1" />
                    Video
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => addBlock('audio')}
                    className="flex flex-col h-16"
                  >
                    <Music className="h-5 w-5 mb-1" />
                    Audio
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => addBlock('quiz')}
                    className="flex flex-col h-16"
                  >
                    <HelpCircle className="h-5 w-5 mb-1" />
                    Quiz
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Content Blocks */}
          <div className="space-y-4">
            {blocks.map((block, index) => (
              <Card key={index} className="border-l-4 border-l-blue-500">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <div className="flex items-center space-x-2">
                    {block.type === 'text' && <FileText className="h-4 w-4" />}
                    {block.type === 'image' && <Image className="h-4 w-4" />}
                    {block.type === 'video' && <Video className="h-4 w-4" />}
                    {block.type === 'audio' && <Music className="h-4 w-4" />}
                    {block.type === 'quiz' && <HelpCircle className="h-4 w-4" />}
                    <span className="text-sm font-medium capitalize">
                      {block.type} Block
                    </span>
                  </div>
                  {!previewMode && (
                    <div className="flex items-center space-x-1">
                      <Button 
                        variant="ghost" 
                        size="icon"
                        onClick={() => {
                          setSelectedBlockIndex(index);
                          setShowAiDialog(true);
                        }}
                        className="h-8 w-8"
                      >
                        <Sparkles className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon"
                        onClick={() => moveBlockUp(index)}
                        disabled={index === 0}
                        className="h-8 w-8"
                      >
                        <MoveUp className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon"
                        onClick={() => moveBlockDown(index)}
                        disabled={index === blocks.length - 1}
                        className="h-8 w-8"
                      >
                        <MoveDown className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon"
                        onClick={() => removeBlock(index)}
                        className="h-8 w-8 text-red-500 hover:text-red-700"
                        disabled={blocks.length === 1}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </CardHeader>
                <CardContent>
                  {previewMode ? (
                    renderPreview(block, index)
                  ) : (
                    <>
                      {/* Text Block Editor */}
                      {block.type === 'text' && (
                        <div className="space-y-2">
                          <Label>Content (HTML)</Label>
                          <Textarea
                            value={block.content}
                            onChange={(e) => updateBlockContent(index, e.target.value)}
                            placeholder="Enter HTML content or plain text"
                            className="font-mono text-sm min-h-[120px]"
                          />
                        </div>
                      )}
                      
                      {/* Image Block Editor */}
                      {block.type === 'image' && (
                        <div className="space-y-4">
                          <div>
                            <Label>Image URL</Label>
                            <Input
                              value={(block as any).url || ''}
                              onChange={(e) => updateBlockUrl(index, e.target.value)}
                              placeholder="https://example.com/image.jpg"
                              className="mt-1"
                            />
                          </div>
                          <div>
                            <Label>Alt Text</Label>
                            <Input
                              value={(block as any).alt || ''}
                              onChange={(e) => updateBlockAlt(index, e.target.value)}
                              placeholder="Descriptive text for the image"
                              className="mt-1"
                            />
                          </div>
                        </div>
                      )}
                      
                      {/* Video Block Editor */}
                      {block.type === 'video' && (
                        <div>
                          <Label>Video Embed URL</Label>
                          <Input
                            value={(block as any).url || ''}
                            onChange={(e) => updateBlockUrl(index, e.target.value)}
                            placeholder="https://www.youtube.com/embed/VIDEO_ID"
                            className="mt-1"
                          />
                        </div>
                      )}
                      
                      {/* Audio Block Editor */}
                      {block.type === 'audio' && (
                        <div>
                          <Label>Audio URL</Label>
                          <Input
                            value={(block as any).url || ''}
                            onChange={(e) => updateBlockUrl(index, e.target.value)}
                            placeholder="https://example.com/audio.mp3"
                            className="mt-1"
                          />
                        </div>
                      )}
                      
                      {/* Quiz Block Editor */}
                      {block.type === 'quiz' && (
                        <div className="space-y-4">
                          <div className="flex items-center justify-between">
                            <Label>Quiz Questions</Label>
                            <Button 
                              size="sm" 
                              onClick={() => addQuizQuestion(index)}
                            >
                              <Plus className="h-4 w-4 mr-1" />
                              Add Question
                            </Button>
                          </div>
                          {block.questions.map((question, qIndex) => (
                            <Card key={qIndex} className="p-4">
                              <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                  <Label>Question {qIndex + 1}</Label>
                                  {block.questions.length > 1 && (
                                    <Button 
                                      variant="ghost" 
                                      size="sm"
                                      onClick={() => removeQuizQuestion(index, qIndex)}
                                      className="text-red-500"
                                    >
                                      <Trash2 className="h-4 w-4" />
                                    </Button>
                                  )}
                                </div>
                                <Input
                                  value={question.question}
                                  onChange={(e) => updateQuizQuestion(index, qIndex, 'question', e.target.value)}
                                  placeholder="Enter question"
                                />
                                <div className="space-y-2">
                                  <Label>Answer Options</Label>
                                  {question.options.map((option, oIndex) => (
                                    <div key={oIndex} className="flex items-center space-x-2">
                                      <input
                                        type="radio"
                                        checked={oIndex === question.correctOptionIndex}
                                        onChange={() => updateQuizQuestion(index, qIndex, 'correctOptionIndex', oIndex)}
                                        className="h-4 w-4"
                                      />
                                      <Input
                                        value={option}
                                        onChange={(e) => updateQuizQuestion(index, qIndex, 'options', { index: oIndex, text: e.target.value })}
                                        placeholder={`Option ${oIndex + 1}`}
                                        className="flex-1"
                                      />
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </Card>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="ai-tools" className="space-y-6">
          {/* Quick AI Templates */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5" />
                Quick AI Templates
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {quickAITemplates.map((template, index) => (
                  <Button
                    key={index}
                    variant="outline"
                    className="h-auto p-4 flex flex-col items-start space-y-2"
                    onClick={() => {
                      setAiPrompt(template.prompt);
                      setAiContentType(template.type);
                      generateAIContent();
                    }}
                  >
                    <div className="flex items-center gap-2">
                      {template.icon}
                      <span className="font-medium">{template.name}</span>
                    </div>
                    <p className="text-xs text-gray-600 text-left">{template.prompt}</p>
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Custom AI Generation */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="h-5 w-5" />
                Custom AI Content Generation
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Content Type</Label>
                <Select value={aiContentType} onValueChange={(value: any) => setAiContentType(value)}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="text">Text Content</SelectItem>
                    <SelectItem value="quiz">Quiz Questions</SelectItem>
                    <SelectItem value="code">Code Examples</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>AI Prompt</Label>
                <Textarea
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  placeholder="Describe what you want to generate..."
                  className="mt-1 min-h-[100px]"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>Style</Label>
                  <Select value={aiOptions.style} onValueChange={(value) => setAiOptions({...aiOptions, style: value})}>
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="professional">Professional</SelectItem>
                      <SelectItem value="casual">Casual</SelectItem>
                      <SelectItem value="academic">Academic</SelectItem>
                      <SelectItem value="conversational">Conversational</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Length</Label>
                  <Select value={aiOptions.length} onValueChange={(value) => setAiOptions({...aiOptions, length: value})}>
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="short">Short</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="long">Long</SelectItem>
                      <SelectItem value="detailed">Detailed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {aiContentType === 'quiz' && (
                <div>
                  <Label>Number of Questions</Label>
                  <Select 
                    value={aiOptions.numQuestions.toString()} 
                    onValueChange={(value) => setAiOptions({...aiOptions, numQuestions: parseInt(value)})}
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
              )}

              {aiContentType === 'code' && (
                <div>
                  <Label>Programming Language</Label>
                  <Select 
                    value={aiOptions.programmingLanguage} 
                    onValueChange={(value) => setAiOptions({...aiOptions, programmingLanguage: value})}
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="javascript">JavaScript</SelectItem>
                      <SelectItem value="python">Python</SelectItem>
                      <SelectItem value="java">Java</SelectItem>
                      <SelectItem value="csharp">C#</SelectItem>
                      <SelectItem value="cpp">C++</SelectItem>
                      <SelectItem value="html">HTML</SelectItem>
                      <SelectItem value="css">CSS</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}

              <Button 
                onClick={generateAIContent} 
                disabled={isGenerating || !aiPrompt.trim()}
                className="w-full"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Wand2 className="h-4 w-4 mr-2" />
                    Generate Content
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* AI Generation Dialog */}
      <Dialog open={showAiDialog} onOpenChange={setShowAiDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Generate AI Content for Block</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Content Type</Label>
              <Select value={aiContentType} onValueChange={(value: any) => setAiContentType(value)}>
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="text">Text Content</SelectItem>
                  <SelectItem value="quiz">Quiz Questions</SelectItem>
                  <SelectItem value="code">Code Examples</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>AI Prompt</Label>
              <Textarea
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                placeholder="Describe what you want to generate..."
                className="mt-1 min-h-[100px]"
              />
            </div>

            <div className="flex gap-2">
              <Button 
                onClick={generateAIContent} 
                disabled={isGenerating || !aiPrompt.trim()}
                className="flex-1"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Wand2 className="h-4 w-4 mr-2" />
                    Generate Content
                  </>
                )}
              </Button>
              <Button variant="outline" onClick={() => setShowAiDialog(false)}>
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Footer Actions */}
      <Card>
        <CardFooter className="flex justify-between">
          <Button variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button 
            onClick={handleSave} 
            disabled={isSubmitting || !title.trim()}
            className="min-w-[120px]"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                {lesson ? 'Update' : 'Create'} Lesson
              </>
            )}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
};

export default EnhancedLessonEditor;