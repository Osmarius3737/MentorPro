import { useState, useEffect } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AlignLeft, Code, Image, List, ListOrdered, Video } from 'lucide-react';

interface LessonEditorProps {
  initialContent: any;
  onContentChange: (content: any) => void;
  courseId: number;
  lessonId: number;
  // For backward compatibility
  content?: any;
  setContent?: (content: any) => void;
}

const LessonContentEditor = (props: LessonEditorProps) => {
  const { 
    initialContent, 
    onContentChange, 
    content, 
    setContent,
    courseId, 
    lessonId 
  } = props;
  
  const [rawContent, setRawContent] = useState('');
  
  // Handle both new and old prop interfaces
  const contentToUse = initialContent || content;
  const contentChangeHandler = onContentChange || setContent;
  
  // Convert block-based content to raw text for simple editing
  useEffect(() => {
    if (contentToUse && contentToUse.blocks) {
      const textContent = contentToUse.blocks
        .map((block: any) => block.content || '')
        .join('\n\n');
      setRawContent(textContent);
    }
  }, [contentToUse]);

  // Handle content changes
  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newContent = e.target.value;
    setRawContent(newContent);
    
    // Convert raw text back to block structure
    const blocks = newContent.split('\n\n')
      .filter(text => text.trim() !== '')
      .map((text, index) => ({
        id: `block-${index}`,
        type: 'paragraph',
        content: text.trim()
      }));
    
    // Use the appropriate handler based on props
    if (contentChangeHandler) {
      contentChangeHandler({ blocks });
    }
  };

  // Add a specific block type
  const addBlock = (type: string) => {
    const placeholder = getPlaceholderForType(type);
    const newContent = rawContent ? `${rawContent}\n\n${placeholder}` : placeholder;
    setRawContent(newContent);
    
    // Update the block structure
    const blocks = newContent.split('\n\n')
      .filter(text => text.trim() !== '')
      .map((text, index) => ({
        id: `block-${index}`,
        type: index === newContent.split('\n\n').length - 1 ? type : 'paragraph',
        content: text.trim()
      }));
    
    onContentChange({ blocks });
  };

  // Get placeholder text based on block type
  const getPlaceholderForType = (type: string): string => {
    switch (type) {
      case 'heading':
        return '# Heading';
      case 'code':
        return '```\n// Your code here\n```';
      case 'image':
        return '[Image description](image-url)';
      case 'video':
        return '[Video title](video-url)';
      case 'list':
        return '- Item 1\n- Item 2\n- Item 3';
      case 'ordered-list':
        return '1. First item\n2. Second item\n3. Third item';
      default:
        return 'Add your content here...';
    }
  };

  return (
    <div className="lesson-content-editor">
      <div className="toolbar flex items-center gap-2 mb-4 p-2 bg-indigo-50/50 rounded-md">
        <Button 
          type="button" 
          variant="ghost" 
          size="sm"
          onClick={() => addBlock('paragraph')}
          className="text-indigo-600 hover:text-indigo-700 hover:bg-indigo-100/80"
        >
          <AlignLeft className="h-4 w-4 mr-1" />
          Text
        </Button>
        <Button 
          type="button" 
          variant="ghost" 
          size="sm"
          onClick={() => addBlock('code')}
          className="text-indigo-600 hover:text-indigo-700 hover:bg-indigo-100/80"
        >
          <Code className="h-4 w-4 mr-1" />
          Code
        </Button>
        <Button 
          type="button" 
          variant="ghost" 
          size="sm"
          onClick={() => addBlock('image')}
          className="text-indigo-600 hover:text-indigo-700 hover:bg-indigo-100/80"
        >
          <Image className="h-4 w-4 mr-1" />
          Image
        </Button>
        <Button 
          type="button" 
          variant="ghost" 
          size="sm"
          onClick={() => addBlock('video')}
          className="text-indigo-600 hover:text-indigo-700 hover:bg-indigo-100/80"
        >
          <Video className="h-4 w-4 mr-1" />
          Video
        </Button>
        <Button 
          type="button" 
          variant="ghost" 
          size="sm"
          onClick={() => addBlock('list')}
          className="text-indigo-600 hover:text-indigo-700 hover:bg-indigo-100/80"
        >
          <List className="h-4 w-4 mr-1" />
          List
        </Button>
        <Button 
          type="button" 
          variant="ghost" 
          size="sm"
          onClick={() => addBlock('ordered-list')}
          className="text-indigo-600 hover:text-indigo-700 hover:bg-indigo-100/80"
        >
          <ListOrdered className="h-4 w-4 mr-1" />
          Numbered List
        </Button>
      </div>
      
      <Card className="border-indigo-100/50 shadow-sm">
        <Textarea
          value={rawContent}
          onChange={handleContentChange}
          placeholder="Start typing your lesson content here..."
          className="min-h-[400px] p-4 font-mono text-sm border-none focus-visible:ring-0"
        />
      </Card>
      
      <div className="text-xs text-gray-500 mt-2">
        Use markdown for formatting. Add blank lines between paragraphs.
      </div>
    </div>
  );
};

export default LessonContentEditor;