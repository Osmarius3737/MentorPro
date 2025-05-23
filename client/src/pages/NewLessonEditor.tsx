import { useState, useEffect } from 'react';
import { useRoute, useLocation, Link } from 'wouter';
import '../styles/editor.css';
import { useToast } from '@/hooks/use-toast';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import { useAuth } from '@/components/AuthProvider';
import { useQuery, useMutation } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { queryClient } from '@/lib/queryClient';
import {
  AlertCircle,
  ArrowLeft,
  Save,
  Loader2,
  Play,
  Type,
  Image as ImageIcon,
  Video,
  HelpCircle,
  Layers,
  Plus,
  Settings,
  Eye,
  Sparkles,
  PlusCircle,
  GripVertical,
  X,
  Upload,
  FileText,
  Link as LinkIcon,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered,
  SlidersHorizontal
} from 'lucide-react';

// Define content block types
type BlockType = 'text' | 'image' | 'video' | 'quiz' | 'flashcards' | 'ai';

interface ContentBlock {
  id: string;
  type: BlockType;
  content: any;
  order: number;
}

// Create a unique ID for new blocks
const generateId = () => `block_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

const NewLessonEditor = () => {
  // Get route parameters - editing an existing lesson in a course
  const [matchEditRoute, editParams] = useRoute('/courses/:courseId/edit-lesson/:lessonId?');
  
  const courseId = matchEditRoute ? parseInt(editParams.courseId) : null;
  const lessonId = matchEditRoute && editParams.lessonId ? parseInt(editParams.lessonId) : null;
  
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const { user, isAuthenticated } = useAuth();
  
  // State for basic lesson information
  const [lessonTitle, setLessonTitle] = useState('');
  const [lessonDescription, setLessonDescription] = useState('');
  
  // State for content blocks
  const [blocks, setBlocks] = useState<ContentBlock[]>([]);
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const selectedBlock = blocks.find(block => block.id === selectedBlockId);
  
  // UI state
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [previewMode, setPreviewMode] = useState(false);
  const [isPublished, setIsPublished] = useState(false);
  const [activeTab, setActiveTab] = useState('editor'); // Added for tabbed interface

  // Fetch course data
  const { data: course, isLoading: isCourseLoading, error: courseError } = useQuery({
    queryKey: ['course', courseId],
    queryFn: async () => {
      if (!courseId) return null;
      const response = await fetch(`/api/courses/${courseId}`);
      if (!response.ok) throw new Error('Failed to fetch course');
      return response.json();
    },
    enabled: !!courseId,
  });

  // Fetch lesson data if we're editing an existing lesson
  const { data: lesson, isLoading: isLessonLoading } = useQuery({
    queryKey: ['lesson', lessonId],
    queryFn: async () => {
      if (!lessonId) return null;
      const response = await fetch(`/api/lessons/${lessonId}`);
      if (!response.ok) throw new Error('Failed to fetch lesson');
      return response.json();
    },
    enabled: !!lessonId,
  });

  // Populate form with existing lesson data if editing
  useEffect(() => {
    if (lesson) {
      setLessonTitle(lesson.title);
      setLessonDescription(lesson.description || '');
      
      // Check if content exists and has blocks
      if (lesson.content && lesson.content.blocks && Array.isArray(lesson.content.blocks)) {
        setBlocks(lesson.content.blocks);
      } else if (lesson.content && typeof lesson.content === 'object') {
        // Try to create blocks from legacy content format
        try {
          const tempBlocks: ContentBlock[] = [];
          // If it's just plain content, convert it to a text block
          tempBlocks.push({
            id: generateId(),
            type: 'text',
            content: { text: JSON.stringify(lesson.content) },
            order: 0
          });
          setBlocks(tempBlocks);
        } catch (e) {
          console.error("Error parsing lesson content:", e);
          // Fall back to an empty text block
          setBlocks([{
            id: generateId(),
            type: 'text',
            content: { text: 'Add your content here...' },
            order: 0
          }]);
        }
      } else {
        // No content, start with an empty text block
        setBlocks([{
          id: generateId(),
          type: 'text',
          content: { text: 'Add your content here...' },
          order: 0
        }]);
      }
      
      setIsPublished(lesson.published || false);
    } else if (!isLessonLoading) {
      // New lesson, start with an empty text block
      setBlocks([{
        id: generateId(),
        type: 'text',
        content: { text: 'Add your content here...' },
        order: 0
      }]);
    }
    
    if (!isLessonLoading && !isCourseLoading) {
      setIsLoading(false);
    }
  }, [lesson, isLessonLoading, isCourseLoading]);

  // Check authentication
  useEffect(() => {
    if (!isAuthenticated) {
      toast({
        title: "Authentication Required",
        description: "Please log in to create or edit lessons.",
        variant: "destructive",
      });
      navigate('/auth');
    }
  }, [isAuthenticated, toast, navigate]);

  // Check if user is the course author when editing
  useEffect(() => {
    if (course && user && course.authorId !== user.id.toString()) {
      toast({
        title: "Access Denied",
        description: "You can only edit lessons for your own courses.",
        variant: "destructive",
      });
      navigate('/courses');
    }
  }, [course, user, navigate, toast]);

  // Add new content block
  const addBlock = (type: BlockType) => {
    const newBlock: ContentBlock = {
      id: generateId(),
      type,
      content: getDefaultContentForType(type),
      order: blocks.length
    };
    
    setBlocks([...blocks, newBlock]);
    setSelectedBlockId(newBlock.id);
  };

  // Get default content based on block type
  const getDefaultContentForType = (type: BlockType) => {
    switch (type) {
      case 'text':
        return { text: 'Enter text here...' };
      case 'image':
        return { src: '', alt: '', caption: '' };
      case 'video':
        return { src: '', type: 'youtube', caption: '' };
      case 'quiz':
        return { 
          question: 'Enter your question here...',
          options: [
            { id: `opt_${Date.now()}_1`, text: 'Option 1', isCorrect: false },
            { id: `opt_${Date.now()}_2`, text: 'Option 2', isCorrect: false }
          ],
          explanation: ''
        };
      case 'flashcards':
        return {
          cards: [
            { id: `card_${Date.now()}_1`, front: 'Front side', back: 'Back side' }
          ]
        };
      case 'ai':
        return { prompt: '', generated: '', type: 'text' };
      default:
        return { text: '' };
    }
  };

  // Remove a block
  const removeBlock = (blockId: string) => {
    setBlocks(blocks.filter(block => block.id !== blockId));
    if (selectedBlockId === blockId) {
      setSelectedBlockId(null);
    }
  };

  // Update block content
  const updateBlockContent = (blockId: string, content: any) => {
    setBlocks(blocks.map(block => 
      block.id === blockId ? { ...block, content } : block
    ));
  };

  // Handle drag-and-drop reordering
  const handleDragEnd = (result: any) => {
    if (!result.destination) return;
    
    const items = Array.from(blocks);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);
    
    // Update order property
    const updatedBlocks = items.map((block, index) => ({
      ...block,
      order: index
    }));
    
    setBlocks(updatedBlocks);
  };

  // Save the lesson
  const handleSaveLesson = async () => {
    if (!courseId) return;
    
    try {
      setIsSaving(true);
      
      // Prepare lesson data
      const lessonData = {
        title: lessonTitle,
        description: lessonDescription,
        content: { blocks },
        courseId: courseId,
        published: isPublished,
        order: lesson?.order || 0
      };
      
      // Save the lesson
      if (lessonId) {
        // Update existing lesson
        await apiRequest('PUT', `/api/lessons/${lessonId}`, lessonData);
      } else {
        // Create new lesson
        await apiRequest('POST', '/api/lessons', lessonData);
      }
      
      // Show success message
      toast({
        title: lessonId ? "Lesson Updated" : "Lesson Created",
        description: `Your lesson has been ${lessonId ? 'updated' : 'created'} successfully.`,
      });
      
      // Invalidate relevant queries to refresh data
      queryClient.invalidateQueries({ queryKey: ['lessons', courseId] });
      if (lessonId) {
        queryClient.invalidateQueries({ queryKey: ['lesson', lessonId] });
      }
      
      // Navigate back to course editor
      navigate(`/courses/${courseId}/edit`);
      
    } catch (error) {
      console.error("Error saving lesson:", error);
      toast({
        title: "Save Failed",
        description: "There was an error saving the lesson. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  // Simulate AI content generation
  const generateAIContent = (prompt: string, blockId: string, type: string = 'text') => {
    // Simulate loading state
    setBlocks(blocks.map(block => 
      block.id === blockId ? { 
        ...block, 
        content: { ...block.content, generating: true } 
      } : block
    ));

    // Simulate AI response after a delay
    setTimeout(() => {
      let generatedContent = '';
      
      if (type === 'text') {
        generatedContent = `Here is some AI-generated content based on your prompt: "${prompt}"\n\nLorem ipsum dolor sit amet, consectetur adipiscing elit. Nullam in dui mauris. Vivamus hendrerit arcu sed erat molestie vehicula. Sed auctor neque eu tellus rhoncus ut eleifend nibh porttitor. Ut in nulla enim. Phasellus molestie magna non est bibendum non venenatis nisl tempor. Suspendisse dictum feugiat nisl ut dapibus. Mauris iaculis porttitor posuere. Praesent id metus massa, ut blandit odio.`;
      } else if (type === 'quiz') {
        generatedContent = JSON.stringify({
          question: "What is the capital of France?",
          options: [
            { id: `opt_${Date.now()}_1`, text: 'Paris', isCorrect: true },
            { id: `opt_${Date.now()}_2`, text: 'London', isCorrect: false },
            { id: `opt_${Date.now()}_3`, text: 'Berlin', isCorrect: false },
            { id: `opt_${Date.now()}_4`, text: 'Madrid', isCorrect: false }
          ],
          explanation: "Paris is the capital and most populous city of France."
        });
      } else if (type === 'flashcards') {
        generatedContent = JSON.stringify({
          cards: [
            { id: `card_${Date.now()}_1`, front: 'Paris', back: 'Capital of France' },
            { id: `card_${Date.now()}_2`, front: 'London', back: 'Capital of UK' },
            { id: `card_${Date.now()}_3`, front: 'Berlin', back: 'Capital of Germany' }
          ]
        });
      }
      
      // Update block with generated content
      setBlocks(blocks.map(block => 
        block.id === blockId ? { 
          ...block, 
          content: { 
            ...block.content, 
            generated: generatedContent,
            generating: false 
          } 
        } : block
      ));
      
      toast({
        title: "Content Generated",
        description: "AI has created content based on your prompt.",
      });
    }, 2000);
  };

  // Function to navigate to AI difficulty adjuster
  const handleNavigateToAIAdjuster = () => {
    if (courseId && lessonId) {
      navigate(`/courses/${courseId}/lessons/${lessonId}/ai-adjuster`);
    } else {
      toast({
        title: "Save Required",
        description: "Please save the lesson first before using the AI Difficulty Adjuster.",
        variant: "destructive",
      });
    }
  };

  // Render content blocks based on type
  const renderBlock = (block: ContentBlock) => {
    const isSelected = block.id === selectedBlockId;
    const blockClassName = `content-block ${isSelected ? 'selected' : ''} ${previewMode ? 'preview-mode' : ''}`;
    
    switch (block.type) {
      case 'text':
        return (
          <div className={blockClassName}>
            {!previewMode && (
              <div className="block-controls">
                <button 
                  className="block-select" 
                  onClick={() => setSelectedBlockId(block.id)}
                >
                  <Type size={16} />
                </button>
                <button 
                  className="block-delete"
                  onClick={() => removeBlock(block.id)}
                >
                  <X size={16} />
                </button>
              </div>
            )}
            <div className="block-content">
              {previewMode ? (
                <div className="text-content">{block.content.text}</div>
              ) : (
                <textarea
                  value={block.content.text}
                  onChange={(e) => updateBlockContent(block.id, { ...block.content, text: e.target.value })}
                  placeholder="Enter your text here..."
                  rows={4}
                  className="w-full p-2 border rounded"
                />
              )}
            </div>
          </div>
        );
        
      case 'image':
        return (
          <div className={blockClassName}>
            {!previewMode && (
              <div className="block-controls">
                <button 
                  className="block-select" 
                  onClick={() => setSelectedBlockId(block.id)}
                >
                  <ImageIcon size={16} />
                </button>
                <button 
                  className="block-delete"
                  onClick={() => removeBlock(block.id)}
                >
                  <X size={16} />
                </button>
              </div>
            )}
            <div className="block-content">
              {previewMode ? (
                <div className="image-content">
                  {block.content.src ? (
                    <>
                      <img 
                        src={block.content.src} 
                        alt={block.content.alt || 'Lesson image'} 
                        className="max-w-full h-auto mx-auto"
                      />
                      {block.content.caption && (
                        <p className="text-center text-sm text-gray-500 mt-1">{block.content.caption}</p>
                      )}
                    </>
                  ) : (
                    <div className="flex items-center justify-center h-40 bg-gray-100 text-gray-400">
                      No image provided
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-2 border rounded">
                  <div className="mb-2">
                    <Label htmlFor={`image-src-${block.id}`}>Image URL</Label>
                    <Input
                      id={`image-src-${block.id}`}
                      value={block.content.src || ''}
                      onChange={(e) => updateBlockContent(block.id, { ...block.content, src: e.target.value })}
                      placeholder="https://example.com/image.jpg"
                    />
                  </div>
                  <div className="mb-2">
                    <Label htmlFor={`image-alt-${block.id}`}>Alt Text</Label>
                    <Input
                      id={`image-alt-${block.id}`}
                      value={block.content.alt || ''}
                      onChange={(e) => updateBlockContent(block.id, { ...block.content, alt: e.target.value })}
                      placeholder="Image description"
                    />
                  </div>
                  <div>
                    <Label htmlFor={`image-caption-${block.id}`}>Caption</Label>
                    <Input
                      id={`image-caption-${block.id}`}
                      value={block.content.caption || ''}
                      onChange={(e) => updateBlockContent(block.id, { ...block.content, caption: e.target.value })}
                      placeholder="Image caption"
                    />
                  </div>
                  {block.content.src && (
                    <div className="mt-4 border p-2 rounded">
                      <img 
                        src={block.content.src} 
                        alt={block.content.alt || 'Preview'} 
                        className="max-w-full h-auto mx-auto"
                      />
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        );
        
      case 'video':
        return (
          <div className={blockClassName}>
            {!previewMode && (
              <div className="block-controls">
                <button 
                  className="block-select" 
                  onClick={() => setSelectedBlockId(block.id)}
                >
                  <Video size={16} />
                </button>
                <button 
                  className="block-delete"
                  onClick={() => removeBlock(block.id)}
                >
                  <X size={16} />
                </button>
              </div>
            )}
            <div className="block-content">
              {previewMode ? (
                <div className="video-content">
                  {block.content.src ? (
                    <>
                      <iframe
                        src={block.content.src}
                        width="100%"
                        height="315"
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      ></iframe>
                      {block.content.caption && (
                        <p className="text-center text-sm text-gray-500 mt-1">{block.content.caption}</p>
                      )}
                    </>
                  ) : (
                    <div className="flex items-center justify-center h-40 bg-gray-100 text-gray-400">
                      No video provided
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-2 border rounded">
                  <div className="mb-2">
                    <Label htmlFor={`video-src-${block.id}`}>Video URL (YouTube, Vimeo)</Label>
                    <Input
                      id={`video-src-${block.id}`}
                      value={block.content.src || ''}
                      onChange={(e) => updateBlockContent(block.id, { ...block.content, src: e.target.value })}
                      placeholder="https://www.youtube.com/embed/VIDEO_ID"
                    />
                  </div>
                  <div>
                    <Label htmlFor={`video-caption-${block.id}`}>Caption</Label>
                    <Input
                      id={`video-caption-${block.id}`}
                      value={block.content.caption || ''}
                      onChange={(e) => updateBlockContent(block.id, { ...block.content, caption: e.target.value })}
                      placeholder="Video caption"
                    />
                  </div>
                  {block.content.src && (
                    <div className="mt-4 border p-2 rounded">
                      <iframe
                        src={block.content.src}
                        width="100%"
                        height="200"
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      ></iframe>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        );
        
      case 'quiz':
        return (
          <div className={blockClassName}>
            {!previewMode && (
              <div className="block-controls">
                <button 
                  className="block-select" 
                  onClick={() => setSelectedBlockId(block.id)}
                >
                  <HelpCircle size={16} />
                </button>
                <button 
                  className="block-delete"
                  onClick={() => removeBlock(block.id)}
                >
                  <X size={16} />
                </button>
              </div>
            )}
            <div className="block-content">
              {previewMode ? (
                <div className="quiz-content p-4 border rounded bg-gray-50">
                  <h3 className="font-bold text-lg mb-3">{block.content.question}</h3>
                  <div className="space-y-2">
                    {block.content.options.map((option: any, index: number) => (
                      <div key={option.id || index} className="flex items-center space-x-2">
                        <input 
                          type="radio" 
                          id={`quiz-${block.id}-option-${index}`} 
                          name={`quiz-${block.id}`} 
                          disabled={previewMode} 
                        />
                        <label htmlFor={`quiz-${block.id}-option-${index}`}>{option.text}</label>
                      </div>
                    ))}
                  </div>
                  {block.content.explanation && (
                    <div className="mt-4 p-2 bg-blue-50 rounded">
                      <p className="text-sm font-semibold">Explanation:</p>
                      <p className="text-sm">{block.content.explanation}</p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-2 border rounded">
                  <div className="mb-3">
                    <Label htmlFor={`quiz-question-${block.id}`}>Question</Label>
                    <Input
                      id={`quiz-question-${block.id}`}
                      value={block.content.question || ''}
                      onChange={(e) => updateBlockContent(block.id, { 
                        ...block.content, 
                        question: e.target.value 
                      })}
                      placeholder="Enter your question"
                    />
                  </div>
                  
                  <div className="mb-3">
                    <Label>Answer Options</Label>
                    <div className="space-y-2 mt-1">
                      {block.content.options.map((option: any, index: number) => (
                        <div key={option.id || index} className="flex items-center space-x-2">
                          <input 
                            type="radio"
                            checked={option.isCorrect}
                            onChange={() => {
                              const newOptions = block.content.options.map((opt: any) => ({
                                ...opt,
                                isCorrect: opt.id === option.id
                              }));
                              updateBlockContent(block.id, { 
                                ...block.content, 
                                options: newOptions
                              });
                            }}
                          />
                          <Input
                            value={option.text}
                            onChange={(e) => {
                              const newOptions = [...block.content.options];
                              newOptions[index] = {
                                ...newOptions[index],
                                text: e.target.value
                              };
                              updateBlockContent(block.id, { 
                                ...block.content, 
                                options: newOptions
                              });
                            }}
                            placeholder={`Option ${index + 1}`}
                            className="flex-1"
                          />
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              const newOptions = block.content.options.filter((_: any, i: number) => i !== index);
                              updateBlockContent(block.id, { 
                                ...block.content, 
                                options: newOptions
                              });
                            }}
                          >
                            <X size={16} />
                          </Button>
                        </div>
                      ))}
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      className="mt-2"
                      onClick={() => {
                        const newOptions = [...block.content.options, {
                          id: `opt_${Date.now()}_${block.content.options.length + 1}`,
                          text: `Option ${block.content.options.length + 1}`,
                          isCorrect: false
                        }];
                        updateBlockContent(block.id, { 
                          ...block.content, 
                          options: newOptions
                        });
                      }}
                    >
                      <Plus size={16} className="mr-1" />
                      Add Option
                    </Button>
                  </div>
                  
                  <div>
                    <Label htmlFor={`quiz-explanation-${block.id}`}>Explanation (Optional)</Label>
                    <textarea
                      id={`quiz-explanation-${block.id}`}
                      value={block.content.explanation || ''}
                      onChange={(e) => updateBlockContent(block.id, { 
                        ...block.content, 
                        explanation: e.target.value 
                      })}
                      placeholder="Explanation for the correct answer"
                      rows={3}
                      className="w-full p-2 border rounded"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        );
        
      case 'flashcards':
        return (
          <div className={blockClassName}>
            {!previewMode && (
              <div className="block-controls">
                <button 
                  className="block-select" 
                  onClick={() => setSelectedBlockId(block.id)}
                >
                  <Layers size={16} />
                </button>
                <button 
                  className="block-delete"
                  onClick={() => removeBlock(block.id)}
                >
                  <X size={16} />
                </button>
              </div>
            )}
            <div className="block-content">
              {previewMode ? (
                <div className="flashcards-content p-4 border rounded bg-gray-50">
                  <h3 className="font-bold text-lg mb-3">Flashcards</h3>
                  <div className="space-y-4">
                    {block.content.cards.map((card: any, index: number) => (
                      <div key={card.id || index} className="border rounded p-3 bg-white shadow-sm">
                        <div className="font-medium">Front: {card.front}</div>
                        <div className="mt-2 text-gray-700">Back: {card.back}</div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="p-2 border rounded">
                  <Label className="mb-2 block">Flashcards</Label>
                  <div className="space-y-4">
                    {block.content.cards.map((card: any, index: number) => (
                      <div key={card.id || index} className="p-3 border rounded">
                        <div className="flex justify-between items-center mb-2">
                          <span className="font-medium">Card {index + 1}</span>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              const newCards = block.content.cards.filter((_: any, i: number) => i !== index);
                              updateBlockContent(block.id, { 
                                ...block.content, 
                                cards: newCards
                              });
                            }}
                          >
                            <X size={16} />
                          </Button>
                        </div>
                        <div className="space-y-3">
                          <div>
                            <Label htmlFor={`flashcard-front-${block.id}-${index}`}>Front</Label>
                            <Input
                              id={`flashcard-front-${block.id}-${index}`}
                              value={card.front || ''}
                              onChange={(e) => {
                                const newCards = [...block.content.cards];
                                newCards[index] = {
                                  ...newCards[index],
                                  front: e.target.value
                                };
                                updateBlockContent(block.id, { 
                                  ...block.content, 
                                  cards: newCards
                                });
                              }}
                              placeholder="Front side text"
                            />
                          </div>
                          <div>
                            <Label htmlFor={`flashcard-back-${block.id}-${index}`}>Back</Label>
                            <Input
                              id={`flashcard-back-${block.id}-${index}`}
                              value={card.back || ''}
                              onChange={(e) => {
                                const newCards = [...block.content.cards];
                                newCards[index] = {
                                  ...newCards[index],
                                  back: e.target.value
                                };
                                updateBlockContent(block.id, { 
                                  ...block.content, 
                                  cards: newCards
                                });
                              }}
                              placeholder="Back side text"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-3"
                    onClick={() => {
                      const newCards = [...block.content.cards, {
                        id: `card_${Date.now()}_${block.content.cards.length + 1}`,
                        front: '',
                        back: ''
                      }];
                      updateBlockContent(block.id, { 
                        ...block.content, 
                        cards: newCards
                      });
                    }}
                  >
                    <Plus size={16} className="mr-1" />
                    Add Card
                  </Button>
                </div>
              )}
            </div>
          </div>
        );
        
      case 'ai':
        return (
          <div className={blockClassName}>
            {!previewMode && (
              <div className="block-controls">
                <button 
                  className="block-select" 
                  onClick={() => setSelectedBlockId(block.id)}
                >
                  <Sparkles size={16} />
                </button>
                <button 
                  className="block-delete"
                  onClick={() => removeBlock(block.id)}
                >
                  <X size={16} />
                </button>
              </div>
            )}
            <div className="block-content">
              {previewMode ? (
                <div className="ai-content">
                  {block.content.generated ? (
                    <div className="p-4 border rounded bg-purple-50">
                      <h3 className="font-medium mb-2">AI Generated Content</h3>
                      <div>{block.content.generated}</div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center h-40 bg-gray-100 text-gray-400">
                      No AI content generated
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-2 border rounded">
                  <div className="mb-3">
                    <Label htmlFor={`ai-prompt-${block.id}`}>AI Prompt</Label>
                    <textarea
                      id={`ai-prompt-${block.id}`}
                      value={block.content.prompt || ''}
                      onChange={(e) => updateBlockContent(block.id, { 
                        ...block.content, 
                        prompt: e.target.value 
                      })}
                      placeholder="What would you like the AI to generate?"
                      rows={3}
                      className="w-full p-2 border rounded"
                    />
                  </div>
                  
                  <div className="mb-3">
                    <Label htmlFor={`ai-type-${block.id}`}>Content Type</Label>
                    <select
                      id={`ai-type-${block.id}`}
                      value={block.content.type || 'text'}
                      onChange={(e) => updateBlockContent(block.id, { 
                        ...block.content, 
                        type: e.target.value 
                      })}
                      className="w-full p-2 border rounded"
                    >
                      <option value="text">Text Content</option>
                      <option value="quiz">Quiz Question</option>
                      <option value="flashcards">Flashcards</option>
                    </select>
                  </div>
                  
                  <Button
                    variant="secondary"
                    className="w-full"
                    disabled={!block.content.prompt || block.content.generating}
                    onClick={() => generateAIContent(block.content.prompt, block.id, block.content.type)}
                  >
                    {block.content.generating ? (
                      <>
                        <Loader2 size={16} className="mr-2 animate-spin" />
                        Generating...
                      </>
                    ) : (
                      <>
                        <Sparkles size={16} className="mr-2" />
                        Generate Content
                      </>
                    )}
                  </Button>
                  
                  {block.content.generated && (
                    <div className="mt-4 p-3 border rounded bg-gray-50">
                      <div className="flex justify-between items-center mb-2">
                        <Label className="text-sm font-medium">Generated Result</Label>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => updateBlockContent(block.id, { 
                            ...block.content, 
                            generated: '' 
                          })}
                        >
                          <X size={14} className="mr-1" />
                          Clear
                        </Button>
                      </div>
                      <div className="p-2 bg-white border rounded text-sm">
                        {block.content.generated}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        );
        
      default:
        return null;
    }
  };

  // Render block settings panel
  const renderBlockSettings = () => {
    if (!selectedBlock) return null;
    
    switch (selectedBlock.type) {
      case 'text':
        return (
          <div className="block-settings">
            <h3 className="text-sm font-medium mb-3">Text Settings</h3>
            <div className="space-y-3">
              <div>
                <Label htmlFor="text-style">Text Style</Label>
                <select
                  id="text-style"
                  className="w-full p-2 border rounded mt-1"
                >
                  <option value="paragraph">Paragraph</option>
                  <option value="heading1">Heading 1</option>
                  <option value="heading2">Heading 2</option>
                  <option value="heading3">Heading 3</option>
                </select>
              </div>
              
              <div>
                <Label>Formatting</Label>
                <div className="flex space-x-1 mt-1">
                  <Button variant="outline" size="icon">
                    <Bold size={14} />
                  </Button>
                  <Button variant="outline" size="icon">
                    <Italic size={14} />
                  </Button>
                  <Button variant="outline" size="icon">
                    <Underline size={14} />
                  </Button>
                </div>
              </div>
              
              <div>
                <Label>Alignment</Label>
                <div className="flex space-x-1 mt-1">
                  <Button variant="outline" size="icon">
                    <AlignLeft size={14} />
                  </Button>
                  <Button variant="outline" size="icon">
                    <AlignCenter size={14} />
                  </Button>
                  <Button variant="outline" size="icon">
                    <AlignRight size={14} />
                  </Button>
                </div>
              </div>
              
              <div>
                <Label>Lists</Label>
                <div className="flex space-x-1 mt-1">
                  <Button variant="outline" size="icon">
                    <List size={14} />
                  </Button>
                  <Button variant="outline" size="icon">
                    <ListOrdered size={14} />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        );
        
      case 'image':
        return (
          <div className="block-settings">
            <h3 className="text-sm font-medium mb-3">Image Settings</h3>
            <div className="space-y-3">
              <div>
                <Label htmlFor="image-align">Alignment</Label>
                <select
                  id="image-align"
                  className="w-full p-2 border rounded mt-1"
                >
                  <option value="center">Center</option>
                  <option value="left">Left</option>
                  <option value="right">Right</option>
                </select>
              </div>
              
              <div>
                <Label htmlFor="image-size">Size</Label>
                <select
                  id="image-size"
                  className="w-full p-2 border rounded mt-1"
                >
                  <option value="medium">Medium</option>
                  <option value="small">Small</option>
                  <option value="large">Large</option>
                  <option value="full">Full Width</option>
                </select>
              </div>
              
              <div>
                <Label>Upload Image</Label>
                <div className="mt-1 p-3 border-2 border-dashed rounded text-center">
                  <Upload size={24} className="mx-auto text-gray-400 mb-2" />
                  <p className="text-sm text-gray-500">Drag & drop or click to upload</p>
                </div>
              </div>
            </div>
          </div>
        );
        
      case 'video':
        return (
          <div className="block-settings">
            <h3 className="text-sm font-medium mb-3">Video Settings</h3>
            <div className="space-y-3">
              <div>
                <Label htmlFor="video-source">Video Source</Label>
                <select
                  id="video-source"
                  className="w-full p-2 border rounded mt-1"
                >
                  <option value="youtube">YouTube</option>
                  <option value="vimeo">Vimeo</option>
                  <option value="upload">Upload Video</option>
                </select>
              </div>
              
              <div>
                <Label htmlFor="video-start">Start Time (seconds)</Label>
                <Input 
                  id="video-start"
                  type="number"
                  min="0"
                  placeholder="0"
                />
              </div>
              
              <div>
                <Label>Autoplay</Label>
                <div className="flex items-center space-x-2 mt-1">
                  <input type="checkbox" id="video-autoplay" />
                  <label htmlFor="video-autoplay" className="text-sm">Enable autoplay</label>
                </div>
              </div>
            </div>
          </div>
        );
        
      case 'quiz':
        return (
          <div className="block-settings">
            <h3 className="text-sm font-medium mb-3">Quiz Settings</h3>
            <div className="space-y-3">
              <div>
                <Label htmlFor="quiz-type">Question Type</Label>
                <select
                  id="quiz-type"
                  className="w-full p-2 border rounded mt-1"
                >
                  <option value="multiple">Multiple Choice</option>
                  <option value="truefalse">True/False</option>
                  <option value="matching">Matching</option>
                </select>
              </div>
              
              <div>
                <Label htmlFor="quiz-points">Points</Label>
                <Input 
                  id="quiz-points"
                  type="number"
                  min="1"
                  placeholder="1"
                />
              </div>
              
              <div>
                <Label>Options</Label>
                <div className="flex items-center space-x-2 mt-1">
                  <input type="checkbox" id="shuffle-options" />
                  <label htmlFor="shuffle-options" className="text-sm">Shuffle answer options</label>
                </div>
              </div>
              
              <div>
                <Button variant="outline" size="sm" className="w-full">
                  <Sparkles size={14} className="mr-1" />
                  Generate Quiz from Content
                </Button>
              </div>
            </div>
          </div>
        );
        
      case 'flashcards':
        return (
          <div className="block-settings">
            <h3 className="text-sm font-medium mb-3">Flashcard Settings</h3>
            <div className="space-y-3">
              <div>
                <Label htmlFor="card-style">Card Style</Label>
                <select
                  id="card-style"
                  className="w-full p-2 border rounded mt-1"
                >
                  <option value="flip">Flip Cards</option>
                  <option value="slide">Slide Cards</option>
                </select>
              </div>
              
              <div>
                <Label>Options</Label>
                <div className="flex flex-col space-y-2 mt-1">
                  <div className="flex items-center space-x-2">
                    <input type="checkbox" id="shuffle-cards" />
                    <label htmlFor="shuffle-cards" className="text-sm">Shuffle cards</label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <input type="checkbox" id="show-progress" />
                    <label htmlFor="show-progress" className="text-sm">Show progress</label>
                  </div>
                </div>
              </div>
              
              <div>
                <Button variant="outline" size="sm" className="w-full">
                  <Sparkles size={14} className="mr-1" />
                  Generate Flashcards from Content
                </Button>
              </div>
            </div>
          </div>
        );
        
      case 'ai':
        return (
          <div className="block-settings">
            <h3 className="text-sm font-medium mb-3">AI Settings</h3>
            <div className="space-y-3">
              <div>
                <Label htmlFor="ai-model">AI Model</Label>
                <select
                  id="ai-model"
                  className="w-full p-2 border rounded mt-1"
                >
                  <option value="default">Default</option>
                  <option value="creative">Creative</option>
                  <option value="precise">Precise</option>
                </select>
              </div>
              
              <div>
                <Label htmlFor="ai-length">Content Length</Label>
                <select
                  id="ai-length"
                  className="w-full p-2 border rounded mt-1"
                >
                  <option value="medium">Medium</option>
                  <option value="short">Short</option>
                  <option value="long">Long</option>
                </select>
              </div>
              
              <div>
                <Label>Suggestion Templates</Label>
                <div className="space-y-2 mt-1">
                  <Button variant="outline" size="sm" className="w-full justify-start">
                    Explain a concept
                  </Button>
                  <Button variant="outline" size="sm" className="w-full justify-start">
                    Generate quiz questions
                  </Button>
                  <Button variant="outline" size="sm" className="w-full justify-start">
                    Create flashcards
                  </Button>
                </div>
              </div>
            </div>
          </div>
        );
        
      default:
        return null;
    }
  };

  // Render AI tools section - button to navigate to AI difficulty adjuster
  const renderAITools = () => {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Sparkles className="mr-2 h-5 w-5 text-purple-500" />
            AI-Powered Content Tools
          </CardTitle>
          <CardDescription>
            Use artificial intelligence to enhance and optimize your lesson content
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          <div className="border rounded-lg p-6 bg-purple-50">
            <h3 className="text-lg font-medium mb-2 flex items-center">
              <Sparkles className="h-5 w-5 mr-2 text-purple-500" />
              Content Difficulty Adjuster
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              Analyze your lesson content to determine its difficulty level, then adjust it to better match
              your target audience. Perfect for ensuring your content is at the right level for your students.
            </p>
            <div className="space-y-2">
              <div className="flex items-center">
                <Check className="h-4 w-4 text-green-500 mr-2 flex-shrink-0" />
                <span className="text-sm">Analyze content complexity and readability</span>
              </div>
              <div className="flex items-center">
                <Check className="h-4 w-4 text-green-500 mr-2 flex-shrink-0" />
                <span className="text-sm">Get specific recommendations for improvement</span>
              </div>
              <div className="flex items-center">
                <Check className="h-4 w-4 text-green-500 mr-2 flex-shrink-0" />
                <span className="text-sm">Automatically adjust content to target difficulty level</span>
              </div>
            </div>
            <Button 
              variant="default" 
              className="mt-6 bg-purple-600 hover:bg-purple-700"
              onClick={handleNavigateToAIAdjuster}
              disabled={!lessonId}
            >
              <Sparkles className="mr-2 h-4 w-4" />
              Use Content Difficulty Adjuster
            </Button>
            {!lessonId && (
              <p className="text-sm text-amber-600 mt-2">
                Save your lesson first to use this feature
              </p>
            )}
          </div>
          
          <div className="border rounded-lg p-6 bg-blue-50">
            <h3 className="text-lg font-medium mb-2 flex items-center">
              <FileText className="h-5 w-5 mr-2 text-blue-500" />
              Coming Soon: More AI Tools
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              We're working on adding more AI-powered tools to help you create even better content!
            </p>
            <div className="space-y-2">
              <div className="flex items-center">
                <ArrowRight className="h-4 w-4 text-blue-500 mr-2 flex-shrink-0" />
                <span className="text-sm">Automatic quiz generator from lesson content</span>
              </div>
              <div className="flex items-center">
                <ArrowRight className="h-4 w-4 text-blue-500 mr-2 flex-shrink-0" />
                <span className="text-sm">Content summarizer for quick reviews</span>
              </div>
              <div className="flex items-center">
                <ArrowRight className="h-4 w-4 text-blue-500 mr-2 flex-shrink-0" />
                <span className="text-sm">Language translation for multilingual courses</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <span className="ml-2">Loading lesson details...</span>
        </div>
      </div>
    );
  }

  if ((courseError || (!course && courseId)) && !isCourseLoading) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Card>
          <CardContent className="pt-6 flex flex-col items-center">
            <AlertCircle className="h-16 w-16 text-red-500 mb-4" />
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Error Loading Course</h1>
            <p className="text-gray-600 mb-6">
              There was an error loading the course details. Please try again later.
            </p>
            <Button asChild>
              <a href="/courses">Return to Courses</a>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="lesson-editor max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Header */}
      <div className="editor-header mb-6">
        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-2 text-sm text-gray-500">
            <Link href={`/courses/${courseId}/edit`} className="hover:underline">Courses</Link>
            <span>&gt;</span>
            <span>{course?.title || 'Course'}</span>
            <span>&gt;</span>
            <span>{lessonTitle || 'New Lesson'}</span>
          </div>
          <div className="flex space-x-2">
            <div className="flex mr-2 rounded-md overflow-hidden border">
              <Button 
                variant={activeTab === 'editor' ? "default" : "ghost"}
                className="rounded-none"
                onClick={() => setActiveTab('editor')}
              >
                <FileText className="mr-2 h-4 w-4" />
                Editor
              </Button>
              <Button 
                variant={activeTab === 'ai-tools' ? "default" : "ghost"}
                className="rounded-none border-l"
                onClick={() => setActiveTab('ai-tools')}
              >
                <Sparkles className="mr-2 h-4 w-4" />
                AI Tools
              </Button>
            </div>
            <Button 
              variant={previewMode ? "default" : "outline"} 
              onClick={() => setPreviewMode(!previewMode)}
              disabled={activeTab === 'ai-tools'}
            >
              <Eye className="mr-2 h-4 w-4" />
              {previewMode ? "Exit Preview" : "Preview"}
            </Button>
            <Button
              variant="outline"
              onClick={() => setIsPublished(!isPublished)}
            >
              {isPublished ? "Unpublish" : "Publish"}
            </Button>
            <Button
              onClick={handleSaveLesson}
              disabled={!lessonTitle || isSaving}
            >
              {isSaving ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Save Lesson
                </>
              )}
            </Button>
          </div>
        </div>
        
        {!previewMode && activeTab === 'editor' && (
          <div className="mt-6">
            <div className="mb-4">
              <Label htmlFor="lesson-title" className="text-base font-medium">Lesson Title</Label>
              <Input
                id="lesson-title"
                value={lessonTitle}
                onChange={(e) => setLessonTitle(e.target.value)}
                placeholder="Enter lesson title"
                className="mt-1 text-lg font-medium"
              />
            </div>
            <div>
              <Label htmlFor="lesson-description" className="text-base font-medium">Lesson Description (Optional)</Label>
              <textarea
                id="lesson-description"
                value={lessonDescription}
                onChange={(e) => setLessonDescription(e.target.value)}
                placeholder="Add a brief description of this lesson"
                rows={2}
                className="w-full p-2 border rounded mt-1"
              />
            </div>
          </div>
        )}
      </div>
      
      {/* Main Content */}
      <div className="editor-grid grid grid-cols-1 lg:grid-cols-12 gap-6">
        {activeTab === 'ai-tools' ? (
          <main className="lg:col-span-12">
            {renderAITools()}
          </main>
        ) : (
          <>
            {/* Left Sidebar - Block Palette */}
            {!previewMode && (
              <aside className="block-palette lg:col-span-2 space-y-2">
                <h3 className="font-medium text-sm mb-3">ADD CONTENT</h3>
                <Button 
                  variant="outline" 
                  className="w-full justify-start" 
                  onClick={() => addBlock('text')}
                >
                  <Type className="mr-2 h-4 w-4" />
                  Text
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => addBlock('image')}
                >
                  <ImageIcon className="mr-2 h-4 w-4" />
                  Image
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => addBlock('video')}
                >
                  <Video className="mr-2 h-4 w-4" />
                  Video
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => addBlock('quiz')}
                >
                  <HelpCircle className="mr-2 h-4 w-4" />
                  Quiz
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => addBlock('flashcards')}
                >
                  <Layers className="mr-2 h-4 w-4" />
                  Flashcards
                </Button>
                
                <Separator className="my-4" />
                
                <Button 
                  variant="secondary" 
                  className="w-full"
                  onClick={() => addBlock('ai')}
                >
                  <Sparkles className="mr-2 h-4 w-4" />
                  AI Assistant
                </Button>
              </aside>
            )}
            
            {/* Main Content Editor */}
            <main className={`content-area ${previewMode ? 'lg:col-span-12' : 'lg:col-span-7'}`}>
              {previewMode && (
                <div className="mb-6">
                  <h1 className="text-2xl font-bold mb-2">{lessonTitle}</h1>
                  {lessonDescription && (
                    <p className="text-gray-600">{lessonDescription}</p>
                  )}
                  <Separator className="my-4" />
                </div>
              )}
              
              <DragDropContext onDragEnd={handleDragEnd}>
                <Droppable droppableId="lesson-blocks" isDropDisabled={previewMode}>
                  {(provided) => (
                    <div
                      {...provided.droppableProps}
                      ref={provided.innerRef}
                      className="blocks-container space-y-4"
                    >
                      {blocks.map((block, index) => (
                        <Draggable
                          key={block.id}
                          draggableId={block.id}
                          index={index}
                          isDragDisabled={previewMode}
                        >
                          {(provided) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              className="relative"
                            >
                              {!previewMode && (
                                <div 
                                  {...provided.dragHandleProps}
                                  className="drag-handle absolute left-0 top-1/2 transform -translate-y-1/2 -translate-x-8 p-1 bg-gray-100 rounded opacity-50 hover:opacity-100"
                                >
                                  <GripVertical size={16} />
                                </div>
                              )}
                              {renderBlock(block)}
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              </DragDropContext>
              
              {!previewMode && blocks.length === 0 && (
                <div className="text-center py-12 border-2 border-dashed rounded-md">
                  <p className="text-gray-500">
                    No content blocks yet. Use the panel on the left to add content.
                  </p>
                </div>
              )}
              
              {!previewMode && (
                <div className="mt-6 text-center">
                  <Button 
                    variant="outline" 
                    onClick={() => addBlock('text')}
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    Add Content Block
                  </Button>
                </div>
              )}
            </main>
            
            {/* Right Sidebar - Block Settings */}
            {!previewMode && (
              <aside className="settings-panel lg:col-span-3 border rounded-md p-4 bg-gray-50 h-fit sticky top-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-medium text-sm">BLOCK SETTINGS</h3>
                  <Button variant="ghost" size="icon">
                    <SlidersHorizontal size={14} />
                  </Button>
                </div>
                
                {selectedBlock ? (
                  renderBlockSettings()
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <Settings className="h-8 w-8 mx-auto mb-2 opacity-40" />
                    <p className="text-sm">Select a content block to view its settings</p>
                  </div>
                )}
              </aside>
            )}
          </>
        )}
      </div>
      
      {/* Footer Actions */}
      <div className="editor-footer mt-8 flex justify-end space-x-3">
        <Button
          variant="outline"
          onClick={() => navigate(`/courses/${courseId}/edit`)}
        >
          Cancel
        </Button>
        <Button
          onClick={handleSaveLesson}
          disabled={!lessonTitle || isSaving}
        >
          {isSaving ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="mr-2 h-4 w-4" />
              Save Lesson
            </>
          )}
        </Button>
      </div>
    </div>
  );
};

export default NewLessonEditor;