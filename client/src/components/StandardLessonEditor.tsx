import { useState, useRef, useCallback } from 'react';
import { useToast } from '@/hooks/use-toast';
import AdvancedAIGenerator from './AdvancedAIGenerator';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { 
  Card, 
  CardContent,
  CardHeader,
  CardTitle 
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
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  Eye, 
  Edit3, 
  Save, 
  X, 
  Plus, 
  Trash2, 
  Upload, 
  FileText, 
  Image, 
  Video, 
  Headphones, 
  HelpCircle, 
  Code, 
  ChevronDown, 
  ChevronRight, 
  Loader2, 
  Sparkles, 
  Brain
} from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';

interface LessonBlock {
  id: string;
  type: 'text' | 'image' | 'video' | 'audio' | 'quiz' | 'flashcard' | 'code' | 'imported-snippet' | 'flashcard-pack' | 'interactive-quiz';
  content: any;
  metadata?: {
    source?: string;
    imported?: boolean;
    aiGenerated?: boolean;
  };
}

interface LessonSection {
  id: string;
  title: string;
  blocks: LessonBlock[];
  collapsed?: boolean;
}

interface LessonContent {
  title: string;
  sections: LessonSection[];
  metadata: {
    difficulty: 'beginner' | 'intermediate' | 'advanced';
    duration: number;
    tags: string[];
    coverImage?: string;
    description?: string;
    visibility: 'private' | 'public';
    pricing: 'free' | 'paid';
  };
}

interface StandardLessonEditorProps {
  courseId: number;
  lesson?: any;
  lessonOrder: number;
  onSave: () => void;
  onCancel: () => void;
}

const StandardLessonEditor = ({ 
  courseId, 
  lesson, 
  lessonOrder, 
  onSave, 
  onCancel 
}: StandardLessonEditorProps) => {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Core editor state
  const [lessonContent, setLessonContent] = useState<LessonContent>(() => {
    // Handle both sectioned and flat block formats
    let sections = [];
    
    if (lesson?.content?.sections) {
      // New sectioned format
      sections = lesson.content.sections;
    } else if (lesson?.content?.blocks) {
      // Legacy flat blocks format - convert to sections
      sections = [{
        id: '1',
        title: 'Lesson Content',
        blocks: lesson.content.blocks.map((block: any) => ({
          id: block.id || generateId(),
          type: block.type,
          content: block.content
        }))
      }];
    } else {
      // No content - create default
      sections = [{
        id: '1',
        title: 'Introduction',
        blocks: [{
          id: 'block-1',
          type: 'text',
          content: '<p>Start writing your lesson content here...</p>'
        }]
      }];
    }

    return {
      title: lesson?.title || '',
      sections,
      metadata: {
        difficulty: lesson?.difficulty || 'beginner',
        duration: lesson?.duration || 30,
        tags: lesson?.tags || [],
        coverImage: lesson?.coverImage,
        description: lesson?.description || '',
        visibility: lesson?.visibility || 'private',
        pricing: lesson?.pricing || 'free'
      }
    };
  });

  const [currentView, setCurrentView] = useState<'edit' | 'preview'>('edit');
  const [selectedBlock, setSelectedBlock] = useState<string | null>(null);
  const [isAutoSaving, setIsAutoSaving] = useState(false);
  const [unsavedChanges, setUnsavedChanges] = useState(false);
  
  // Import state
  const [showImportDialog, setShowImportDialog] = useState(false);
  const [importType, setImportType] = useState<'pdf' | 'docx' | 'txt' | 'url'>('pdf');
  const [isImporting, setIsImporting] = useState(false);
  const [urlToImport, setUrlToImport] = useState('');
  
  // Advanced AI Generator state
  const [showAdvancedAI, setShowAdvancedAI] = useState(false);

  // Generate unique IDs
  const generateId = () => Math.random().toString(36).substr(2, 9);

  // Advanced AI content generation handler
  const handleAdvancedAIGeneration = (content: any, blockType: string) => {
    let newBlock: LessonBlock;

    switch (blockType) {
      case 'text':
        newBlock = {
          id: generateId(),
          type: 'text',
          content: content.html || content.text || content,
          metadata: { aiGenerated: true }
        };
        break;
      case 'quiz':
        newBlock = {
          id: generateId(),
          type: 'interactive-quiz',
          content: {
            title: 'AI Generated Quiz',
            questions: content.questions?.map((q: any, index: number) => ({
              id: `q-${index}`,
              question: q.question,
              type: 'multiple-choice',
              options: q.options || ['Option A', 'Option B', 'Option C', 'Option D'],
              correctAnswer: q.correctAnswer || 0,
              explanation: q.explanation || 'Explanation not provided',
              difficulty: 1,
              points: 1,
              timeLimit: 30
            })) || [],
            totalQuestions: content.questions?.length || 0,
            passingScore: 70,
            showResults: true,
            randomizeOrder: false,
            allowRetry: true
          },
          metadata: { aiGenerated: true }
        };
        break;
      case 'flashcard':
        // Handle both direct flashcards array and nested content structure
        const flashcards = content.flashcards || content.cards || [];
        newBlock = {
          id: generateId(),
          type: 'flashcard-pack',
          content: {
            title: 'AI Generated Flashcards',
            cards: flashcards.map((card: any, index: number) => ({
              id: `card-${index}`,
              front: card.front,
              back: card.back,
              difficulty: card.difficulty || 'medium',
              category: card.category || 'general'
            })),
            totalCards: flashcards.length,
            reviewMode: 'standard'
          },
          metadata: { aiGenerated: true }
        };
        break;
      case 'code':
        newBlock = {
          id: generateId(),
          type: 'code',
          content: {
            code: content.code || content.text || content,
            language: content.language || 'javascript',
            theme: 'vs-dark'
          },
          metadata: { aiGenerated: true }
        };
        break;
      default:
        newBlock = {
          id: generateId(),
          type: 'text',
          content: content.html || content.text || content,
          metadata: { aiGenerated: true }
        };
    }

    // Add to the first section or create a new one if none exists
    setLessonContent(prev => {
      if (prev.sections.length === 0) {
        return {
          ...prev,
          sections: [{
            id: generateId(),
            title: 'AI Generated Content',
            blocks: [newBlock]
          }]
        };
      } else {
        return {
          ...prev,
          sections: prev.sections.map((section, index) =>
            index === 0 
              ? { ...section, blocks: [...section.blocks, newBlock] }
              : section
          )
        };
      }
    });

    setUnsavedChanges(true);
    
    toast({
      title: "AI Content Generated",
      description: `Added ${blockType} content to your lesson`,
    });
  };

  // Auto-save functionality
  const autoSave = useCallback(async () => {
    if (!unsavedChanges) return;
    
    setIsAutoSaving(true);
    try {
      const lessonData = {
        courseId,
        title: lessonContent.title,
        content: lessonContent,
        order: lesson?.order || lessonOrder,
      };
      
      if (lesson) {
        await apiRequest('PUT', `/api/lessons/${lesson.id}`, lessonData);
      } else {
        await apiRequest('POST', '/api/lessons', lessonData);
      }
      
      setUnsavedChanges(false);
    } catch (error) {
      console.error('Auto-save failed:', error);
    } finally {
      setIsAutoSaving(false);
    }
  }, [courseId, lessonContent, lesson, lessonOrder, unsavedChanges]);

  // Section management
  const addSection = () => {
    const newSection: LessonSection = {
      id: generateId(),
      title: 'New Section',
      blocks: [{
        id: generateId(),
        type: 'text',
        content: '<p>Start writing...</p>'
      }]
    };

    setLessonContent(prev => ({
      ...prev,
      sections: [...prev.sections, newSection]
    }));
    setUnsavedChanges(true);
  };

  const updateSectionTitle = (sectionId: string, title: string) => {
    setLessonContent(prev => ({
      ...prev,
      sections: prev.sections.map(section =>
        section.id === sectionId ? { ...section, title } : section
      )
    }));
    setUnsavedChanges(true);
  };

  const deleteSection = (sectionId: string) => {
    setLessonContent(prev => ({
      ...prev,
      sections: prev.sections.filter(section => section.id !== sectionId)
    }));
    setUnsavedChanges(true);
  };

  const toggleSectionCollapse = (sectionId: string) => {
    setLessonContent(prev => ({
      ...prev,
      sections: prev.sections.map(section =>
        section.id === sectionId 
          ? { ...section, collapsed: !section.collapsed }
          : section
      )
    }));
  };

  // Block management
  const addBlock = (sectionId: string, type: LessonBlock['type']) => {
    const newBlock: LessonBlock = {
      id: generateId(),
      type,
      content: getDefaultBlockContent(type)
    };

    setLessonContent(prev => ({
      ...prev,
      sections: prev.sections.map(section =>
        section.id === sectionId
          ? { ...section, blocks: [...section.blocks, newBlock] }
          : section
      )
    }));
    setUnsavedChanges(true);
  };

  const updateBlock = (sectionId: string, blockId: string, content: any) => {
    setLessonContent(prev => ({
      ...prev,
      sections: prev.sections.map(section =>
        section.id === sectionId
          ? {
              ...section,
              blocks: section.blocks.map(block =>
                block.id === blockId ? { ...block, content } : block
              )
            }
          : section
      )
    }));
    setUnsavedChanges(true);
  };

  const deleteBlock = (sectionId: string, blockId: string) => {
    setLessonContent(prev => ({
      ...prev,
      sections: prev.sections.map(section =>
        section.id === sectionId
          ? {
              ...section,
              blocks: section.blocks.filter(block => block.id !== blockId)
            }
          : section
      )
    }));
    setUnsavedChanges(true);
  };

  const getDefaultBlockContent = (type: LessonBlock['type']) => {
    switch (type) {
      case 'text':
        return '<p>Enter your text content here...</p>';
      case 'image':
        return { url: '', alt: '', caption: '' };
      case 'video':
        return { url: '', title: '', duration: 0 };
      case 'audio':
        return { url: '', title: '', duration: 0 };
      case 'quiz':
        return {
          question: 'Enter your question',
          type: 'multiple-choice',
          options: ['Option A', 'Option B', 'Option C', 'Option D'],
          correctAnswer: 0,
          explanation: 'Explanation for the correct answer'
        };
      case 'flashcard':
        return { front: 'Front of card', back: 'Back of card' };
      case 'code':
        return { code: '// Enter your code here', language: 'javascript' };
      default:
        return '';
    }
  };

  // File import functionality
  const handleFileImport = async (file: File) => {
    setIsImporting(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('courseId', courseId.toString());
      formData.append('operation', 'import-to-lesson');

      let endpoint = '';
      switch (importType) {
        case 'pdf':
          endpoint = '/api/import/pdf-to-lesson';
          break;
        case 'docx':
          endpoint = '/api/import/docx-to-lesson';
          break;
        case 'txt':
          endpoint = '/api/import/txt-to-lesson';
          break;
        default:
          throw new Error('Unsupported file type');
      }

      const response = await fetch(endpoint, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Import failed');
      }

      const result = await response.json();
      
      // Add imported content as new sections
      if (result.sections) {
        const importedSections = result.sections.map((section: any) => ({
          id: generateId(),
          title: section.title || 'Imported Section',
          blocks: section.blocks.map((block: any) => ({
            id: generateId(),
            type: block.type || 'imported-snippet',
            content: block.content,
            metadata: { imported: true, source: file.name }
          }))
        }));

        setLessonContent(prev => ({
          ...prev,
          sections: [...prev.sections, ...importedSections]
        }));
      }

      toast({
        title: "Import Successful",
        description: `Imported content from ${file.name}`,
      });

      setShowImportDialog(false);
    } catch (error: any) {
      toast({
        title: "Import Failed",
        description: error.message || "Failed to import file",
        variant: "destructive",
      });
    } finally {
      setIsImporting(false);
    }
  };

  // Save lesson
  const handleSave = async () => {
    try {
      const lessonData = {
        courseId,
        title: lessonContent.title,
        content: lessonContent,
        order: lesson?.order || lessonOrder,
        difficulty: lessonContent.metadata.difficulty,
        duration: lessonContent.metadata.duration,
        tags: lessonContent.metadata.tags,
        coverImage: lessonContent.metadata.coverImage,
        description: lessonContent.metadata.description,
        visibility: lessonContent.metadata.visibility,
        pricing: lessonContent.metadata.pricing
      };
      
      if (lesson) {
        await apiRequest('PUT', `/api/lessons/${lesson.id}`, lessonData);
      } else {
        await apiRequest('POST', '/api/lessons', lessonData);
      }
      
      setUnsavedChanges(false);
      toast({
        title: "Lesson Saved",
        description: "Your lesson has been saved successfully",
      });
      
      onSave();
    } catch (error: any) {
      toast({
        title: "Save Failed",
        description: error.message || "Failed to save lesson",
        variant: "destructive",
      });
    }
  };

  // Render block editor based on type
  const renderBlockEditor = (sectionId: string, block: LessonBlock) => {
    switch (block.type) {
      case 'text':
        return (
          <Textarea
            value={block.content}
            onChange={(e) => updateBlock(sectionId, block.id, e.target.value)}
            className="min-h-[150px]"
            placeholder="Enter your text content..."
          />
        );
      case 'quiz':
        return (
          <div className="space-y-4">
            <Input
              value={block.content.question}
              onChange={(e) => updateBlock(sectionId, block.id, { ...block.content, question: e.target.value })}
              placeholder="Enter quiz question"
            />
            {block.content.options.map((option: string, index: number) => (
              <div key={index} className="flex items-center space-x-2">
                <Input
                  value={option}
                  onChange={(e) => {
                    const newOptions = [...block.content.options];
                    newOptions[index] = e.target.value;
                    updateBlock(sectionId, block.id, { ...block.content, options: newOptions });
                  }}
                  placeholder={`Option ${index + 1}`}
                />
                <Button
                  variant={block.content.correctAnswer === index ? "default" : "outline"}
                  size="sm"
                  onClick={() => updateBlock(sectionId, block.id, { ...block.content, correctAnswer: index })}
                >
                  {block.content.correctAnswer === index ? "✓" : ""}
                </Button>
              </div>
            ))}
          </div>
        );
      case 'flashcard-pack':
        return (
          <div className="space-y-4">
            <div>
              <Label>Flashcard Pack Title</Label>
              <Input
                value={block.content.title || 'AI Generated Flashcards'}
                onChange={(e) => updateBlock(sectionId, block.id, { 
                  ...block.content, 
                  title: e.target.value 
                })}
                placeholder="Enter flashcard pack title"
              />
            </div>
            
            <div className="space-y-3">
              <Label>Cards ({block.content.cards?.length || 0} total)</Label>
              {block.content.cards?.map((card: any, index: number) => (
                <Card key={index} className="p-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-xs">Front</Label>
                      <Textarea
                        value={card.front}
                        onChange={(e) => {
                          const newCards = [...block.content.cards];
                          newCards[index] = { ...card, front: e.target.value };
                          updateBlock(sectionId, block.id, { 
                            ...block.content, 
                            cards: newCards 
                          });
                        }}
                        placeholder="Front of card"
                        className="min-h-[80px]"
                      />
                    </div>
                    <div>
                      <Label className="text-xs">Back</Label>
                      <Textarea
                        value={card.back}
                        onChange={(e) => {
                          const newCards = [...block.content.cards];
                          newCards[index] = { ...card, back: e.target.value };
                          updateBlock(sectionId, block.id, { 
                            ...block.content, 
                            cards: newCards 
                          });
                        }}
                        placeholder="Back of card"
                        className="min-h-[80px]"
                      />
                    </div>
                  </div>
                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center space-x-2">
                      <Label className="text-xs">Difficulty:</Label>
                      <Select 
                        value={card.difficulty || 'medium'}
                        onValueChange={(value) => {
                          const newCards = [...block.content.cards];
                          newCards[index] = { ...card, difficulty: value };
                          updateBlock(sectionId, block.id, { 
                            ...block.content, 
                            cards: newCards 
                          });
                        }}
                      >
                        <SelectTrigger className="w-24 h-8">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="easy">Easy</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="hard">Hard</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const newCards = block.content.cards.filter((_: any, i: number) => i !== index);
                        updateBlock(sectionId, block.id, { 
                          ...block.content, 
                          cards: newCards,
                          totalCards: newCards.length 
                        });
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </Card>
              )) || []}
              
              <Button
                variant="outline"
                onClick={() => {
                  const newCard = {
                    id: `card-${Date.now()}`,
                    front: 'New card front',
                    back: 'New card back',
                    difficulty: 'medium',
                    category: 'general'
                  };
                  const newCards = [...(block.content.cards || []), newCard];
                  updateBlock(sectionId, block.id, { 
                    ...block.content, 
                    cards: newCards,
                    totalCards: newCards.length 
                  });
                }}
                className="w-full"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add New Card
              </Button>
            </div>
          </div>
        );
      default:
        return (
          <Textarea
            value={typeof block.content === 'string' ? block.content : JSON.stringify(block.content, null, 2)}
            onChange={(e) => updateBlock(sectionId, block.id, e.target.value)}
            className="min-h-[100px]"
            placeholder="Enter content..."
          />
        );
    }
  };

  // Render block preview
  const renderBlockPreview = (block: LessonBlock) => {
    switch (block.type) {
      case 'text':
        return (
          <div 
            className="prose max-w-none"
            dangerouslySetInnerHTML={{ __html: block.content }}
          />
        );
      case 'quiz':
        return (
          <div className="bg-blue-50 p-4 rounded-lg border">
            <h4 className="font-medium mb-3">{block.content.question}</h4>
            <div className="space-y-2">
              {block.content.options.map((option: string, index: number) => (
                <div 
                  key={index}
                  className={`p-2 rounded border ${
                    index === block.content.correctAnswer 
                      ? 'bg-green-100 border-green-300' 
                      : 'bg-white border-gray-200'
                  }`}
                >
                  {option}
                </div>
              ))}
            </div>
          </div>
        );
      case 'flashcard-pack':
        return (
          <div className="bg-gradient-to-r from-indigo-50 to-blue-50 p-6 rounded-lg border">
            <div className="flex items-center justify-between mb-4">
              <h4 className="font-medium text-indigo-900">{block.content.title}</h4>
              <Badge variant="outline" className="text-indigo-600 border-indigo-600">
                {block.content.totalCards || block.content.cards?.length || 0} cards
              </Badge>
            </div>
            {block.content.cards && block.content.cards.length > 0 && (
              <div className="bg-white p-4 rounded border">
                <h5 className="text-xs font-medium text-gray-500 mb-2">SAMPLE CARD</h5>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="p-2 bg-gray-50 rounded">
                    <span className="text-xs text-gray-500">Front:</span>
                    <div className="text-sm font-medium">{block.content.cards[0].front}</div>
                  </div>
                  <div className="p-2 bg-gray-50 rounded">
                    <span className="text-xs text-gray-500">Back:</span>
                    <div className="text-sm">{block.content.cards[0].back}</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      case 'interactive-quiz':
        return (
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-6 rounded-lg border">
            <div className="flex items-center justify-between mb-4">
              <h4 className="font-medium text-green-900">{block.content.title}</h4>
              <Badge variant="outline" className="text-green-600 border-green-600">
                {block.content.totalQuestions} questions
              </Badge>
            </div>
            <p className="text-sm text-green-700 mb-4">Interactive quiz with instant feedback and progress tracking</p>
            {block.content.questions && block.content.questions.length > 0 && (
              <div className="bg-white p-4 rounded border">
                <h5 className="text-xs font-medium text-gray-500 mb-2">SAMPLE QUESTION</h5>
                <div className="font-medium mb-2">{block.content.questions[0].question}</div>
                <div className="text-sm text-gray-600 space-y-1">
                  {block.content.questions[0].options?.map((option: string, index: number) => (
                    <div key={index} className="flex items-center space-x-2">
                      <span className={`w-6 h-6 rounded-full text-xs flex items-center justify-center ${
                        index === block.content.questions[0].correctAnswer 
                          ? 'bg-green-100 text-green-700' 
                          : 'bg-gray-100 text-gray-600'
                      }`}>
                        {String.fromCharCode(65 + index)}
                      </span>
                      <span>{option}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      default:
        return (
          <div className="p-4 bg-gray-50 rounded border">
            <pre className="text-sm">{JSON.stringify(block.content, null, 2)}</pre>
          </div>
        );
    }
  };

  return (
    <div className="h-full flex flex-col bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b p-4 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div>
            <Input
              value={lessonContent.title}
              onChange={(e) => {
                setLessonContent(prev => ({ ...prev, title: e.target.value }));
                setUnsavedChanges(true);
              }}
              className="text-xl font-semibold border-none shadow-none px-0"
              placeholder="Lesson Title"
            />
            <p className="text-sm text-gray-500">Course Lesson Editor</p>
          </div>
          {unsavedChanges && (
            <Badge variant="outline" className="text-orange-600 border-orange-600">
              Unsaved Changes
            </Badge>
          )}
          {isAutoSaving && (
            <Badge variant="outline" className="text-blue-600 border-blue-600">
              <Loader2 className="h-3 w-3 mr-1 animate-spin" />
              Auto-saving...
            </Badge>
          )}
        </div>

        <div className="flex items-center space-x-2">
          <Tabs value={currentView} onValueChange={(value: any) => setCurrentView(value)}>
            <TabsList>
              <TabsTrigger value="edit">
                <Edit3 className="h-4 w-4 mr-2" />
                Edit
              </TabsTrigger>
              <TabsTrigger value="preview">
                <Eye className="h-4 w-4 mr-2" />
                Preview
              </TabsTrigger>
            </TabsList>
          </Tabs>

          <Button
            variant="outline"
            onClick={() => setShowAdvancedAI(true)}
            className="border-purple-300 text-purple-700 hover:bg-purple-50"
          >
            <Brain className="h-4 w-4 mr-2" />
            AI Generator
          </Button>

          <Button onClick={handleSave} disabled={!unsavedChanges}>
            <Save className="h-4 w-4 mr-2" />
            Save
          </Button>
          <Button variant="outline" onClick={onCancel}>
            <X className="h-4 w-4 mr-2" />
            Cancel
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Main Editor */}
        <div className="flex-1 overflow-y-auto p-6">
          {currentView === 'edit' ? (
            <div className="max-w-4xl mx-auto space-y-6">
              {/* Lesson Metadata */}
              <Card>
                <CardHeader>
                  <CardTitle>Lesson Settings</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <Label>Difficulty</Label>
                      <Select 
                        value={lessonContent.metadata.difficulty}
                        onValueChange={(value: any) => {
                          setLessonContent(prev => ({
                            ...prev,
                            metadata: { ...prev.metadata, difficulty: value }
                          }));
                          setUnsavedChanges(true);
                        }}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="beginner">Beginner</SelectItem>
                          <SelectItem value="intermediate">Intermediate</SelectItem>
                          <SelectItem value="advanced">Advanced</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Duration (minutes)</Label>
                      <Input
                        type="number"
                        value={lessonContent.metadata.duration}
                        onChange={(e) => {
                          setLessonContent(prev => ({
                            ...prev,
                            metadata: { ...prev.metadata, duration: parseInt(e.target.value) || 0 }
                          }));
                          setUnsavedChanges(true);
                        }}
                      />
                    </div>
                    <div>
                      <Label>Visibility</Label>
                      <Select 
                        value={lessonContent.metadata.visibility}
                        onValueChange={(value: any) => {
                          setLessonContent(prev => ({
                            ...prev,
                            metadata: { ...prev.metadata, visibility: value }
                          }));
                          setUnsavedChanges(true);
                        }}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="private">Private</SelectItem>
                          <SelectItem value="public">Public</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div>
                    <Label>Description</Label>
                    <Textarea
                      value={lessonContent.metadata.description}
                      onChange={(e) => {
                        setLessonContent(prev => ({
                          ...prev,
                          metadata: { ...prev.metadata, description: e.target.value }
                        }));
                        setUnsavedChanges(true);
                      }}
                      placeholder="Brief description of this lesson..."
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Lesson Sections */}
              <div className="space-y-4">
                {lessonContent.sections.map((section) => (
                  <Collapsible key={section.id} defaultOpen={!section.collapsed}>
                    <Card>
                      <div className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3 flex-1">
                            <CollapsibleTrigger asChild>
                              <Button variant="ghost" size="sm">
                                <ChevronDown className="h-4 w-4" />
                              </Button>
                            </CollapsibleTrigger>
                            <Input
                              value={section.title}
                              onChange={(e) => updateSectionTitle(section.id, e.target.value)}
                              className="font-medium border-none shadow-none px-0"
                              placeholder="Section Title"
                            />
                          </div>
                          <div className="flex items-center space-x-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => addBlock(section.id, 'text')}
                            >
                              <Plus className="h-4 w-4 mr-1" />
                              Add Block
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => deleteSection(section.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>

                        <CollapsibleContent className="mt-4">
                          <div className="space-y-4">
                            {section.blocks.map((block) => (
                              <Card key={block.id} className="relative">
                                <CardContent className="p-4">
                                  <div className="flex items-center justify-between mb-3">
                                    <div className="flex items-center space-x-2">
                                      <Badge variant="outline">{block.type}</Badge>
                                      {block.metadata?.aiGenerated && (
                                        <Badge variant="outline" className="text-purple-600 border-purple-600">
                                          <Sparkles className="h-3 w-3 mr-1" />
                                          AI Generated
                                        </Badge>
                                      )}
                                      {block.metadata?.imported && (
                                        <Badge variant="outline" className="text-green-600 border-green-600">
                                          <Upload className="h-3 w-3 mr-1" />
                                          Imported
                                        </Badge>
                                      )}
                                    </div>
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      onClick={() => deleteBlock(section.id, block.id)}
                                    >
                                      <Trash2 className="h-4 w-4" />
                                    </Button>
                                  </div>
                                  {renderBlockEditor(section.id, block)}
                                </CardContent>
                              </Card>
                            ))}

                            {/* Add Block Buttons */}
                            <div className="flex flex-wrap gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => addBlock(section.id, 'text')}
                              >
                                <FileText className="h-4 w-4 mr-1" />
                                Text
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => addBlock(section.id, 'image')}
                              >
                                <Image className="h-4 w-4 mr-1" />
                                Image
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => addBlock(section.id, 'video')}
                              >
                                <Video className="h-4 w-4 mr-1" />
                                Video
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => addBlock(section.id, 'quiz')}
                              >
                                <HelpCircle className="h-4 w-4 mr-1" />
                                Quiz
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => addBlock(section.id, 'code')}
                              >
                                <Code className="h-4 w-4 mr-1" />
                                Code
                              </Button>
                            </div>
                          </div>
                        </CollapsibleContent>
                      </div>
                    </Card>
                  </Collapsible>
                ))}

                {/* Add Section Button */}
                <Button
                  variant="outline"
                  onClick={addSection}
                  className="w-full py-8 border-dashed"
                >
                  <Plus className="h-5 w-5 mr-2" />
                  Add New Section
                </Button>
              </div>

              {/* Import Dialog */}
              <Dialog open={showImportDialog} onOpenChange={setShowImportDialog}>
                <DialogTrigger asChild>
                  <Button variant="outline" className="w-full">
                    <Upload className="h-4 w-4 mr-2" />
                    Import Content
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md">
                  <DialogHeader>
                    <DialogTitle>Import Content</DialogTitle>
                  </DialogHeader>
                  <Tabs value={importType} onValueChange={(value: any) => setImportType(value)}>
                    <TabsList className="grid w-full grid-cols-4">
                      <TabsTrigger value="pdf">PDF</TabsTrigger>
                      <TabsTrigger value="docx">Word</TabsTrigger>
                      <TabsTrigger value="txt">Text</TabsTrigger>
                      <TabsTrigger value="url">URL</TabsTrigger>
                    </TabsList>
                    
                    <TabsContent value="pdf" className="space-y-4">
                      <div>
                        <Label>Upload PDF File</Label>
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept=".pdf"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) handleFileImport(file);
                          }}
                          className="hidden"
                        />
                        <Button
                          variant="outline"
                          onClick={() => fileInputRef.current?.click()}
                          className="w-full mt-2"
                          disabled={isImporting}
                        >
                          {isImporting ? (
                            <>
                              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                              Importing...
                            </>
                          ) : (
                            <>
                              <Upload className="h-4 w-4 mr-2" />
                              Choose PDF File
                            </>
                          )}
                        </Button>
                      </div>
                    </TabsContent>
                  </Tabs>
                </DialogContent>
              </Dialog>
            </div>
          ) : (
            // Preview Mode
            <div className="max-w-4xl mx-auto space-y-6">
              <div className="text-center mb-8">
                <h1 className="text-3xl font-bold mb-2">{lessonContent.title}</h1>
                <div className="flex items-center justify-center space-x-4 text-sm text-gray-500">
                  <span>Difficulty: {lessonContent.metadata.difficulty}</span>
                  <span>•</span>
                  <span>Duration: {lessonContent.metadata.duration} minutes</span>
                  <span>•</span>
                  <span>{lessonContent.sections.length} sections</span>
                </div>
                {lessonContent.metadata.description && (
                  <p className="mt-4 text-gray-600">{lessonContent.metadata.description}</p>
                )}
              </div>

              {lessonContent.sections.map((section, sectionIndex) => (
                <div key={section.id}>
                  <h2 className="text-2xl font-semibold mb-4">{section.title}</h2>
                  <div className="space-y-4">
                    {section.blocks.map((block) => (
                      <div key={block.id}>
                        {renderBlockPreview(block)}
                      </div>
                    ))}
                  </div>
                  {sectionIndex < lessonContent.sections.length - 1 && (
                    <Separator className="my-8" />
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Advanced AI Generator Modal */}
      {showAdvancedAI && (
        <AdvancedAIGenerator
          onGenerate={handleAdvancedAIGeneration}
          existingSections={lessonContent.sections.map(s => s.title)}
          lessonContext={lessonContent.title}
          onClose={() => setShowAdvancedAI(false)}
        />
      )}
    </div>
  );
};

export default StandardLessonEditor;