import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { StickyNote, Brain, Plus, Edit, Trash2, Save, X, Upload, FileText, Download } from 'lucide-react';
import { apiRequest, queryClient } from '@/lib/queryClient';

interface CourseNote {
  id: number;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

interface CourseFlashcard {
  id: number;
  question: string;
  answer: string;
  difficulty: number;
  reviewCount: number;
  lastReviewed: string | null;
  nextReview: string | null;
  createdAt: string;
}

interface CourseNotesFlashcardsProps {
  courseId: number;
  userId: string;
  courseTitle?: string;
}

export function CourseNotesFlashcards({ courseId, userId, courseTitle }: CourseNotesFlashcardsProps) {
  const [activeTab, setActiveTab] = useState('notes');
  const [editingNote, setEditingNote] = useState<CourseNote | null>(null);
  const [editingFlashcard, setEditingFlashcard] = useState<CourseFlashcard | null>(null);
  const [showFlashcardReview, setShowFlashcardReview] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [showImportDialog, setShowImportDialog] = useState(false);
  const [importType, setImportType] = useState<'pdf' | 'apkg' | null>(null);
  const { toast } = useToast();

  // Notes queries and mutations
  const { data: notes = [], isLoading: notesLoading } = useQuery<CourseNote[]>({
    queryKey: [`/api/course-notes?courseId=${courseId}&userId=${userId}`],
    enabled: !!courseId && !!userId,
  });

  const createNoteMutation = useMutation({
    mutationFn: async (noteData: { title: string; content: string }) => {
      const response = await fetch('/api/course-notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...noteData,
          courseId,
          userId,
        }),
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/course-notes?courseId=${courseId}&userId=${userId}`] });
      toast({ title: "Note created successfully" });
    },
  });

  const updateNoteMutation = useMutation({
    mutationFn: async ({ id, ...noteData }: { id: number; title: string; content: string }) => {
      const response = await fetch(`/api/course-notes/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(noteData),
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/course-notes?courseId=${courseId}&userId=${userId}`] });
      setEditingNote(null);
      toast({ title: "Note updated successfully" });
    },
  });

  const deleteNoteMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await fetch(`/api/course-notes/${id}`, {
        method: 'DELETE',
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/course-notes?courseId=${courseId}&userId=${userId}`] });
      toast({ title: "Note deleted successfully" });
    },
  });

  // Flashcards queries and mutations
  const { data: flashcards = [], isLoading: flashcardsLoading } = useQuery<CourseFlashcard[]>({
    queryKey: [`/api/course-flashcards?courseId=${courseId}&userId=${userId}`],
    enabled: !!courseId && !!userId,
  });

  const createFlashcardMutation = useMutation({
    mutationFn: async (flashcardData: { question: string; answer: string; difficulty: number }) => {
      const response = await fetch('/api/course-flashcards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...flashcardData,
          courseId,
          userId,
        }),
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/course-flashcards?courseId=${courseId}&userId=${userId}`] });
      toast({ title: "Flashcard created successfully" });
    },
  });

  const updateFlashcardMutation = useMutation({
    mutationFn: async ({ id, ...flashcardData }: { id: number; question: string; answer: string; difficulty: number }) => {
      const response = await fetch(`/api/course-flashcards/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(flashcardData),
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/course-flashcards?courseId=${courseId}&userId=${userId}`] });
      setEditingFlashcard(null);
      toast({ title: "Flashcard updated successfully" });
    },
  });

  const deleteFlashcardMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await fetch(`/api/course-flashcards/${id}`, {
        method: 'DELETE',
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/course-flashcards?courseId=${courseId}&userId=${userId}`] });
      toast({ title: "Flashcard deleted successfully" });
    },
  });

  // File import handlers
  const handleFileImport = async (file: File, type: 'pdf' | 'apkg') => {
    setIsImporting(true);
    
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('courseId', courseId.toString());
      formData.append('userId', userId);
      formData.append('type', type);

      const endpoint = type === 'pdf' ? '/api/import/pdf-to-notes' : '/api/import/apkg-to-flashcards';
      
      const response = await fetch(endpoint, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Failed to import ${type.toUpperCase()} file`);
      }

      const result = await response.json();
      
      // Refresh relevant data
      if (type === 'pdf') {
        queryClient.invalidateQueries({ queryKey: [`/api/course-notes?courseId=${courseId}&userId=${userId}`] });
        toast({ 
          title: "PDF imported successfully", 
          description: `Created ${result.notesCount || 1} note(s) from PDF content` 
        });
      } else {
        queryClient.invalidateQueries({ queryKey: [`/api/course-flashcards?courseId=${courseId}&userId=${userId}`] });
        toast({ 
          title: "Anki deck imported successfully", 
          description: `Imported ${result.flashcardsCount || 0} flashcard(s)` 
        });
      }
      
      setShowImportDialog(false);
      setImportType(null);
    } catch (error) {
      console.error('Import error:', error);
      toast({ 
        title: "Import failed", 
        description: error instanceof Error ? error.message : "Failed to import file",
        variant: "destructive" 
      });
    } finally {
      setIsImporting(false);
    }
  };

  const FileImportDialog = () => (
    <Dialog open={showImportDialog} onOpenChange={setShowImportDialog}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Import Files</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Button
              variant="outline"
              className="h-24 flex-col space-y-2"
              onClick={() => setImportType('pdf')}
            >
              <FileText className="h-8 w-8 text-red-500" />
              <span className="text-sm">Import PDF</span>
              <span className="text-xs text-gray-500">Convert to notes</span>
            </Button>
            <Button
              variant="outline"
              className="h-24 flex-col space-y-2"
              onClick={() => setImportType('apkg')}
            >
              <Brain className="h-8 w-8 text-blue-500" />
              <span className="text-sm">Import Anki</span>
              <span className="text-xs text-gray-500">APKG deck file</span>
            </Button>
          </div>
          
          {importType && (
            <div className="border-2 border-dashed border-gray-200 rounded-lg p-6 text-center">
              <input
                type="file"
                accept={importType === 'pdf' ? '.pdf' : '.apkg'}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    handleFileImport(file, importType);
                  }
                }}
                className="hidden"
                id="file-input"
              />
              <label htmlFor="file-input" className="cursor-pointer">
                <Upload className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                <p className="text-sm text-gray-600">
                  Click to select {importType === 'pdf' ? 'PDF' : 'APKG'} file
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  {importType === 'pdf' 
                    ? 'PDF content will be converted to course notes' 
                    : 'Anki flashcards will be imported to this course'}
                </p>
              </label>
            </div>
          )}
          
          {isImporting && (
            <div className="text-center py-4">
              <div className="animate-spin h-6 w-6 border-2 border-blue-500 border-t-transparent rounded-full mx-auto mb-2"></div>
              <p className="text-sm text-gray-600">Processing file...</p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );

  const NoteEditor = ({ note, onSave, onCancel }: { 
    note?: CourseNote; 
    onSave: (data: { title: string; content: string }) => void;
    onCancel: () => void;
  }) => {
    const [title, setTitle] = useState(note?.title || '');
    const [content, setContent] = useState(note?.content || '');

    return (
      <div className="space-y-4">
        <Input
          placeholder="Note title..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <Textarea
          placeholder="Write your note here..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={6}
        />
        <div className="flex gap-2">
          <Button onClick={() => onSave({ title, content })} disabled={!title.trim() || !content.trim()}>
            <Save className="h-4 w-4 mr-2" />
            Save
          </Button>
          <Button variant="outline" onClick={onCancel}>
            <X className="h-4 w-4 mr-2" />
            Cancel
          </Button>
        </div>
      </div>
    );
  };

  const FlashcardEditor = ({ flashcard, onSave, onCancel }: { 
    flashcard?: CourseFlashcard; 
    onSave: (data: { question: string; answer: string; difficulty: number }) => void;
    onCancel: () => void;
  }) => {
    const [question, setQuestion] = useState(flashcard?.question || '');
    const [answer, setAnswer] = useState(flashcard?.answer || '');
    const [difficulty, setDifficulty] = useState(flashcard?.difficulty || 1);

    return (
      <div className="space-y-4">
        <div>
          <label className="text-sm font-medium">Question</label>
          <Textarea
            placeholder="Enter the question..."
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            rows={3}
          />
        </div>
        <div>
          <label className="text-sm font-medium">Answer</label>
          <Textarea
            placeholder="Enter the answer..."
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            rows={3}
          />
        </div>
        <div>
          <label className="text-sm font-medium">Difficulty (1-5)</label>
          <Input
            type="number"
            min="1"
            max="5"
            value={difficulty}
            onChange={(e) => setDifficulty(parseInt(e.target.value))}
          />
        </div>
        <div className="flex gap-2">
          <Button onClick={() => onSave({ question, answer, difficulty })} disabled={!question.trim() || !answer.trim()}>
            <Save className="h-4 w-4 mr-2" />
            Save
          </Button>
          <Button variant="outline" onClick={onCancel}>
            <X className="h-4 w-4 mr-2" />
            Cancel
          </Button>
        </div>
      </div>
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <StickyNote className="h-5 w-5" />
          Personal Study Materials
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="notes" className="flex items-center gap-2">
              <StickyNote className="h-4 w-4" />
              Notes ({notes.length})
            </TabsTrigger>
            <TabsTrigger value="flashcards" className="flex items-center gap-2">
              <Brain className="h-4 w-4" />
              Flashcards ({flashcards.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="notes" className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-medium">Course Notes</h3>
              <div className="flex gap-2">
                <Button 
                  size="sm" 
                  variant="outline"
                  onClick={() => setShowImportDialog(true)}
                >
                  <Upload className="h-4 w-4 mr-2" />
                  Import
                </Button>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button size="sm">
                      <Plus className="h-4 w-4 mr-2" />
                      Add Note
                    </Button>
                  </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Create New Note</DialogTitle>
                  </DialogHeader>
                  <NoteEditor
                    onSave={(data) => createNoteMutation.mutate(data)}
                    onCancel={() => {}}
                  />
                </DialogContent>
              </Dialog>
              </div>
            </div>

            {notesLoading ? (
              <div>Loading notes...</div>
            ) : notes.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">
                No notes yet. Create your first note to get started!
              </p>
            ) : (
              <div className="space-y-3">
                {notes.map((note) => (
                  <Card key={note.id}>
                    <CardContent className="p-4">
                      {editingNote?.id === note.id ? (
                        <NoteEditor
                          note={editingNote}
                          onSave={(data) => updateNoteMutation.mutate({ id: note.id, ...data })}
                          onCancel={() => setEditingNote(null)}
                        />
                      ) : (
                        <>
                          <div className="flex justify-between items-start mb-2">
                            <h4 className="font-medium">{note.title}</h4>
                            <div className="flex gap-1">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setEditingNote(note)}
                              >
                                <Edit className="h-4 w-4" />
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
                          <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                            {note.content}
                          </p>
                          <Separator className="my-2" />
                          <p className="text-xs text-muted-foreground">
                            Updated {new Date(note.updatedAt).toLocaleDateString()}
                          </p>
                        </>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="flashcards" className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-medium">Flashcards</h3>
              <div className="flex gap-2">
                {flashcards.length > 0 && (
                  <Button variant="outline" size="sm" onClick={() => setShowFlashcardReview(true)}>
                    <Brain className="h-4 w-4 mr-2" />
                    Review
                  </Button>
                )}
                <Dialog>
                  <DialogTrigger asChild>
                    <Button size="sm">
                      <Plus className="h-4 w-4 mr-2" />
                      Add Flashcard
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Create New Flashcard</DialogTitle>
                    </DialogHeader>
                    <FlashcardEditor
                      onSave={(data) => createFlashcardMutation.mutate(data)}
                      onCancel={() => {}}
                    />
                  </DialogContent>
                </Dialog>
              </div>
            </div>

            {flashcardsLoading ? (
              <div>Loading flashcards...</div>
            ) : flashcards.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">
                No flashcards yet. Create your first flashcard to start studying!
              </p>
            ) : (
              <div className="grid gap-3">
                {flashcards.map((flashcard) => (
                  <Card key={flashcard.id}>
                    <CardContent className="p-4">
                      {editingFlashcard?.id === flashcard.id ? (
                        <FlashcardEditor
                          flashcard={editingFlashcard}
                          onSave={(data) => updateFlashcardMutation.mutate({ id: flashcard.id, ...data })}
                          onCancel={() => setEditingFlashcard(null)}
                        />
                      ) : (
                        <>
                          <div className="flex justify-between items-start mb-3">
                            <Badge variant="outline">
                              Difficulty: {flashcard.difficulty}/5
                            </Badge>
                            <div className="flex gap-1">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setEditingFlashcard(flashcard)}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => deleteFlashcardMutation.mutate(flashcard.id)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                          <div className="space-y-2">
                            <div>
                              <p className="text-sm font-medium text-muted-foreground">Question:</p>
                              <p className="text-sm">{flashcard.question}</p>
                            </div>
                            <div>
                              <p className="text-sm font-medium text-muted-foreground">Answer:</p>
                              <p className="text-sm">{flashcard.answer}</p>
                            </div>
                          </div>
                          <Separator className="my-2" />
                          <div className="flex justify-between text-xs text-muted-foreground">
                            <span>Reviewed {flashcard.reviewCount} times</span>
                            <span>Created {new Date(flashcard.createdAt).toLocaleDateString()}</span>
                          </div>
                        </>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
        <FileImportDialog />
      </CardContent>
    </Card>
  );
}