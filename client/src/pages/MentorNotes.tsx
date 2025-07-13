import React, { useState, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { 
  Upload, 
  FileText, 
  BookOpen, 
  Download, 
  Trash2, 
  Eye, 
  Star, 
  Search,
  Filter,
  Plus,
  Bot,
  Sparkles,
  FileUp,
  Brain,
  Zap,
  BookCheck,
  Target,
  Users,
  TrendingUp,
  Clock,
  Heart,
  Share2,
  MoreHorizontal,
  FileImage,
  FileType,
  File,
  Pen,
  Lightbulb,
  Folder,
  Settings,
  Palette,
  Layers,
  Wand2,
  PenTool,
  Notebook,
  Library,
  Award,
  BookMarked,
  Edit,
  Grid,
  List,
  ChevronLeft,
  ChevronRight,
  Calendar,
  Loader2,
  CheckCircle,
  AlertCircle,
  Tag,
  User,
  MessageSquare,
  SortAsc,
  SortDesc
} from 'lucide-react';
import MentorNotesCanvasSimple from '@/components/MentorNotesCanvasSimple';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { apiRequest } from '@/lib/queryClient';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

interface MentorNote {
  id: number;
  title: string;
  originalFileName: string;
  fileType: string;
  fileSize: number;
  extractedText: string;
  processedContent: any;
  processingStatus: 'pending' | 'processing' | 'completed' | 'failed';
  processingError: string | null;
  isPublic: boolean;
  tags: string[];
  subject: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  language: string;
  viewCount: number;
  downloadCount: number;
  convertedToCoursesCount: number;
  createdAt: string;
  updatedAt: string;
}

interface NotesResponse {
  notes: MentorNote[];
  pagination: {
    page: number;
    limit: number;
    totalCount: number;
    totalPages: number;
  };
}

const MentorNotes: React.FC = () => {
  const [uploadOpen, setUploadOpen] = useState(false);
  const [selectedNote, setSelectedNote] = useState<MentorNote | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterSubject, setFilterSubject] = useState('all');
  const [filterDifficulty, setFilterDifficulty] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [showCanvas, setShowCanvas] = useState(false);
  const [canvasNoteId, setCanvasNoteId] = useState<string | null>(null);
  const [canvasData, setCanvasData] = useState<any>(null);
  const [showAIPanel, setShowAIPanel] = useState(false);
  const [aiGeneratedContent, setAIGeneratedContent] = useState<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch notes
  const { data: notesData, isLoading, error } = useQuery<NotesResponse>({
    queryKey: ['mentor-notes', currentPage, searchTerm, filterSubject, filterDifficulty],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: '12',
        ...(searchTerm && { search: searchTerm }),
        ...(filterSubject && filterSubject !== 'all' && { subject: filterSubject }),
        ...(filterDifficulty && filterDifficulty !== 'all' && { difficulty: filterDifficulty })
      });
      
      const response = await fetch(`/api/mentor-notes?${params}`);
      if (!response.ok) {
        throw new Error('Failed to fetch notes');
      }
      return response.json();
    },
  });

  // Upload mutation
  const uploadMutation = useMutation({
    mutationFn: async (data: { file: File; formData: FormData }) => {
      const response = await fetch('/api/mentor-notes/upload', {
        method: 'POST',
        body: data.formData,
      });
      if (!response.ok) {
        throw new Error('Failed to upload note');
      }
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Sukces!",
        description: "Notatka została przesłana i jest przetwarzana.",
      });
      setUploadOpen(false);
      queryClient.invalidateQueries({ queryKey: ['mentor-notes'] });
    },
    onError: (error) => {
      toast({
        title: "Błąd",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Convert to course mutation
  const convertToCourse = useMutation({
    mutationFn: async (data: { noteId: number; courseData: any }) => {
      return apiRequest(`/api/mentor-notes/${data.noteId}/convert-to-course`, {
        method: 'POST',
        body: data.courseData,
      });
    },
    onSuccess: () => {
      toast({
        title: "Sukces!",
        description: "Notatka została przekonwertowana na kurs!",
      });
      queryClient.invalidateQueries({ queryKey: ['mentor-notes'] });
    },
    onError: (error) => {
      toast({
        title: "Błąd",
        description: "Nie udało się przekonwertować notatki na kurs.",
        variant: "destructive",
      });
    },
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: async (noteId: number) => {
      return apiRequest(`/api/mentor-notes/${noteId}`, {
        method: 'DELETE',
      });
    },
    onSuccess: () => {
      toast({
        title: "Sukces!",
        description: "Notatka została usunięta.",
      });
      queryClient.invalidateQueries({ queryKey: ['mentor-notes'] });
    },
    onError: (error) => {
      toast({
        title: "Błąd",
        description: "Nie udało się usunąć notatki.",
        variant: "destructive",
      });
    },
  });

  const handleFileUpload = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const file = formData.get('file') as File;
    
    if (!file) {
      toast({
        title: "Błąd",
        description: "Wybierz plik do przesłania.",
        variant: "destructive",
      });
      return;
    }

    uploadMutation.mutate({ file, formData });
  };

  const handleConvertToCourse = (note: MentorNote) => {
    if (note.processingStatus !== 'completed') {
      toast({
        title: "Uwaga",
        description: "Notatka jest jeszcze przetwarzana. Spróbuj ponownie później.",
        variant: "destructive",
      });
      return;
    }

    convertToCourse.mutate({
      noteId: note.id,
      courseData: {
        courseTitle: `Kurs: ${note.title}`,
        courseDescription: `Kurs automatycznie wygenerowany z notatki "${note.title}"`,
        generateQuizzes: true,
        generateFlashcards: true,
        sectionsCount: 5,
      }
    });
  };

  // Open Canvas Editor
  const handleOpenCanvas = (noteId: string) => {
    setCanvasNoteId(noteId);
    setShowCanvas(true);
  };

  // Create new empty note for Canvas
  const handleCreateEmptyNote = async () => {
    try {
      const formData = new FormData();
      formData.append('title', `Nowa notatka ${new Date().toLocaleString()}`);
      formData.append('tags', JSON.stringify([]));
      formData.append('isPublic', 'false');
      
      const response = await fetch('/api/mentor-notes', {
        method: 'POST',
        body: formData
      });
      
      if (response.ok) {
        const data = await response.json();
        handleOpenCanvas(data.id);
        queryClient.invalidateQueries({ queryKey: ['mentor-notes'] });
        toast({
          title: "Sukces",
          description: "Utworzono nową notatkę",
        });
      }
    } catch (error) {
      console.error('Error creating empty note:', error);
      toast({
        title: "Błąd",
        description: "Nie udało się utworzyć notatki",
        variant: "destructive"
      });
    }
  };

  // Save Canvas data
  const handleSaveCanvas = async (canvasData: any) => {
    if (!canvasNoteId) return;
    
    try {
      const response = await apiRequest(`/api/mentor-notes/${canvasNoteId}/pages`, {
        method: 'POST',
        body: JSON.stringify({
          pageNumber: 1,
          canvasData,
          textBlocks: [],
          metadata: {}
        })
      });
      
      if (response.ok) {
        toast({
          title: "Zapisano",
          description: "Notatka została zapisana",
        });
      }
    } catch (error) {
      console.error('Error saving canvas:', error);
      toast({
        title: "Błąd",
        description: "Nie udało się zapisać notatki",
        variant: "destructive"
      });
    }
  };

  // Handle AI Suggestion
  const handleAISuggestion = async (selectedText: string) => {
    if (!canvasNoteId) return;
    
    try {
      const response = await apiRequest(`/api/mentor-notes/${canvasNoteId}/ai-generate`, {
        method: 'POST',
        body: JSON.stringify({
          contentType: 'flashcard',
          prompt: `Wygeneruj fiszki z tego tekstu: ${selectedText}`,
          pageId: null
        })
      });
      
      if (response.ok) {
        const data = await response.json();
        setAIGeneratedContent(data);
        setShowAIPanel(true);
        toast({
          title: "AI Sugestie",
          description: "Wygenerowano treści AI",
        });
      }
    } catch (error) {
      console.error('Error generating AI content:', error);
      toast({
        title: "Błąd",
        description: "Nie udało się wygenerować treści AI",
        variant: "destructive"
      });
    }
  };

  const getFileIcon = (fileType: string | null) => {
    if (!fileType) return <File className="w-4 h-4 text-gray-500" />;
    if (fileType.includes('pdf')) return <FileText className="w-4 h-4 text-red-500" />;
    if (fileType.includes('image')) return <FileImage className="w-4 h-4 text-blue-500" />;
    if (fileType.includes('document')) return <FileType className="w-4 h-4 text-blue-700" />;
    if (fileType.includes('text')) return <File className="w-4 h-4 text-gray-500" />;
    return <File className="w-4 h-4 text-gray-500" />;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'processing': return 'bg-yellow-100 text-yellow-800';
      case 'failed': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'completed': return 'Gotowe';
      case 'processing': return 'Przetwarzanie';
      case 'failed': return 'Błąd';
      default: return 'Oczekuje';
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner': return 'bg-green-100 text-green-800';
      case 'intermediate': return 'bg-yellow-100 text-yellow-800';
      case 'advanced': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Ładowanie notatek...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="p-3 bg-gradient-to-br from-purple-500 to-blue-500 rounded-full">
              <Brain className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
              Mentor Notes
            </h1>
          </div>
          <p className="text-xl text-gray-600 mb-6">
            Zamień swoje notatki w inteligentne kursy z pomocą AI
          </p>
          
          {/* Action Buttons */}
          <div className="flex items-center justify-center gap-4 mb-8">
            <Dialog open={uploadOpen} onOpenChange={setUploadOpen}>
              <DialogTrigger asChild>
                <Button size="lg" className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700">
                  <Upload className="w-5 h-5 mr-2" />
                  Prześlij Notatki
                </Button>
              </DialogTrigger>
              
            <Button 
              size="lg" 
              onClick={handleCreateEmptyNote}
              className="bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-700 hover:to-cyan-700"
            >
              <PenTool className="w-5 h-5 mr-2" />
              Utwórz Notatkę Canvas
            </Button>
              <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <FileUp className="w-5 h-5" />
                    Prześlij Notatki
                  </DialogTitle>
                  <DialogDescription>
                    Prześlij swoje notatki w formacie PDF, Word, TXT lub zdjęcia. AI automatycznie przeanalizuje treść i przygotuje materiały do nauki.
                  </DialogDescription>
                </DialogHeader>
                
                <form onSubmit={handleFileUpload} className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="file">Plik notatki</Label>
                    <Input
                      id="file"
                      name="file"
                      type="file"
                      accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png,.gif"
                      ref={fileInputRef}
                      required
                    />
                    <p className="text-sm text-gray-500">
                      Obsługiwane formaty: PDF, Word, TXT, JPG, PNG (max 50MB)
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="title">Tytuł</Label>
                    <Input
                      id="title"
                      name="title"
                      placeholder="Np. Notatki z biologii - komórka"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="subject">Przedmiot</Label>
                      <Input
                        id="subject"
                        name="subject"
                        placeholder="Np. Biologia"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="difficulty">Poziom trudności</Label>
                      <Select name="difficulty" defaultValue="intermediate">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="beginner">Początkujący</SelectItem>
                          <SelectItem value="intermediate">Średniozaawansowany</SelectItem>
                          <SelectItem value="advanced">Zaawansowany</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="tags">Tagi (oddzielone przecinkami)</Label>
                    <Input
                      id="tags"
                      name="tags"
                      placeholder="Np. biologia, komórka, mikroskopia"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="language">Język</Label>
                    <Select name="language" defaultValue="pl">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pl">Polski</SelectItem>
                        <SelectItem value="en">Angielski</SelectItem>
                        <SelectItem value="de">Niemiecki</SelectItem>
                        <SelectItem value="fr">Francuski</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex items-center justify-between">
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => setUploadOpen(false)}
                    >
                      Anuluj
                    </Button>
                    <Button 
                      type="submit" 
                      disabled={uploadMutation.isPending}
                      className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
                    >
                      {uploadMutation.isPending ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                          Przesyłanie...
                        </>
                      ) : (
                        <>
                          <Upload className="w-4 h-4 mr-2" />
                          Prześlij
                        </>
                      )}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Szukaj notatek..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Select value={filterSubject} onValueChange={setFilterSubject}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Wszystkie przedmioty" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Wszystkie przedmioty</SelectItem>
                  <SelectItem value="matematyka">Matematyka</SelectItem>
                  <SelectItem value="fizyka">Fizyka</SelectItem>
                  <SelectItem value="chemia">Chemia</SelectItem>
                  <SelectItem value="biologia">Biologia</SelectItem>
                  <SelectItem value="historia">Historia</SelectItem>
                  <SelectItem value="geografia">Geografia</SelectItem>
                </SelectContent>
              </Select>
              <Select value={filterDifficulty} onValueChange={setFilterDifficulty}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Wszystkie poziomy" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Wszystkie poziomy</SelectItem>
                  <SelectItem value="beginner">Początkujący</SelectItem>
                  <SelectItem value="intermediate">Średniozaawansowany</SelectItem>
                  <SelectItem value="advanced">Zaawansowany</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Notes Grid */}
        {notesData?.notes && notesData.notes.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {notesData.notes.map((note) => (
              <Card key={note.id} className="group hover:shadow-lg transition-shadow duration-300">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      {getFileIcon(note.fileType)}
                      <div className="flex-1 min-w-0">
                        <CardTitle className="text-lg font-semibold truncate">
                          {note.title}
                        </CardTitle>
                        <CardDescription className="text-sm text-gray-500">
                          {note.originalFileName}
                        </CardDescription>
                      </div>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => setSelectedNote(note)}>
                          <Eye className="w-4 h-4 mr-2" />
                          Podgląd
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleOpenCanvas(note.id.toString())}>
                          <PenTool className="w-4 h-4 mr-2" />
                          Edytuj Canvas
                        </DropdownMenuItem>
                        {note.processingStatus === 'completed' && (
                          <DropdownMenuItem onClick={() => handleConvertToCourse(note)}>
                            <BookOpen className="w-4 h-4 mr-2" />
                            Zamień na kurs
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuItem 
                          onClick={() => deleteMutation.mutate(note.id)}
                          className="text-red-600"
                        >
                          <Trash2 className="w-4 h-4 mr-2" />
                          Usuń
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </CardHeader>
                
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Badge className={cn("text-xs", getStatusColor(note.processingStatus))}>
                      {getStatusText(note.processingStatus)}
                    </Badge>
                    <span className="text-xs text-gray-500">
                      {formatFileSize(note.fileSize)}
                    </span>
                  </div>

                  {note.subject && (
                    <Badge variant="secondary" className="text-xs">
                      {note.subject}
                    </Badge>
                  )}

                  {note.difficulty && (
                    <Badge className={cn("text-xs", getDifficultyColor(note.difficulty))}>
                      {note.difficulty === 'beginner' ? 'Początkujący' :
                       note.difficulty === 'intermediate' ? 'Średniozaawansowany' : 'Zaawansowany'}
                    </Badge>
                  )}

                  <div className="flex items-center gap-4 text-xs text-gray-500">
                    <div className="flex items-center gap-1">
                      <Eye className="w-3 h-3" />
                      {note.viewCount}
                    </div>
                    <div className="flex items-center gap-1">
                      <BookOpen className="w-3 h-3" />
                      {note.convertedToCoursesCount}
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button 
                      size="sm" 
                      variant="outline" 
                      onClick={() => setSelectedNote(note)}
                      className="flex-1"
                    >
                      <Eye className="w-4 h-4 mr-2" />
                      Podgląd
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      onClick={() => handleOpenCanvas(note.id.toString())}
                      className="flex-1 bg-gradient-to-r from-emerald-50 to-cyan-50 hover:from-emerald-100 hover:to-cyan-100 border-emerald-200 text-emerald-700"
                    >
                      <PenTool className="w-4 h-4 mr-2" />
                      Canvas
                    </Button>
                    {note.processingStatus === 'completed' && (
                      <Button 
                        size="sm" 
                        onClick={() => handleConvertToCourse(note)}
                        className="flex-1 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
                        disabled={convertToCourse.isPending}
                      >
                        {convertToCourse.isPending ? (
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                        ) : (
                          <>
                            <Zap className="w-4 h-4 mr-2" />
                            Zamień
                          </>
                        )}
                      </Button>
                    )}
                  </div>

                  <div className="text-xs text-gray-500">
                    {format(new Date(note.createdAt), 'dd.MM.yyyy HH:mm')}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="p-6 bg-white rounded-lg shadow-sm max-w-md mx-auto">
              <Brain className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Brak notatek
              </h3>
              <p className="text-gray-600 mb-4">
                Prześlij swoje pierwsze notatki i pozwól AI przekształcić je w interaktywne kursy.
              </p>
              <Button 
                onClick={() => setUploadOpen(true)}
                className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
              >
                <Upload className="w-4 h-4 mr-2" />
                Prześlij Notatki
              </Button>
            </div>
          </div>
        )}

        {/* Pagination */}
        {notesData?.pagination && notesData.pagination.totalPages > 1 && (
          <div className="flex justify-center mt-8">
            <div className="flex gap-2">
              {Array.from({ length: notesData.pagination.totalPages }, (_, i) => i + 1).map((page) => (
                <Button
                  key={page}
                  variant={page === currentPage ? "default" : "outline"}
                  size="sm"
                  onClick={() => setCurrentPage(page)}
                >
                  {page}
                </Button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Note Preview Dialog */}
      {selectedNote && (
        <Dialog open={!!selectedNote} onOpenChange={() => setSelectedNote(null)}>
          <DialogContent className="sm:max-w-[800px] max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                {getFileIcon(selectedNote.fileType)}
                {selectedNote.title}
              </DialogTitle>
              <DialogDescription>
                {selectedNote.originalFileName} • {formatFileSize(selectedNote.fileSize)}
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <Badge className={cn("text-xs", getStatusColor(selectedNote.processingStatus))}>
                  {getStatusText(selectedNote.processingStatus)}
                </Badge>
                {selectedNote.subject && (
                  <Badge variant="secondary">{selectedNote.subject}</Badge>
                )}
                {selectedNote.difficulty && (
                  <Badge className={cn("text-xs", getDifficultyColor(selectedNote.difficulty))}>
                    {selectedNote.difficulty === 'beginner' ? 'Początkujący' :
                     selectedNote.difficulty === 'intermediate' ? 'Średniozaawansowany' : 'Zaawansowany'}
                  </Badge>
                )}
              </div>

              {selectedNote.tags && selectedNote.tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {selectedNote.tags.map((tag, index) => (
                    <Badge key={index} variant="outline" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                </div>
              )}

              {selectedNote.extractedText && (
                <div className="space-y-2">
                  <h4 className="font-semibold">Wyciągnięty tekst:</h4>
                  <div className="bg-gray-50 p-4 rounded-lg max-h-60 overflow-y-auto">
                    <p className="text-sm text-gray-700 whitespace-pre-wrap">
                      {selectedNote.extractedText.substring(0, 1000)}
                      {selectedNote.extractedText.length > 1000 && '...'}
                    </p>
                  </div>
                </div>
              )}

              {selectedNote.processingStatus === 'completed' && selectedNote.processedContent && (
                <div className="space-y-4">
                  <h4 className="font-semibold">Przetworzona treść:</h4>
                  
                  {/* Sekcje */}
                  {selectedNote.processedContent.sections && (
                    <div className="space-y-3">
                      <h5 className="font-medium text-sm">Sekcje kursu:</h5>
                      {selectedNote.processedContent.sections.map((section: any, index: number) => (
                        <div key={index} className="border-l-4 border-blue-500 pl-4">
                          <h6 className="font-medium">{section.title}</h6>
                          <p className="text-sm text-gray-600">{section.summary}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Fiszki */}
                  {selectedNote.processedContent.flashcards && (
                    <div className="space-y-2">
                      <h5 className="font-medium text-sm">Fiszki ({selectedNote.processedContent.flashcards.length}):</h5>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {selectedNote.processedContent.flashcards.slice(0, 4).map((card: any, index: number) => (
                          <div key={index} className="bg-purple-50 p-3 rounded-lg">
                            <p className="text-sm font-medium">{card.question}</p>
                            <p className="text-xs text-gray-600">{card.answer}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Pytania quizowe */}
                  {selectedNote.processedContent.quizQuestions && (
                    <div className="space-y-2">
                      <h5 className="font-medium text-sm">Pytania quizowe ({selectedNote.processedContent.quizQuestions.length}):</h5>
                      <div className="space-y-2">
                        {selectedNote.processedContent.quizQuestions.slice(0, 3).map((question: any, index: number) => (
                          <div key={index} className="bg-green-50 p-3 rounded-lg">
                            <p className="text-sm font-medium">{question.question}</p>
                            <div className="mt-1 space-y-1">
                              {question.options?.map((option: string, optIndex: number) => (
                                <p key={optIndex} className={cn(
                                  "text-xs",
                                  optIndex === question.correctAnswer ? "text-green-700 font-medium" : "text-gray-600"
                                )}>
                                  {String.fromCharCode(65 + optIndex)}. {option}
                                </p>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {selectedNote.processingStatus === 'failed' && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <h4 className="font-semibold text-red-800">Błąd przetwarzania:</h4>
                  <p className="text-sm text-red-700">{selectedNote.processingError}</p>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-4">
                <Button variant="outline" onClick={() => setSelectedNote(null)}>
                  Zamknij
                </Button>
                {selectedNote.processingStatus === 'completed' && (
                  <Button 
                    onClick={() => handleConvertToCourse(selectedNote)}
                    disabled={convertToCourse.isPending}
                    className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
                  >
                    {convertToCourse.isPending ? (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                    ) : (
                      <Zap className="w-4 h-4 mr-2" />
                    )}
                    Zamień na kurs
                  </Button>
                )}
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Canvas Editor Modal */}
      {showCanvas && canvasNoteId && (
        <Dialog open={showCanvas} onOpenChange={setShowCanvas}>
          <DialogContent className="max-w-[95vw] max-h-[95vh] w-full h-full p-0">
            <div className="h-full w-full">
              <MentorNotesCanvasSimple
                noteId={canvasNoteId}
                initialCanvasData={canvasData}
                onSave={handleSaveCanvas}
                onAISuggestion={handleAISuggestion}
                readOnly={false}
              />
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* AI Generated Content Panel */}
      {showAIPanel && aiGeneratedContent && (
        <Dialog open={showAIPanel} onOpenChange={setShowAIPanel}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Wand2 className="w-5 h-5 text-purple-600" />
                AI Wygenerowane Treści
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="bg-gradient-to-r from-purple-50 to-blue-50 p-4 rounded-lg">
                <h3 className="font-semibold text-purple-800 mb-2">Typ treści: {aiGeneratedContent.contentType}</h3>
                <div className="space-y-2">
                  {aiGeneratedContent.content.flashcards && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {aiGeneratedContent.content.flashcards.map((card: any, index: number) => (
                        <div key={index} className="bg-white p-3 rounded-lg shadow-sm">
                          <p className="font-medium text-sm">{card.question}</p>
                          <p className="text-xs text-gray-600 mt-1">{card.answer}</p>
                        </div>
                      ))}
                    </div>
                  )}
                  {aiGeneratedContent.content.questions && (
                    <div className="space-y-2">
                      {aiGeneratedContent.content.questions.map((question: any, index: number) => (
                        <div key={index} className="bg-white p-3 rounded-lg shadow-sm">
                          <p className="font-medium text-sm">{question.question}</p>
                          <div className="mt-1 space-y-1">
                            {question.options?.map((option: string, optIndex: number) => (
                              <p key={optIndex} className={cn(
                                "text-xs",
                                optIndex === question.correct ? "text-green-700 font-medium" : "text-gray-600"
                              )}>
                                {String.fromCharCode(65 + optIndex)}. {option}
                              </p>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  {aiGeneratedContent.content.summary && (
                    <div className="bg-white p-4 rounded-lg shadow-sm">
                      <p className="text-sm">{aiGeneratedContent.content.summary}</p>
                    </div>
                  )}
                </div>
              </div>
              <div className="flex items-center justify-between text-sm text-gray-500">
                <span>Tokeny użyte: {aiGeneratedContent.tokensUsed}</span>
                <span>Model: {aiGeneratedContent.model || 'gpt-4'}</span>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

export default MentorNotes;