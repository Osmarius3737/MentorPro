import { useState, useRef, useCallback } from 'react';
import { useToast } from '@/hooks/use-toast';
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
import { apiRequest } from '@/lib/queryClient';
import { queryClient } from '@/lib/queryClient';
import { 
  Loader2, 
  Plus, 
  Trash2, 
  MoveUp, 
  MoveDown,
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
  Upload,
  Download,
  FileImage,
  FileVideo,
  File,
  Link,
  RotateCcw,
  RotateCw,
  ChevronDown,
  ChevronRight,
  GripVertical,
  Wand2,
  PenTool,
  BookOpen,
  Lightbulb,
  Target,
  Languages,
  Volume2,
  Palette,
  Settings,
  Users,
  Globe,
  Lock,
  Clock,
  Tag
} from 'lucide-react';

// Lesson content interfaces
interface LessonBlock {
  id: string;
  type: 'text' | 'image' | 'video' | 'audio' | 'quiz' | 'flashcard' | 'code' | 'imported-snippet';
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
  const [lessonContent, setLessonContent] = useState<LessonContent>({
    title: lesson?.title || '',
    sections: lesson?.content?.sections || [{
      id: '1',
      title: 'Introduction',
      blocks: [{
        id: 'block-1',
        type: 'text',
        content: '<p>Start writing your lesson content here...</p>'
      }]
    }],
    metadata: {
      difficulty: lesson?.difficulty || 'beginner',
      duration: lesson?.duration || 30,
      tags: lesson?.tags || [],
      description: lesson?.description || '',
      visibility: lesson?.visibility || 'private',
      pricing: lesson?.pricing || 'free'
    }
  });

  // Editor state
  const [currentView, setCurrentView] = useState<'edit' | 'preview'>('edit');
  const [selectedBlock, setSelectedBlock] = useState<string | null>(null);
  const [isAutoSaving, setIsAutoSaving] = useState(false);
  const [unsavedChanges, setUnsavedChanges] = useState(false);
  
  // Import state
  const [showImportDialog, setShowImportDialog] = useState(false);
  const [importType, setImportType] = useState<'pdf' | 'docx' | 'txt' | 'url'>('pdf');
  const [isImporting, setIsImporting] = useState(false);
  const [urlToImport, setUrlToImport] = useState('');
  
  // AI Tools state
  const [showAIDialog, setShowAIDialog] = useState(false);
  const [showAISidebar, setShowAISidebar] = useState(false);
  const [aiOperation, setAIOperation] = useState<'generate' | 'summarize' | 'quizify' | 'flashify' | 'translate' | 'tone' | 'outline' | 'full-lesson' | 'simplify' | 'enrich' | 'image-suggestions'>('generate');
  const [aiPrompt, setAiPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [targetSectionId, setTargetSectionId] = useState<string | null>(null);
  const [aiGenerationMode, setAiGenerationMode] = useState<'prompt' | 'file' | 'context'>('prompt');
  const [aiSettings, setAiSettings] = useState({
    difficulty: 'beginner' as 'beginner' | 'intermediate' | 'expert',
    tone: 'conversational' as 'formal' | 'conversational' | 'playful' | 'academic',
    length: 'medium' as 'short' | 'medium' | 'in-depth',
    language: 'english',
    includeDiagrams: false,
    includeDefinitions: true,
    kidFriendly: false
  });
  const [aiSuggestions, setAiSuggestions] = useState<any[]>([]);
  const [selectedBlockForAI, setSelectedBlockForAI] = useState<string | null>(null);

  // Generate unique IDs
  const generateId = () => Math.random().toString(36).substr(2, 9);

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
        content: '<p>Section content...</p>'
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

  const getDefaultBlockContent = (type: LessonBlock['type']) => {
    switch (type) {
      case 'text':
        return '<p>Enter your text here...</p>';
      case 'image':
        return { url: '', alt: '', caption: '' };
      case 'video':
        return { url: '', title: '', description: '' };
      case 'audio':
        return { url: '', title: '', transcript: '' };
      case 'quiz':
        return {
          question: 'Your question here?',
          type: 'multiple-choice',
          options: ['Option A', 'Option B', 'Option C', 'Option D'],
          correctAnswer: 0,
          explanation: ''
        };
      case 'flashcard':
        return { front: 'Front of card', back: 'Back of card' };
      case 'code':
        return { 
          language: 'javascript', 
          code: '// Your code here\nconsole.log("Hello, World!");',
          title: ''
        };
      case 'imported-snippet':
        return { text: '', source: '', originalType: '' };
      default:
        return {};
    }
  };

  const updateBlockContent = (sectionId: string, blockId: string, content: any) => {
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

  const moveBlock = (sectionId: string, blockId: string, direction: 'up' | 'down') => {
    setLessonContent(prev => ({
      ...prev,
      sections: prev.sections.map(section => {
        if (section.id !== sectionId) return section;
        
        const blockIndex = section.blocks.findIndex(b => b.id === blockId);
        if (blockIndex === -1) return section;
        
        const newBlocks = [...section.blocks];
        const targetIndex = direction === 'up' ? blockIndex - 1 : blockIndex + 1;
        
        if (targetIndex >= 0 && targetIndex < newBlocks.length) {
          [newBlocks[blockIndex], newBlocks[targetIndex]] = [newBlocks[targetIndex], newBlocks[blockIndex]];
        }
        
        return { ...section, blocks: newBlocks };
      })
    }));
    setUnsavedChanges(true);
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
      setUnsavedChanges(true);
    } catch (error) {
      toast({
        title: "Import Failed",
        description: "Failed to import file. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsImporting(false);
    }
  };

  const handleUrlImport = async () => {
    if (!urlToImport.trim()) return;

    setIsImporting(true);
    try {
      const response = await apiRequest('POST', '/api/import/url-to-lesson', {
        url: urlToImport,
        courseId
      });
      const result = await response.json();

      if (result.sections) {
        const importedSections = result.sections.map((section: any) => ({
          id: generateId(),
          title: section.title || 'Imported from Web',
          blocks: section.blocks.map((block: any) => ({
            id: generateId(),
            type: block.type || 'imported-snippet',
            content: block.content,
            metadata: { imported: true, source: urlToImport }
          }))
        }));

        setLessonContent(prev => ({
          ...prev,
          sections: [...prev.sections, ...importedSections]
        }));
      }

      toast({
        title: "Import Successful",
        description: `Imported content from ${urlToImport}`,
      });

      setShowImportDialog(false);
      setUrlToImport('');
      setUnsavedChanges(true);
    } catch (error) {
      toast({
        title: "Import Failed",
        description: "Failed to import URL content. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsImporting(false);
    }
  };

  // Enhanced AI Tools functionality
  const executeAIOperation = async (customPrompt?: string, customOperation?: string) => {
    const operation = customOperation || aiOperation;
    const prompt = customPrompt || aiPrompt;
    
    if (!prompt.trim() && ['generate', 'outline', 'full-lesson'].includes(operation)) return;

    setIsGenerating(true);
    try {
      const requestData = {
        operation,
        prompt,
        sectionId: targetSectionId,
        content: operation !== 'generate' ? lessonContent : undefined,
        selectedBlockId: selectedBlockForAI,
        generationMode: aiGenerationMode,
        settings: aiSettings,
        options: {
          tone: aiSettings.tone,
          complexity: aiSettings.difficulty,
          language: aiSettings.language,
          length: aiSettings.length,
          includeDiagrams: aiSettings.includeDiagrams,
          includeDefinitions: aiSettings.includeDefinitions,
          kidFriendly: aiSettings.kidFriendly
        }
      };

      const response = await apiRequest('POST', '/api/ai/lesson-tools', requestData);
      const result = await response.json();

      if (result.sections) {
        // Add new AI-generated sections
        const aiSections = result.sections.map((section: any) => ({
          id: generateId(),
          title: section.title,
          blocks: section.blocks.map((block: any) => ({
            id: generateId(),
            type: block.type,
            content: block.content,
            metadata: { aiGenerated: true }
          }))
        }));

        setLessonContent(prev => ({
          ...prev,
          sections: [...prev.sections, ...aiSections]
        }));
      } else if (result.blocks && targetSectionId) {
        // Add blocks to existing section
        const newBlocks = result.blocks.map((block: any) => ({
          id: generateId(),
          type: block.type,
          content: block.content,
          metadata: { aiGenerated: true }
        }));

        setLessonContent(prev => ({
          ...prev,
          sections: prev.sections.map(section =>
            section.id === targetSectionId
              ? { ...section, blocks: [...section.blocks, ...newBlocks] }
              : section
          )
        }));
      }

      toast({
        title: "AI Operation Complete",
        description: `${aiOperation} completed successfully`,
      });

      setShowAIDialog(false);
      setAiPrompt('');
      setUnsavedChanges(true);
    } catch (error) {
      toast({
        title: "AI Operation Failed",
        description: "Failed to complete AI operation. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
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
      
      setUnsavedChanges(false);
      onSave();
    } catch (error) {
      toast({
        title: "Error",
        description: `Failed to ${lesson ? 'update' : 'create'} lesson.`,
        variant: "destructive",
      });
    }
  };

  // Render block editor
  const renderBlockEditor = (sectionId: string, block: LessonBlock) => {
    switch (block.type) {
      case 'text':
        return (
          <div className="space-y-2">
            <Label>Text Content</Label>
            <Textarea
              value={block.content}
              onChange={(e) => updateBlockContent(sectionId, block.id, e.target.value)}
              placeholder="Enter your text content (HTML supported)"
              className="min-h-[120px] font-mono text-sm"
            />
          </div>
        );

      case 'image':
        return (
          <div className="space-y-3">
            <div>
              <Label>Image URL</Label>
              <Input
                value={block.content.url || ''}
                onChange={(e) => updateBlockContent(sectionId, block.id, { 
                  ...block.content, 
                  url: e.target.value 
                })}
                placeholder="https://example.com/image.jpg"
              />
            </div>
            <div>
              <Label>Alt Text</Label>
              <Input
                value={block.content.alt || ''}
                onChange={(e) => updateBlockContent(sectionId, block.id, { 
                  ...block.content, 
                  alt: e.target.value 
                })}
                placeholder="Descriptive text for the image"
              />
            </div>
            <div>
              <Label>Caption</Label>
              <Input
                value={block.content.caption || ''}
                onChange={(e) => updateBlockContent(sectionId, block.id, { 
                  ...block.content, 
                  caption: e.target.value 
                })}
                placeholder="Image caption"
              />
            </div>
          </div>
        );

      case 'video':
        return (
          <div className="space-y-3">
            <div>
              <Label>Video URL</Label>
              <Input
                value={block.content.url || ''}
                onChange={(e) => updateBlockContent(sectionId, block.id, { 
                  ...block.content, 
                  url: e.target.value 
                })}
                placeholder="YouTube/Vimeo URL or direct video link"
              />
            </div>
            <div>
              <Label>Video Title</Label>
              <Input
                value={block.content.title || ''}
                onChange={(e) => updateBlockContent(sectionId, block.id, { 
                  ...block.content, 
                  title: e.target.value 
                })}
                placeholder="Video title"
              />
            </div>
          </div>
        );

      case 'quiz':
        return (
          <div className="space-y-4">
            <div>
              <Label>Question</Label>
              <Textarea
                value={block.content.question || ''}
                onChange={(e) => updateBlockContent(sectionId, block.id, { 
                  ...block.content, 
                  question: e.target.value 
                })}
                placeholder="Enter your question"
                rows={2}
              />
            </div>
            <div>
              <Label>Quiz Type</Label>
              <Select 
                value={block.content.type || 'multiple-choice'}
                onValueChange={(value) => updateBlockContent(sectionId, block.id, { 
                  ...block.content, 
                  type: value 
                })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="multiple-choice">Multiple Choice</SelectItem>
                  <SelectItem value="true-false">True/False</SelectItem>
                  <SelectItem value="fill-in">Fill in the Blank</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {block.content.type === 'multiple-choice' && (
              <div className="space-y-2">
                <Label>Options</Label>
                {(block.content.options || []).map((option: string, index: number) => (
                  <div key={index} className="flex items-center space-x-2">
                    <input
                      type="radio"
                      checked={block.content.correctAnswer === index}
                      onChange={() => updateBlockContent(sectionId, block.id, { 
                        ...block.content, 
                        correctAnswer: index 
                      })}
                      className="h-4 w-4"
                    />
                    <Input
                      value={option}
                      onChange={(e) => {
                        const newOptions = [...(block.content.options || [])];
                        newOptions[index] = e.target.value;
                        updateBlockContent(sectionId, block.id, { 
                          ...block.content, 
                          options: newOptions 
                        });
                      }}
                      placeholder={`Option ${index + 1}`}
                      className="flex-1"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        );

      case 'flashcard':
        return (
          <div className="space-y-3">
            <div>
              <Label>Front of Card</Label>
              <Textarea
                value={block.content.front || ''}
                onChange={(e) => updateBlockContent(sectionId, block.id, { 
                  ...block.content, 
                  front: e.target.value 
                })}
                placeholder="Front side content"
                rows={3}
              />
            </div>
            <div>
              <Label>Back of Card</Label>
              <Textarea
                value={block.content.back || ''}
                onChange={(e) => updateBlockContent(sectionId, block.id, { 
                  ...block.content, 
                  back: e.target.value 
                })}
                placeholder="Back side content"
                rows={3}
              />
            </div>
          </div>
        );

      case 'code':
        return (
          <div className="space-y-3">
            <div>
              <Label>Programming Language</Label>
              <Select 
                value={block.content.language || 'javascript'}
                onValueChange={(value) => updateBlockContent(sectionId, block.id, { 
                  ...block.content, 
                  language: value 
                })}
              >
                <SelectTrigger>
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
            <div>
              <Label>Code</Label>
              <Textarea
                value={block.content.code || ''}
                onChange={(e) => updateBlockContent(sectionId, block.id, { 
                  ...block.content, 
                  code: e.target.value 
                })}
                placeholder="Enter your code here"
                className="font-mono text-sm min-h-[200px]"
              />
            </div>
          </div>
        );

      default:
        return (
          <div className="text-gray-500 text-center py-4">
            Unsupported block type: {block.type}
          </div>
        );
    }
  };

  // Render block preview
  const renderBlockPreview = (block: LessonBlock) => {
    switch (block.type) {
      case 'text':
        return (
          <div 
            className="prose prose-sm max-w-none"
            dangerouslySetInnerHTML={{ __html: block.content }}
          />
        );

      case 'image':
        return (
          <div className="space-y-2">
            {block.content.url ? (
              <img 
                src={block.content.url} 
                alt={block.content.alt || ''} 
                className="max-w-full h-auto rounded-lg"
              />
            ) : (
              <div className="bg-gray-100 p-8 text-center text-gray-400 rounded-lg">
                No image URL provided
              </div>
            )}
            {block.content.caption && (
              <p className="text-sm text-gray-600 text-center italic">
                {block.content.caption}
              </p>
            )}
          </div>
        );

      case 'video':
        return (
          <div className="space-y-2">
            {block.content.url ? (
              <div className="aspect-video">
                <iframe 
                  src={block.content.url} 
                  className="w-full h-full rounded-lg"
                  allowFullScreen
                />
              </div>
            ) : (
              <div className="bg-gray-100 aspect-video flex items-center justify-center text-gray-400 rounded-lg">
                No video URL provided
              </div>
            )}
            {block.content.title && (
              <h4 className="font-medium">{block.content.title}</h4>
            )}
          </div>
        );

      case 'quiz':
        return (
          <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
            <h4 className="font-medium text-blue-900 mb-3">Quiz Question</h4>
            <p className="mb-4">{block.content.question}</p>
            {block.content.type === 'multiple-choice' && (
              <div className="space-y-2">
                {(block.content.options || []).map((option: string, index: number) => (
                  <div 
                    key={index} 
                    className={`p-2 rounded ${
                      index === block.content.correctAnswer 
                        ? 'bg-green-100 border border-green-300' 
                        : 'bg-white border border-gray-200'
                    }`}
                  >
                    <label className="flex items-center space-x-2">
                      <input 
                        type="radio" 
                        checked={index === block.content.correctAnswer}
                        readOnly
                        className="h-4 w-4"
                      />
                      <span>{option}</span>
                      {index === block.content.correctAnswer && (
                        <Badge variant="secondary" className="ml-auto">Correct</Badge>
                      )}
                    </label>
                  </div>
                ))}
              </div>
            )}
          </div>
        );

      case 'flashcard':
        return (
          <div className="bg-gradient-to-r from-purple-50 to-pink-50 p-4 rounded-lg border">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white p-3 rounded border">
                <h5 className="text-xs font-medium text-gray-500 mb-2">FRONT</h5>
                <div className="text-sm">{block.content.front}</div>
              </div>
              <div className="bg-white p-3 rounded border">
                <h5 className="text-xs font-medium text-gray-500 mb-2">BACK</h5>
                <div className="text-sm">{block.content.back}</div>
              </div>
            </div>
          </div>
        );

      case 'code':
        return (
          <div className="bg-gray-900 text-gray-100 p-4 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <Badge variant="outline" className="text-xs">
                {block.content.language || 'code'}
              </Badge>
              {block.content.title && (
                <span className="text-sm text-gray-300">{block.content.title}</span>
              )}
            </div>
            <pre className="text-sm overflow-x-auto">
              <code>{block.content.code}</code>
            </pre>
          </div>
        );

      default:
        return (
          <div className="text-gray-500 text-center py-4">
            Preview not available for {block.type}
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Input
              value={lessonContent.title}
              onChange={(e) => {
                setLessonContent(prev => ({ ...prev, title: e.target.value }));
                setUnsavedChanges(true);
              }}
              placeholder="Lesson Title"
              className="text-xl font-semibold border-none shadow-none p-0 h-auto"
            />
            {unsavedChanges && (
              <Badge variant="outline" className="text-yellow-600 border-yellow-600">
                Unsaved changes
              </Badge>
            )}
            {isAutoSaving && (
              <div className="flex items-center space-x-2 text-sm text-gray-500">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Auto-saving...</span>
              </div>
            )}
          </div>
          
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentView(currentView === 'edit' ? 'preview' : 'edit')}
            >
              {currentView === 'edit' ? (
                <>
                  <Eye className="h-4 w-4 mr-2" />
                  Preview
                </>
              ) : (
                <>
                  <PenTool className="h-4 w-4 mr-2" />
                  Edit
                </>
              )}
            </Button>
            
            <Button onClick={handleSave} className="bg-blue-600 hover:bg-blue-700">
              <Save className="h-4 w-4 mr-2" />
              Save Lesson
            </Button>
            
            <Button variant="outline" onClick={onCancel}>
              Cancel
            </Button>
          </div>
        </div>
      </div>

      {/* Main Editor Layout */}
      <div className="flex h-[calc(100vh-80px)]">
        {/* Left Panel - Structure */}
        <div className="w-80 bg-white border-r flex flex-col">
          {/* Lesson Structure */}
          <div className="flex-1 overflow-y-auto">
            <div className="p-4 border-b">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-medium">Lesson Structure</h3>
                <Button size="sm" onClick={addSection}>
                  <Plus className="h-4 w-4 mr-1" />
                  Section
                </Button>
              </div>

              <div className="space-y-2">
                {lessonContent.sections.map((section, sectionIndex) => (
                  <Collapsible 
                    key={section.id}
                    open={!section.collapsed}
                    onOpenChange={() => toggleSectionCollapse(section.id)}
                  >
                    <div className="border rounded-lg">
                      <CollapsibleTrigger asChild>
                        <div className="flex items-center justify-between p-3 hover:bg-gray-50 cursor-pointer">
                          <div className="flex items-center space-x-2">
                            {section.collapsed ? (
                              <ChevronRight className="h-4 w-4" />
                            ) : (
                              <ChevronDown className="h-4 w-4" />
                            )}
                            <Input
                              value={section.title}
                              onChange={(e) => {
                                e.stopPropagation();
                                updateSectionTitle(section.id, e.target.value);
                              }}
                              className="border-none shadow-none p-0 h-auto font-medium"
                              onClick={(e) => e.stopPropagation()}
                            />
                          </div>
                          <div className="flex items-center space-x-1">
                            <Badge variant="outline" className="text-xs">
                              {section.blocks.length}
                            </Badge>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6"
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteSection(section.id);
                              }}
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      </CollapsibleTrigger>
                      
                      <CollapsibleContent className="px-3 pb-3">
                        <div className="space-y-2">
                          {section.blocks.map((block, blockIndex) => (
                            <div 
                              key={block.id}
                              className={`flex items-center justify-between p-2 rounded border cursor-pointer ${
                                selectedBlock === block.id ? 'bg-blue-50 border-blue-200' : 'hover:bg-gray-50'
                              }`}
                              onClick={() => setSelectedBlock(block.id)}
                            >
                              <div className="flex items-center space-x-2">
                                <GripVertical className="h-3 w-3 text-gray-400" />
                                {block.type === 'text' && <FileText className="h-4 w-4" />}
                                {block.type === 'image' && <Image className="h-4 w-4" />}
                                {block.type === 'video' && <Video className="h-4 w-4" />}
                                {block.type === 'audio' && <Music className="h-4 w-4" />}
                                {block.type === 'quiz' && <HelpCircle className="h-4 w-4" />}
                                {block.type === 'flashcard' && <Brain className="h-4 w-4" />}
                                {block.type === 'code' && <Code className="h-4 w-4" />}
                                <span className="text-sm capitalize">{block.type}</span>
                                {block.metadata?.aiGenerated && (
                                  <Sparkles className="h-3 w-3 text-purple-500" />
                                )}
                                {block.metadata?.imported && (
                                  <Upload className="h-3 w-3 text-green-500" />
                                )}
                              </div>
                              <div className="flex items-center space-x-1">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-6 w-6"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedBlockForAI(block.id);
                                    setShowAISidebar(true);
                                  }}
                                  title="AI Magic Wand"
                                >
                                  <Wand2 className="h-3 w-3 text-purple-500" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-6 w-6"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    moveBlock(section.id, block.id, 'up');
                                  }}
                                  disabled={blockIndex === 0}
                                >
                                  <MoveUp className="h-3 w-3" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-6 w-6"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    moveBlock(section.id, block.id, 'down');
                                  }}
                                  disabled={blockIndex === section.blocks.length - 1}
                                >
                                  <MoveDown className="h-3 w-3" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-6 w-6 text-red-500"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    deleteBlock(section.id, block.id);
                                  }}
                                >
                                  <Trash2 className="h-3 w-3" />
                                </Button>
                              </div>
                            </div>
                          ))}
                          
                          {/* Add Block Buttons */}
                          <div className="grid grid-cols-3 gap-1 pt-2">
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-8 text-xs"
                              onClick={() => addBlock(section.id, 'text')}
                            >
                              <FileText className="h-3 w-3 mr-1" />
                              Text
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-8 text-xs"
                              onClick={() => addBlock(section.id, 'image')}
                            >
                              <Image className="h-3 w-3 mr-1" />
                              Image
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-8 text-xs"
                              onClick={() => addBlock(section.id, 'video')}
                            >
                              <Video className="h-3 w-3 mr-1" />
                              Video
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-8 text-xs"
                              onClick={() => addBlock(section.id, 'quiz')}
                            >
                              <HelpCircle className="h-3 w-3 mr-1" />
                              Quiz
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-8 text-xs"
                              onClick={() => addBlock(section.id, 'flashcard')}
                            >
                              <Brain className="h-3 w-3 mr-1" />
                              Card
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-8 text-xs"
                              onClick={() => addBlock(section.id, 'code')}
                            >
                              <Code className="h-3 w-3 mr-1" />
                              Code
                            </Button>
                          </div>
                        </div>
                      </CollapsibleContent>
                    </div>
                  </Collapsible>
                ))}
              </div>
            </div>

            {/* Import & AI Tools */}
            <div className="p-4 space-y-3">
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
                              <FileImage className="h-4 w-4 mr-2" />
                              Choose PDF File
                            </>
                          )}
                        </Button>
                      </div>
                    </TabsContent>
                    
                    <TabsContent value="url" className="space-y-4">
                      <div>
                        <Label>Website URL</Label>
                        <Input
                          value={urlToImport}
                          onChange={(e) => setUrlToImport(e.target.value)}
                          placeholder="https://example.com/article"
                          className="mt-1"
                        />
                        <Button
                          onClick={handleUrlImport}
                          className="w-full mt-2"
                          disabled={isImporting || !urlToImport.trim()}
                        >
                          {isImporting ? (
                            <>
                              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                              Importing...
                            </>
                          ) : (
                            <>
                              <Link className="h-4 w-4 mr-2" />
                              Import from URL
                            </>
                          )}
                        </Button>
                      </div>
                    </TabsContent>
                  </Tabs>
                </DialogContent>
              </Dialog>

              <Dialog open={showAIDialog} onOpenChange={setShowAIDialog}>
                <DialogTrigger asChild>
                  <Button variant="outline" className="w-full">
                    <Wand2 className="h-4 w-4 mr-2" />
                    AI Tools
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-lg">
                  <DialogHeader>
                    <DialogTitle>AI Lesson Tools</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label>AI Operation</Label>
                      <Select value={aiOperation} onValueChange={(value: any) => setAIOperation(value)}>
                        <SelectTrigger className="mt-1">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="generate">Generate Content</SelectItem>
                          <SelectItem value="summarize">Summarize</SelectItem>
                          <SelectItem value="quizify">Create Quiz</SelectItem>
                          <SelectItem value="flashify">Create Flashcards</SelectItem>
                          <SelectItem value="translate">Translate</SelectItem>
                          <SelectItem value="tone">Adjust Tone</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {aiOperation === 'generate' && (
                      <div>
                        <Label>Content Prompt</Label>
                        <Textarea
                          value={aiPrompt}
                          onChange={(e) => setAiPrompt(e.target.value)}
                          placeholder="Describe what you want to generate..."
                          className="mt-1 min-h-[100px]"
                        />
                      </div>
                    )}

                    <div>
                      <Label>Target Section (optional)</Label>
                      <Select value={targetSectionId || 'new-section'} onValueChange={(value) => setTargetSectionId(value === 'new-section' ? null : value)}>
                        <SelectTrigger className="mt-1">
                          <SelectValue placeholder="Add to new section" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="new-section">Create New Section</SelectItem>
                          {lessonContent.sections.map(section => (
                            <SelectItem key={section.id} value={section.id}>
                              {section.title}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <Button
                      onClick={() => executeAIOperation()}
                      className="w-full"
                      disabled={isGenerating || (aiOperation === 'generate' && !aiPrompt.trim())}
                    >
                      {isGenerating ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Processing...
                        </>
                      ) : (
                        <>
                          <Wand2 className="h-4 w-4 mr-2" />
                          Execute AI Operation
                        </>
                      )}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            {/* Lesson Settings */}
            <div className="p-4 border-t">
              <h4 className="font-medium mb-3">Lesson Settings</h4>
              <div className="space-y-3">
                <div>
                  <Label className="text-xs">Difficulty</Label>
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
                    <SelectTrigger className="h-8">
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
                  <Label className="text-xs">Duration (minutes)</Label>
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
                    className="h-8"
                  />
                </div>

                <div className="flex space-x-2">
                  <div className="flex-1">
                    <Label className="text-xs">Visibility</Label>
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
                      <SelectTrigger className="h-8">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="private">
                          <div className="flex items-center">
                            <Lock className="h-3 w-3 mr-2" />
                            Private
                          </div>
                        </SelectItem>
                        <SelectItem value="public">
                          <div className="flex items-center">
                            <Globe className="h-3 w-3 mr-2" />
                            Public
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex-1">
                    <Label className="text-xs">Pricing</Label>
                    <Select 
                      value={lessonContent.metadata.pricing}
                      onValueChange={(value: any) => {
                        setLessonContent(prev => ({
                          ...prev,
                          metadata: { ...prev.metadata, pricing: value }
                        }));
                        setUnsavedChanges(true);
                      }}
                    >
                      <SelectTrigger className="h-8">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="free">Free</SelectItem>
                        <SelectItem value="paid">Paid</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Panel - Content Editor */}
        <div className="flex-1 overflow-hidden flex">
          <div className="flex-1 overflow-hidden">
            {currentView === 'edit' ? (
            <div className="h-full overflow-y-auto p-6">
              {selectedBlock ? (
                // Edit selected block
                (() => {
                  let targetSection: LessonSection | undefined;
                  let targetBlock: LessonBlock | undefined;
                  
                  for (const section of lessonContent.sections) {
                    const block = section.blocks.find(b => b.id === selectedBlock);
                    if (block) {
                      targetSection = section;
                      targetBlock = block;
                      break;
                    }
                  }

                  return targetSection && targetBlock ? (
                    <div className="max-w-3xl">
                      <div className="mb-4">
                        <div className="flex items-center space-x-2 text-sm text-gray-600 mb-2">
                          <span>{targetSection.title}</span>
                          <span>•</span>
                          <span className="capitalize">{targetBlock.type} Block</span>
                          {targetBlock.metadata?.aiGenerated && (
                            <Badge variant="outline" className="text-purple-600 border-purple-600">
                              <Sparkles className="h-3 w-3 mr-1" />
                              AI Generated
                            </Badge>
                          )}
                          {targetBlock.metadata?.imported && (
                            <Badge variant="outline" className="text-green-600 border-green-600">
                              <Upload className="h-3 w-3 mr-1" />
                              Imported
                            </Badge>
                          )}
                        </div>
                        <h2 className="text-xl font-semibold">Edit {targetBlock.type} Block</h2>
                      </div>

                      <Card>
                        <CardContent className="p-6">
                          {renderBlockEditor(targetSection.id, targetBlock)}
                        </CardContent>
                      </Card>

                      <div className="mt-6">
                        <h3 className="font-medium mb-3">Preview</h3>
                        <div className="border rounded-lg p-4 bg-white">
                          {renderBlockPreview(targetBlock)}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center text-gray-500 mt-20">
                      <BookOpen className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                      <h3 className="text-lg font-medium mb-2">No Block Selected</h3>
                      <p>Select a block from the left panel to edit its content</p>
                    </div>
                  );
                })()
              ) : (
                // Show lesson overview
                <div className="max-w-3xl">
                  <div className="mb-6">
                    <h2 className="text-xl font-semibold mb-2">Lesson Overview</h2>
                    <p className="text-gray-600">
                      Manage your lesson structure and content from the left panel. Select a block to edit it here.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                    <Card>
                      <CardHeader className="pb-3">
                        <CardTitle className="text-sm flex items-center">
                          <Clock className="h-4 w-4 mr-2" />
                          Lesson Stats
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="pt-0">
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span>Sections:</span>
                            <span>{lessonContent.sections.length}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Total Blocks:</span>
                            <span>{lessonContent.sections.reduce((sum, s) => sum + s.blocks.length, 0)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Duration:</span>
                            <span>{lessonContent.metadata.duration} min</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Difficulty:</span>
                            <Badge variant="outline" className="capitalize">
                              {lessonContent.metadata.difficulty}
                            </Badge>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader className="pb-3">
                        <CardTitle className="text-sm flex items-center">
                          <Target className="h-4 w-4 mr-2" />
                          Quick Actions
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="pt-0 space-y-2">
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="w-full justify-start"
                          onClick={() => setShowImportDialog(true)}
                        >
                          <Upload className="h-4 w-4 mr-2" />
                          Import Content
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="w-full justify-start"
                          onClick={() => setShowAIDialog(true)}
                        >
                          <Wand2 className="h-4 w-4 mr-2" />
                          AI Generate
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="w-full justify-start"
                          onClick={addSection}
                        >
                          <Plus className="h-4 w-4 mr-2" />
                          Add Section
                        </Button>
                      </CardContent>
                    </Card>
                  </div>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm">Lesson Description</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <Textarea
                        value={lessonContent.metadata.description || ''}
                        onChange={(e) => {
                          setLessonContent(prev => ({
                            ...prev,
                            metadata: { ...prev.metadata, description: e.target.value }
                          }));
                          setUnsavedChanges(true);
                        }}
                        placeholder="Enter a description for this lesson..."
                        rows={4}
                      />
                    </CardContent>
                  </Card>
                </div>
              )}
            </div>
          ) : (
            // Preview mode
            <div className="h-full overflow-y-auto bg-white">
              <div className="max-w-4xl mx-auto p-8">
                <div className="mb-8">
                  <h1 className="text-3xl font-bold mb-4">{lessonContent.title}</h1>
                  {lessonContent.metadata.description && (
                    <p className="text-lg text-gray-600 mb-4">{lessonContent.metadata.description}</p>
                  )}
                  <div className="flex items-center space-x-4 text-sm text-gray-500">
                    <div className="flex items-center">
                      <Clock className="h-4 w-4 mr-1" />
                      {lessonContent.metadata.duration} minutes
                    </div>
                    <Badge variant="outline" className="capitalize">
                      {lessonContent.metadata.difficulty}
                    </Badge>
                    <div className="flex items-center">
                      {lessonContent.metadata.visibility === 'private' ? (
                        <Lock className="h-4 w-4 mr-1" />
                      ) : (
                        <Globe className="h-4 w-4 mr-1" />
                      )}
                      {lessonContent.metadata.visibility}
                    </div>
                  </div>
                </div>

                <div className="space-y-8">
                  {lessonContent.sections.map((section, sectionIndex) => (
                    <div key={section.id} className="space-y-6">
                      <div className="border-l-4 border-blue-500 pl-4">
                        <h2 className="text-2xl font-semibold">{section.title}</h2>
                      </div>
                      
                      <div className="space-y-6">
                        {section.blocks.map((block, blockIndex) => (
                          <div key={block.id} className="space-y-2">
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
              </div>
            </div>
          )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StandardLessonEditor;