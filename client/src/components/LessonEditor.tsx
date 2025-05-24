import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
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
import { apiRequest } from '@/lib/queryClient';
import { queryClient } from '@/lib/queryClient';
import { Lesson, LessonBlock } from '@/types';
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
  HelpCircle
} from 'lucide-react';

interface LessonEditorProps {
  courseId: number;
  lesson?: Lesson;
  lessonOrder: number;
  onSave: () => void;
  onCancel: () => void;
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

// Predefined icon options for lessons
const lessonIcons = [
  { value: 'book', label: 'Book', icon: <FileText className="h-5 w-5" /> },
  { value: 'video', label: 'Video', icon: <Video className="h-5 w-5" /> },
  { value: 'music', label: 'Audio', icon: <Music className="h-5 w-5" /> },
  { value: 'image', label: 'Image', icon: <Image className="h-5 w-5" /> },
  { value: 'lab', label: 'Lab', icon: <HelpCircle className="h-5 w-5" /> },
  { value: 'quiz', label: 'Quiz', icon: <HelpCircle className="h-5 w-5" /> },
  { value: 'code', label: 'Code', icon: <FileText className="h-5 w-5" /> },
];

const LessonEditor = ({ 
  courseId, 
  lesson, 
  lessonOrder, 
  onSave, 
  onCancel 
}: LessonEditorProps) => {
  const { toast } = useToast();
  const [title, setTitle] = useState(lesson?.title || '');
  const [icon, setIcon] = useState(lesson?.icon || 'book'); // Default icon is 'book'
  const [blocks, setBlocks] = useState<LessonBlock[]>(
    lesson?.content.blocks || [{ ...defaultBlock }]
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);

  // Add a new block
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

  // Remove a block
  const removeBlock = (index: number) => {
    const newBlocks = [...blocks];
    newBlocks.splice(index, 1);
    setBlocks(newBlocks);
  };

  // Move a block up
  const moveBlockUp = (index: number) => {
    if (index === 0) return;
    const newBlocks = [...blocks];
    const temp = newBlocks[index];
    newBlocks[index] = newBlocks[index - 1];
    newBlocks[index - 1] = temp;
    setBlocks(newBlocks);
  };

  // Move a block down
  const moveBlockDown = (index: number) => {
    if (index === blocks.length - 1) return;
    const newBlocks = [...blocks];
    const temp = newBlocks[index];
    newBlocks[index] = newBlocks[index + 1];
    newBlocks[index + 1] = temp;
    setBlocks(newBlocks);
  };

  // Update a block content
  const updateBlockContent = (index: number, content: string) => {
    const newBlocks = [...blocks];
    if (newBlocks[index].type === 'text') {
      (newBlocks[index] as { type: 'text', content: string }).content = content;
      setBlocks(newBlocks);
    }
  };

  // Update block URL (for image, video, audio)
  const updateBlockUrl = (index: number, url: string) => {
    const newBlocks = [...blocks];
    const block = newBlocks[index];
    
    if (block.type === 'image' || block.type === 'video' || block.type === 'audio') {
      (block as any).url = url;
      setBlocks(newBlocks);
    }
  };

  // Update image alt text
  const updateBlockAlt = (index: number, alt: string) => {
    const newBlocks = [...blocks];
    const block = newBlocks[index];
    
    if (block.type === 'image') {
      block.alt = alt;
      setBlocks(newBlocks);
    }
  };

  // Quiz-related functions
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

  // Handle lesson save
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
        icon: icon, // Include the icon in the lesson data
      };
      
      if (lesson) {
        // Update existing lesson
        await apiRequest('PUT', `/api/lessons/${lesson.id}`, lessonData);
        
        // Invalidate relevant queries
        queryClient.invalidateQueries({ queryKey: [`/api/courses/${courseId}/lessons`] });
        queryClient.invalidateQueries({ queryKey: [`/api/lessons/${lesson.id}`] });
      } else {
        // Create new lesson
        await apiRequest('POST', '/api/lessons', lessonData);
        
        // Invalidate relevant queries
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

  // Render a preview of the content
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
                className="max-w-full h-auto" 
              />
            ) : (
              <div className="bg-neutral-100 p-12 text-center text-neutral-400 rounded-md">
                Image Preview (URL not provided)
              </div>
            )}
            {block.alt && <p className="text-sm text-neutral-500 mt-2">{block.alt}</p>}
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
                  className="w-full h-64"
                ></iframe>
              </div>
            ) : (
              <div className="bg-neutral-100 p-12 text-center text-neutral-400 rounded-md">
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
              <div className="bg-neutral-100 p-12 text-center text-neutral-400 rounded-md">
                Audio Preview (URL not provided)
              </div>
            )}
          </div>
        );
        
      case 'quiz':
        return (
          <div>
            <h3 className="text-xl font-semibold mb-4">Quiz</h3>
            {block.questions.map((question, qIndex) => (
              <div key={qIndex} className="mb-6 border border-neutral-200 p-4 rounded-md">
                <h4 className="text-md font-medium mb-2">{qIndex + 1}. {question.question}</h4>
                {question.options.map((option, oIndex) => (
                  <div key={oIndex} className={`p-2 rounded mb-2 ${
                    oIndex === question.correctOptionIndex ? 'bg-green-50 border border-green-200' : ''
                  }`}>
                    <label className="flex items-center space-x-2">
                      <input 
                        type="radio" 
                        checked={oIndex === question.correctOptionIndex} 
                        readOnly 
                        className="h-4 w-4 text-primary"
                      />
                      <span>{option}</span>
                      {oIndex === question.correctOptionIndex && (
                        <span className="ml-2 text-green-600 text-sm">(Correct Answer)</span>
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
    <div className="max-w-4xl mx-auto">
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>
            {lesson ? 'Edit Lesson' : 'Create New Lesson'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-foreground/80 mb-1">
                Lesson Title
              </label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter lesson title"
                className="w-full"
              />
            </div>
            
            <div>
              <label htmlFor="icon" className="block text-sm font-medium text-foreground/80 mb-1">
                Lesson Icon
              </label>
              <Select value={icon} onValueChange={setIcon}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select an icon" />
                </SelectTrigger>
                <SelectContent>
                  {lessonIcons.map((iconOption) => (
                    <SelectItem key={iconOption.value} value={iconOption.value} className="flex items-center">
                      <div className="flex items-center">
                        <span className="mr-2 text-primary">{iconOption.icon}</span>
                        <span>{iconOption.label}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              
              <div className="mt-3 flex justify-center">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
                  {lessonIcons.find(i => i.value === icon)?.icon || 
                   <FileText className="h-6 w-6 text-primary" />}
                </div>
              </div>
            </div>
          </div>
          
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium">Lesson Content</h3>
            <div className="flex space-x-2">
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => setPreviewMode(!previewMode)}
              >
                {previewMode ? (
                  <>
                    <Pencil className="h-4 w-4 mr-1" />
                    Edit Mode
                  </>
                ) : (
                  <>
                    <Eye className="h-4 w-4 mr-1" />
                    Preview Mode
                  </>
                )}
              </Button>
            </div>
          </div>
          
          {blocks.map((block, index) => (
            <Card key={index} className="mb-4 border-l-4 border-l-primary">
              <CardHeader className="p-4 pb-0 flex flex-row items-center justify-between">
                <div className="flex items-center">
                  {block.type === 'text' && <FileText className="h-4 w-4 mr-1" />}
                  {block.type === 'image' && <Image className="h-4 w-4 mr-1" />}
                  {block.type === 'video' && <Video className="h-4 w-4 mr-1" />}
                  {block.type === 'audio' && <Music className="h-4 w-4 mr-1" />}
                  {block.type === 'quiz' && <HelpCircle className="h-4 w-4 mr-1" />}
                  <span className="text-sm font-medium capitalize">
                    {block.type} Block
                  </span>
                </div>
                {!previewMode && (
                  <div className="flex space-x-1">
                    <Button 
                      variant="ghost" 
                      size="icon"
                      onClick={() => moveBlockUp(index)}
                      disabled={index === 0}
                    >
                      <MoveUp className="h-4 w-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon"
                      onClick={() => moveBlockDown(index)}
                      disabled={index === blocks.length - 1}
                    >
                      <MoveDown className="h-4 w-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon"
                      onClick={() => removeBlock(index)}
                      className="text-red-500 hover:text-red-700"
                      disabled={blocks.length === 1}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </CardHeader>
              <CardContent className="p-4">
                {previewMode ? (
                  renderPreview(block, index)
                ) : (
                  <>
                    {/* Text Block Editor */}
                    {block.type === 'text' && (
                      <Textarea
                        value={block.content}
                        onChange={(e) => updateBlockContent(index, e.target.value)}
                        placeholder="Enter HTML content"
                        className="font-mono text-sm"
                        rows={6}
                      />
                    )}
                    
                    {/* Image Block Editor */}
                    {block.type === 'image' && (
                      <div className="space-y-3">
                        <div>
                          <label className="block text-sm font-medium mb-1">Image URL</label>
                          <Input
                            value={(block as any).url || ''}
                            onChange={(e) => updateBlockUrl(index, e.target.value)}
                            placeholder="https://example.com/image.jpg"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium mb-1">Alt Text</label>
                          <Input
                            value={(block as any).alt || ''}
                            onChange={(e) => updateBlockAlt(index, e.target.value)}
                            placeholder="Descriptive text for the image"
                          />
                        </div>
                      </div>
                    )}
                    
                    {/* Video Block Editor */}
                    {block.type === 'video' && (
                      <div>
                        <label className="block text-sm font-medium mb-1">Video Embed URL</label>
                        <Input
                          value={(block as any).url || ''}
                          onChange={(e) => updateBlockUrl(index, e.target.value)}
                          placeholder="https://www.youtube.com/embed/VIDEO_ID"
                        />
                      </div>
                    )}
                    
                    {/* Audio Block Editor */}
                    {block.type === 'audio' && (
                      <div>
                        <label className="block text-sm font-medium mb-1">Audio URL</label>
                        <Input
                          value={(block as any).url || ''}
                          onChange={(e) => updateBlockUrl(index, e.target.value)}
                          placeholder="https://example.com/audio.mp3"
                        />
                      </div>
                    )}
                    
                    {/* Quiz Block Editor */}
                    {block.type === 'quiz' && (
                      <div>
                        {block.questions.map((question, qIndex) => (
                          <div key={qIndex} className="mb-6 border border-neutral-200 p-4 rounded-md">
                            <div className="flex justify-between items-center mb-3">
                              <h4 className="text-sm font-medium">Question {qIndex + 1}</h4>
                              {block.questions.length > 1 && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => removeQuizQuestion(index, qIndex)}
                                  className="text-red-500 h-8 px-2"
                                >
                                  <Trash2 className="h-4 w-4 mr-1" />
                                  Remove
                                </Button>
                              )}
                            </div>
                            
                            <div className="space-y-3">
                              <div>
                                <label className="block text-sm font-medium mb-1">Question Text</label>
                                <Input
                                  value={question.question}
                                  onChange={(e) => updateQuizQuestion(index, qIndex, 'question', e.target.value)}
                                  placeholder="What is your question?"
                                />
                              </div>
                              
                              <div>
                                <label className="block text-sm font-medium mb-1">Options</label>
                                {question.options.map((option, oIndex) => (
                                  <div key={oIndex} className="flex mb-2">
                                    <Input
                                      value={option}
                                      onChange={(e) => updateQuizQuestion(index, qIndex, 'options', { index: oIndex, text: e.target.value })}
                                      placeholder={`Option ${oIndex + 1}`}
                                      className="mr-2"
                                    />
                                  </div>
                                ))}
                              </div>
                              
                              <div>
                                <label className="block text-sm font-medium mb-1">Correct Answer</label>
                                <Select
                                  value={question.correctOptionIndex.toString()}
                                  onValueChange={(value) => updateQuizQuestion(index, qIndex, 'correctOptionIndex', value)}
                                >
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select the correct answer" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {question.options.map((option, oIndex) => (
                                      <SelectItem key={oIndex} value={oIndex.toString()}>
                                        {option}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </div>
                            </div>
                          </div>
                        ))}
                        
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => addQuizQuestion(index)}
                          className="w-full"
                        >
                          <Plus className="h-4 w-4 mr-1" />
                          Add Question
                        </Button>
                      </div>
                    )}
                  </>
                )}
              </CardContent>
            </Card>
          ))}
          
          {!previewMode && (
            <div className="mt-6">
              <h4 className="text-sm font-medium mb-2">Add Content Block</h4>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => addBlock('text')}
                  className="flex items-center"
                >
                  <FileText className="h-4 w-4 mr-1" />
                  Text
                </Button>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => addBlock('image')}
                  className="flex items-center"
                >
                  <Image className="h-4 w-4 mr-1" />
                  Image
                </Button>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => addBlock('video')}
                  className="flex items-center"
                >
                  <Video className="h-4 w-4 mr-1" />
                  Video
                </Button>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => addBlock('audio')}
                  className="flex items-center"
                >
                  <Music className="h-4 w-4 mr-1" />
                  Audio
                </Button>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => addBlock('quiz')}
                  className="flex items-center"
                >
                  <HelpCircle className="h-4 w-4 mr-1" />
                  Quiz
                </Button>
              </div>
            </div>
          )}
        </CardContent>
        <CardFooter className="flex justify-between">
          <Button 
            variant="outline" 
            onClick={onCancel}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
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
        </CardFooter>
      </Card>
    </div>
  );
};

export default LessonEditor;
