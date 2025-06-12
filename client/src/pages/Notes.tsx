import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { 
  Search, 
  Plus, 
  BookOpen, 
  Tag, 
  Calendar,
  Edit3,
  Trash2,
  FolderOpen,
  Star,
  Archive
} from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface MentorNote {
  id: number;
  title: string;
  content: any;
  tags: string[];
  linkedLessonId?: number;
  linkedCourseId?: number;
  folderId?: number;
  theme: string;
  favorited: boolean;
  archived: boolean;
  createdAt: string;
  updatedAt: string;
}

interface NoteFolder {
  id: number;
  name: string;
  description?: string;
  color: string;
  createdAt: string;
}

export default function Notes() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [selectedFolder, setSelectedFolder] = useState<string>('');
  const [showArchived, setShowArchived] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [editingNote, setEditingNote] = useState<MentorNote | null>(null);

  const queryClient = useQueryClient();

  // Fetch notes
  const { data: notes, isLoading } = useQuery({
    queryKey: ['/api/notes', { search: searchQuery, archived: showArchived, folderId: selectedFolder }],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (searchQuery) params.append('search', searchQuery);
      if (showArchived) params.append('archived', 'true');
      if (selectedFolder) params.append('folderId', selectedFolder);
      
      const response = await fetch(`/api/notes?${params}`);
      if (!response.ok) throw new Error('Failed to fetch notes');
      return response.json();
    }
  });

  // Fetch folders
  const { data: folders } = useQuery({
    queryKey: ['/api/note-folders'],
    queryFn: async () => {
      const response = await fetch('/api/note-folders');
      if (!response.ok) throw new Error('Failed to fetch folders');
      return response.json();
    }
  });

  // Fetch popular tags
  const { data: popularTags } = useQuery({
    queryKey: ['/api/notes/tags/popular'],
    queryFn: async () => {
      const response = await fetch('/api/notes/tags/popular');
      if (!response.ok) throw new Error('Failed to fetch popular tags');
      return response.json();
    }
  });

  // Create note mutation
  const createNoteMutation = useMutation({
    mutationFn: async (noteData: Partial<MentorNote>) => {
      const response = await fetch('/api/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(noteData)
      });
      if (!response.ok) throw new Error('Failed to create note');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/notes'] });
      setIsCreating(false);
    }
  });

  // Update note mutation
  const updateNoteMutation = useMutation({
    mutationFn: async ({ id, ...noteData }: Partial<MentorNote> & { id: number }) => {
      const response = await fetch(`/api/notes/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(noteData)
      });
      if (!response.ok) throw new Error('Failed to update note');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/notes'] });
      setEditingNote(null);
    }
  });

  // Delete note mutation
  const deleteNoteMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await fetch(`/api/notes/${id}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('Failed to delete note');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/notes'] });
    }
  });

  const filteredNotes = notes?.filter((note: MentorNote) => {
    if (selectedTags.length > 0) {
      return selectedTags.some(tag => note.tags?.includes(tag));
    }
    return true;
  }) || [];

  return (
    <div className="container mx-auto p-6 max-w-7xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">My Notes</h1>
          <p className="text-gray-600 mt-2">Organize your learning with powerful Notion-style notes</p>
        </div>
        <div className="flex items-center space-x-4">
          <Button
            variant="outline"
            onClick={() => setShowArchived(!showArchived)}
            className={showArchived ? 'bg-gray-100' : ''}
          >
            <Archive className="h-4 w-4 mr-2" />
            {showArchived ? 'Show Active' : 'Show Archived'}
          </Button>
          <Button onClick={() => setIsCreating(true)}>
            <Plus className="h-4 w-4 mr-2" />
            New Note
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar */}
        <div className="space-y-6">
          {/* Search */}
          <Card>
            <CardContent className="p-4">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search notes..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </CardContent>
          </Card>

          {/* Folders */}
          {folders && folders.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">Folders</CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                <Select value={selectedFolder} onValueChange={setSelectedFolder}>
                  <SelectTrigger>
                    <SelectValue placeholder="All folders" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All folders</SelectItem>
                    {folders.map((folder: NoteFolder) => (
                      <SelectItem key={folder.id} value={folder.id.toString()}>
                        <div className="flex items-center">
                          <div 
                            className="w-3 h-3 rounded-full mr-2"
                            style={{ backgroundColor: folder.color || '#gray' }}
                          />
                          {folder.name}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </CardContent>
            </Card>
          )}

          {/* Popular Tags */}
          {popularTags && popularTags.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">Popular Tags</CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                <div className="flex flex-wrap gap-2">
                  {popularTags.slice(0, 10).map((tagData: { tag: string; count: number }) => (
                    <Badge
                      key={tagData.tag}
                      variant={selectedTags.includes(tagData.tag) ? "default" : "outline"}
                      className="cursor-pointer text-xs"
                      onClick={() => {
                        if (selectedTags.includes(tagData.tag)) {
                          setSelectedTags(selectedTags.filter(t => t !== tagData.tag));
                        } else {
                          setSelectedTags([...selectedTags, tagData.tag]);
                        }
                      }}
                    >
                      <Tag className="h-3 w-3 mr-1" />
                      {tagData.tag} ({tagData.count})
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Main Content */}
        <div className="lg:col-span-3">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[...Array(6)].map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="p-6">
                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
                    <div className="space-y-2">
                      <div className="h-3 bg-gray-200 rounded"></div>
                      <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : filteredNotes.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No notes found</h3>
                <p className="text-gray-600 mb-6">
                  {searchQuery || selectedTags.length > 0 
                    ? "Try adjusting your search criteria"
                    : "Create your first note to get started"
                  }
                </p>
                <Button onClick={() => setIsCreating(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Note
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredNotes.map((note: MentorNote) => (
                <Card key={note.id} className="hover:shadow-md transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <CardTitle className="text-lg font-medium line-clamp-2">
                        {note.title || 'Untitled Note'}
                      </CardTitle>
                      <div className="flex items-center space-x-1">
                        {note.favorited && (
                          <Star className="h-4 w-4 text-yellow-500 fill-current" />
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setEditingNote(note)}
                        >
                          <Edit3 className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteNoteMutation.mutate(note.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0">
                    {/* Content Preview */}
                    <div className="text-sm text-gray-600 mb-4 line-clamp-3">
                      {typeof note.content === 'string' 
                        ? note.content.slice(0, 150) + (note.content.length > 150 ? '...' : '')
                        : 'Rich content note'
                      }
                    </div>

                    {/* Tags */}
                    {note.tags && note.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mb-4">
                        {note.tags.slice(0, 3).map((tag, index) => (
                          <Badge key={index} variant="secondary" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                        {note.tags.length > 3 && (
                          <Badge variant="outline" className="text-xs">
                            +{note.tags.length - 3} more
                          </Badge>
                        )}
                      </div>
                    )}

                    {/* Footer */}
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <div className="flex items-center space-x-4">
                        {note.linkedCourseId && (
                          <div className="flex items-center">
                            <BookOpen className="h-3 w-3 mr-1" />
                            Linked to course
                          </div>
                        )}
                        <div className="flex items-center">
                          <Calendar className="h-3 w-3 mr-1" />
                          {new Date(note.updatedAt).toLocaleDateString()}
                        </div>
                      </div>
                      <Badge variant="outline" className="text-xs">
                        {note.theme}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Create Note Dialog */}
      <CreateNoteDialog
        open={isCreating}
        onOpenChange={setIsCreating}
        onSubmit={(noteData) => createNoteMutation.mutate(noteData)}
        isLoading={createNoteMutation.isPending}
      />

      {/* Edit Note Dialog */}
      {editingNote && (
        <EditNoteDialog
          note={editingNote}
          open={!!editingNote}
          onOpenChange={() => setEditingNote(null)}
          onSubmit={(noteData) => updateNoteMutation.mutate({ id: editingNote.id, ...noteData })}
          isLoading={updateNoteMutation.isPending}
        />
      )}
    </div>
  );
}

// Create Note Dialog Component
function CreateNoteDialog({ 
  open, 
  onOpenChange, 
  onSubmit, 
  isLoading 
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (noteData: Partial<MentorNote>) => void;
  isLoading: boolean;
}) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState('');
  const [theme, setTheme] = useState('standard');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      title: title || 'Untitled Note',
      content: { blocks: [{ type: 'paragraph', content }] },
      tags: tags.split(',').map(tag => tag.trim()).filter(Boolean),
      theme
    });
    setTitle('');
    setContent('');
    setTags('');
    setTheme('standard');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Create New Note</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            placeholder="Note title..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <Textarea
            placeholder="Start writing your note..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={8}
          />
          <Input
            placeholder="Tags (comma separated)"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
          />
          <Select value={theme} onValueChange={setTheme}>
            <SelectTrigger>
              <SelectValue placeholder="Select theme" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="standard">Standard</SelectItem>
              <SelectItem value="pixel-rpg">Pixel RPG</SelectItem>
              <SelectItem value="galaxy">Galaxy</SelectItem>
              <SelectItem value="dna">DNA</SelectItem>
            </SelectContent>
          </Select>
          <div className="flex justify-end space-x-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? 'Creating...' : 'Create Note'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// Edit Note Dialog Component
function EditNoteDialog({ 
  note,
  open, 
  onOpenChange, 
  onSubmit, 
  isLoading 
}: {
  note: MentorNote;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (noteData: Partial<MentorNote>) => void;
  isLoading: boolean;
}) {
  const [title, setTitle] = useState(note.title);
  const [content, setContent] = useState(
    typeof note.content === 'string' ? note.content : 
    note.content?.blocks?.[0]?.content || ''
  );
  const [tags, setTags] = useState(note.tags?.join(', ') || '');
  const [theme, setTheme] = useState(note.theme);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      title,
      content: { blocks: [{ type: 'paragraph', content }] },
      tags: tags.split(',').map(tag => tag.trim()).filter(Boolean),
      theme
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Edit Note</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            placeholder="Note title..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <Textarea
            placeholder="Note content..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={8}
          />
          <Input
            placeholder="Tags (comma separated)"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
          />
          <Select value={theme} onValueChange={setTheme}>
            <SelectTrigger>
              <SelectValue placeholder="Select theme" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="standard">Standard</SelectItem>
              <SelectItem value="pixel-rpg">Pixel RPG</SelectItem>
              <SelectItem value="galaxy">Galaxy</SelectItem>
              <SelectItem value="dna">DNA</SelectItem>
            </SelectContent>
          </Select>
          <div className="flex justify-end space-x-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}