import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  StickyNote, 
  Plus, 
  Sparkles, 
  BookOpen, 
  Save,
  Trash2,
  Tag,
  Calendar,
  Bot
} from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';

interface LessonNotesSidebarProps {
  lessonId: number;
  lessonTitle: string;
  courseTitle?: string;
  isOpen: boolean;
  onToggle: () => void;
}

interface MentorNote {
  id: number;
  title: string;
  content: any;
  tags: string[];
  linkedLessonId?: number;
  linkedCourseId?: number;
  theme: string;
  favorited: boolean;
  createdAt: string;
  updatedAt: string;
}

export default function LessonNotesSidebar({ 
  lessonId, 
  lessonTitle, 
  courseTitle, 
  isOpen, 
  onToggle 
}: LessonNotesSidebarProps) {
  const [isCreating, setIsCreating] = useState(false);
  const [newNoteTitle, setNewNoteTitle] = useState('');
  const [newNoteContent, setNewNoteContent] = useState('');
  const [newNoteTags, setNewNoteTags] = useState('');
  const [aiOperation, setAiOperation] = useState<string>('');
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);

  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch notes for this lesson
  const { data: lessonNotes, isLoading } = useQuery({
    queryKey: ['/api/notes/lesson', lessonId],
    queryFn: async () => {
      const response = await fetch(`/api/notes/lesson/${lessonId}`);
      if (!response.ok) throw new Error('Failed to fetch lesson notes');
      return response.json();
    },
    enabled: isOpen
  });

  // Create note mutation
  const createNoteMutation = useMutation({
    mutationFn: async (noteData: any) => {
      const response = await fetch('/api/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...noteData,
          linkedLessonId: lessonId
        })
      });
      if (!response.ok) throw new Error('Failed to create note');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/notes/lesson', lessonId] });
      queryClient.invalidateQueries({ queryKey: ['/api/notes'] });
      setIsCreating(false);
      setNewNoteTitle('');
      setNewNoteContent('');
      setNewNoteTags('');
      toast({ title: 'Note created successfully' });
    }
  });

  // AI generation mutation
  const aiGenerationMutation = useMutation({
    mutationFn: async (operation: string) => {
      const response = await fetch('/api/notes/ai/lesson-to-note', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lessonId,
          operation,
          options: {
            length: 'medium',
            format: 'bullet_points',
            theme: 'standard'
          }
        })
      });
      if (!response.ok) throw new Error('Failed to generate AI note');
      return response.json();
    },
    onSuccess: (data) => {
      if (data.success) {
        // Create a note from the AI-generated content
        createNoteMutation.mutate({
          title: data.content.title || `AI ${aiOperation}: ${lessonTitle}`,
          content: data.content.content || data.content,
          tags: ['ai-generated', aiOperation.replace('_', '-')],
          theme: 'standard'
        });
      }
      setIsGeneratingAI(false);
      setAiOperation('');
      toast({ title: 'AI note generated successfully' });
    },
    onError: () => {
      setIsGeneratingAI(false);
      setAiOperation('');
      toast({ title: 'Failed to generate AI note', variant: 'destructive' });
    }
  });

  // Delete note mutation
  const deleteNoteMutation = useMutation({
    mutationFn: async (noteId: number) => {
      const response = await fetch(`/api/notes/${noteId}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('Failed to delete note');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/notes/lesson', lessonId] });
      queryClient.invalidateQueries({ queryKey: ['/api/notes'] });
      toast({ title: 'Note deleted successfully' });
    }
  });

  const handleCreateNote = () => {
    if (!newNoteTitle.trim() && !newNoteContent.trim()) {
      toast({ title: 'Please add a title or content', variant: 'destructive' });
      return;
    }

    createNoteMutation.mutate({
      title: newNoteTitle.trim() || `Note from ${lessonTitle}`,
      content: {
        blocks: [
          {
            type: 'paragraph',
            content: newNoteContent
          }
        ]
      },
      tags: newNoteTags.split(',').map(tag => tag.trim()).filter(Boolean),
      theme: 'standard'
    });
  };

  const handleAIGeneration = (operation: string) => {
    setAiOperation(operation);
    setIsGeneratingAI(true);
    aiGenerationMutation.mutate(operation);
  };

  const formatNoteContent = (content: any): string => {
    if (typeof content === 'string') return content;
    if (content?.blocks?.[0]?.content) return content.blocks[0].content;
    return 'Rich content note';
  };

  if (!isOpen) return null;

  return (
    <div className="w-80 border-l border-gray-200 bg-white h-full overflow-y-auto flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center">
            <StickyNote className="h-5 w-5 text-blue-600 mr-2" />
            <h3 className="font-semibold text-gray-900">Lesson Notes</h3>
          </div>
          <Button variant="ghost" size="sm" onClick={onToggle}>
            ×
          </Button>
        </div>
        <p className="text-sm text-gray-600">{lessonTitle}</p>
        {courseTitle && (
          <p className="text-xs text-gray-500">{courseTitle}</p>
        )}
      </div>

      {/* AI Assistant */}
      <div className="p-4 border-b border-gray-200 bg-blue-50">
        <h4 className="font-medium text-sm text-gray-900 mb-3 flex items-center">
          <Bot className="h-4 w-4 text-blue-600 mr-2" />
          AI Note Assistant
        </h4>
        <div className="grid grid-cols-2 gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleAIGeneration('summarize_lesson')}
            disabled={isGeneratingAI}
            className="text-xs"
          >
            <Sparkles className="h-3 w-3 mr-1" />
            Summarize
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleAIGeneration('create_flashcards')}
            disabled={isGeneratingAI}
            className="text-xs"
          >
            <BookOpen className="h-3 w-3 mr-1" />
            Flashcards
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleAIGeneration('extract_questions')}
            disabled={isGeneratingAI}
            className="text-xs"
          >
            <Tag className="h-3 w-3 mr-1" />
            Questions
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleAIGeneration('rewrite_style')}
            disabled={isGeneratingAI}
            className="text-xs"
          >
            <Sparkles className="h-3 w-3 mr-1" />
            Rewrite
          </Button>
        </div>
        {isGeneratingAI && (
          <p className="text-xs text-blue-600 mt-2">Generating AI note...</p>
        )}
      </div>

      {/* Create Note Section */}
      <div className="p-4 border-b border-gray-200">
        {!isCreating ? (
          <Button
            onClick={() => setIsCreating(true)}
            className="w-full"
            variant="outline"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Note
          </Button>
        ) : (
          <div className="space-y-3">
            <Input
              placeholder="Note title..."
              value={newNoteTitle}
              onChange={(e) => setNewNoteTitle(e.target.value)}
            />
            <Textarea
              placeholder="Write your note..."
              value={newNoteContent}
              onChange={(e) => setNewNoteContent(e.target.value)}
              rows={4}
            />
            <Input
              placeholder="Tags (comma separated)"
              value={newNoteTags}
              onChange={(e) => setNewNoteTags(e.target.value)}
            />
            <div className="flex space-x-2">
              <Button
                onClick={handleCreateNote}
                disabled={createNoteMutation.isPending}
                size="sm"
              >
                <Save className="h-4 w-4 mr-1" />
                Save
              </Button>
              <Button
                variant="outline"
                onClick={() => setIsCreating(false)}
                size="sm"
              >
                Cancel
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Notes List */}
      <div className="flex-1 p-4">
        {isLoading ? (
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-full mb-1"></div>
                <div className="h-3 bg-gray-200 rounded w-2/3"></div>
              </div>
            ))}
          </div>
        ) : lessonNotes && lessonNotes.length > 0 ? (
          <div className="space-y-4">
            {lessonNotes.map((note: MentorNote) => (
              <Card key={note.id} className="text-sm">
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-sm font-medium line-clamp-2">
                      {note.title}
                    </CardTitle>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => deleteNoteMutation.mutate(note.id)}
                      className="h-6 w-6 p-0 text-gray-400 hover:text-red-500"
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <p className="text-xs text-gray-600 mb-3 line-clamp-3">
                    {formatNoteContent(note.content)}
                  </p>
                  
                  {note.tags && note.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-2">
                      {note.tags.slice(0, 2).map((tag, index) => (
                        <Badge key={index} variant="secondary" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                      {note.tags.length > 2 && (
                        <Badge variant="outline" className="text-xs">
                          +{note.tags.length - 2}
                        </Badge>
                      )}
                    </div>
                  )}
                  
                  <div className="flex items-center text-xs text-gray-500">
                    <Calendar className="h-3 w-3 mr-1" />
                    {new Date(note.updatedAt).toLocaleDateString()}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <StickyNote className="h-8 w-8 text-gray-400 mx-auto mb-3" />
            <p className="text-sm text-gray-600 mb-4">No notes for this lesson yet</p>
            <Button
              onClick={() => setIsCreating(true)}
              variant="outline"
              size="sm"
            >
              <Plus className="h-4 w-4 mr-2" />
              Create your first note
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}