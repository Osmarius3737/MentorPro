import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  BookOpen, 
  Plus, 
  FileText, 
  Clock, 
  Target, 
  Heart, 
  Brain,
  Lightbulb,
  TrendingUp,
  Calendar,
  Users,
  Bookmark,
  Edit3,
  ChevronRight,
  Sparkles
} from 'lucide-react';

interface Notebook {
  id: number;
  title: string;
  description: string;
  colorTheme: string;
  tags: string[];
  totalPages: number;
  completedPages: number;
  timeSpent: number;
  createdAt: string;
  sections?: NotebookSection[];
}

interface NotebookSection {
  id: number;
  title: string;
  description: string;
  color: string;
  orderIndex: number;
  pages: NotePage[];
}

interface NotePage {
  id: number;
  title: string;
  content: any;
  wordCount: number;
  isCompleted: boolean;
  orderIndex: number;
  lastOpened: string;
}

interface LearningReflection {
  id: number;
  reflectionType: string;
  title: string;
  content: string;
  mood: string;
  timeSpent: number;
  tags: string[];
  createdAt: string;
  pageTitle?: string;
}

export default function MentorNote() {
  const [selectedNotebook, setSelectedNotebook] = useState<Notebook | null>(null);
  const [selectedPage, setSelectedPage] = useState<NotePage | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [createType, setCreateType] = useState<'notebook' | 'section' | 'page' | 'reflection'>('notebook');
  const queryClient = useQueryClient();

  // Fetch notebooks
  const { data: notebooks = [], isLoading } = useQuery({
    queryKey: ['/api/notebooks'],
    queryFn: async () => {
      const response = await fetch('/api/notebooks');
      if (!response.ok) throw new Error('Failed to fetch notebooks');
      return response.json();
    }
  });

  // Fetch specific notebook with sections and pages
  const { data: notebookDetails } = useQuery({
    queryKey: ['/api/notebooks', selectedNotebook?.id],
    queryFn: async () => {
      if (!selectedNotebook) return null;
      const response = await fetch(`/api/notebooks/${selectedNotebook.id}`);
      if (!response.ok) throw new Error('Failed to fetch notebook details');
      return response.json();
    },
    enabled: !!selectedNotebook
  });

  // Fetch reflections for selected notebook
  const { data: reflections = [] } = useQuery({
    queryKey: ['/api/notebooks', selectedNotebook?.id, 'reflections'],
    queryFn: async () => {
      if (!selectedNotebook) return [];
      const response = await fetch(`/api/notebooks/${selectedNotebook.id}/reflections`);
      if (!response.ok) throw new Error('Failed to fetch reflections');
      return response.json();
    },
    enabled: !!selectedNotebook
  });

  // Create notebook mutation
  const createNotebookMutation = useMutation({
    mutationFn: async (data: { title: string; description: string; colorTheme: string; tags: string[] }) => {
      const response = await fetch('/api/notebooks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (!response.ok) throw new Error('Failed to create notebook');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/notebooks'] });
      setIsCreating(false);
    }
  });

  // Create reflection mutation
  const createReflectionMutation = useMutation({
    mutationFn: async (data: { title: string; content: string; reflectionType: string; mood: string; tags: string[] }) => {
      if (!selectedNotebook) throw new Error('No notebook selected');
      const response = await fetch(`/api/notebooks/${selectedNotebook.id}/reflections`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (!response.ok) throw new Error('Failed to create reflection');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/notebooks', selectedNotebook?.id, 'reflections'] });
      setIsCreating(false);
    }
  });

  const getColorClass = (color: string) => {
    const colorMap: Record<string, string> = {
      blue: 'bg-blue-100 border-blue-300',
      green: 'bg-green-100 border-green-300',
      purple: 'bg-purple-100 border-purple-300',
      red: 'bg-red-100 border-red-300',
      orange: 'bg-orange-100 border-orange-300',
      yellow: 'bg-yellow-100 border-yellow-300'
    };
    return colorMap[color] || 'bg-gray-100 border-gray-300';
  };

  const getMoodEmoji = (mood: string) => {
    const moodMap: Record<string, string> = {
      happy: '😊',
      confident: '😤',
      frustrated: '😤',
      confused: '😕',
      excited: '🤩',
      calm: '😌'
    };
    return moodMap[mood] || '📝';
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your notebooks...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <BookOpen className="h-8 w-8 text-blue-600" />
            Mentor Note
          </h1>
          <p className="text-gray-600 mt-2">Your personal knowledge base and learning journal</p>
        </div>
        
        <Dialog open={isCreating} onOpenChange={setIsCreating}>
          <DialogTrigger asChild>
            <Button className="bg-blue-600 hover:bg-blue-700">
              <Plus className="h-4 w-4 mr-2" />
              Create New
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Create New {createType}</DialogTitle>
            </DialogHeader>
            <CreateItemForm 
              type={createType} 
              onSubmit={(data) => {
                if (createType === 'notebook') {
                  createNotebookMutation.mutate(data);
                } else if (createType === 'reflection') {
                  createReflectionMutation.mutate(data);
                }
              }}
              onTypeChange={setCreateType}
            />
          </DialogContent>
        </Dialog>
      </div>

      {notebooks.length === 0 ? (
        <EmptyState onCreateNotebook={() => setIsCreating(true)} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Notebooks Sidebar */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bookmark className="h-5 w-5" />
                  My Notebooks
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {notebooks.map((notebook: Notebook) => (
                  <div
                    key={notebook.id}
                    className={`p-3 rounded-lg border cursor-pointer transition-all ${
                      selectedNotebook?.id === notebook.id
                        ? getColorClass(notebook.colorTheme)
                        : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                    }`}
                    onClick={() => setSelectedNotebook(notebook)}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="font-medium text-gray-900">{notebook.title}</h3>
                        <p className="text-sm text-gray-600 mt-1">{notebook.description}</p>
                        
                        <div className="flex items-center gap-4 mt-3 text-xs text-gray-500">
                          <span className="flex items-center gap-1">
                            <FileText className="h-3 w-3" />
                            {notebook.totalPages} pages
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {Math.floor(notebook.timeSpent / 60)}h {notebook.timeSpent % 60}m
                          </span>
                        </div>
                        
                        {notebook.totalPages > 0 && (
                          <div className="mt-2">
                            <Progress 
                              value={(notebook.completedPages / notebook.totalPages) * 100} 
                              className="h-2"
                            />
                            <p className="text-xs text-gray-500 mt-1">
                              {notebook.completedPages}/{notebook.totalPages} completed
                            </p>
                          </div>
                        )}
                        
                        <div className="flex flex-wrap gap-1 mt-2">
                          {notebook.tags.slice(0, 2).map((tag) => (
                            <Badge key={tag} variant="secondary" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                          {notebook.tags.length > 2 && (
                            <Badge variant="secondary" className="text-xs">
                              +{notebook.tags.length - 2}
                            </Badge>
                          )}
                        </div>
                      </div>
                      <ChevronRight className="h-4 w-4 text-gray-400" />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-2">
            {selectedNotebook ? (
              <NotebookView 
                notebook={selectedNotebook}
                notebookDetails={notebookDetails}
                reflections={reflections}
                onCreateReflection={() => {
                  setCreateType('reflection');
                  setIsCreating(true);
                }}
              />
            ) : (
              <Card className="h-64 flex items-center justify-center">
                <div className="text-center text-gray-500">
                  <BookOpen className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p>Select a notebook to view its contents</p>
                </div>
              </Card>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function EmptyState({ onCreateNotebook }: { onCreateNotebook: () => void }) {
  return (
    <Card className="text-center py-16">
      <CardContent>
        <div className="max-w-md mx-auto">
          <BookOpen className="h-16 w-16 text-gray-300 mx-auto mb-6" />
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Welcome to Mentor Note!</h2>
          <p className="text-gray-600 mb-8">
            Create your first notebook to start organizing your learning journey. 
            Take notes, track progress, and reflect on your studies.
          </p>
          <Button onClick={onCreateNotebook} className="bg-blue-600 hover:bg-blue-700">
            <Plus className="h-4 w-4 mr-2" />
            Create Your First Notebook
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function NotebookView({ 
  notebook, 
  notebookDetails, 
  reflections, 
  onCreateReflection 
}: { 
  notebook: Notebook;
  notebookDetails: any;
  reflections: LearningReflection[];
  onCreateReflection: () => void;
}) {
  return (
    <Tabs defaultValue="overview" className="w-full">
      <TabsList className="grid w-full grid-cols-4">
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="notes">Notes</TabsTrigger>
        <TabsTrigger value="reflections">Reflections</TabsTrigger>
        <TabsTrigger value="stats">Progress</TabsTrigger>
      </TabsList>

      <TabsContent value="overview" className="mt-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <div className={`w-4 h-4 rounded ${notebook.colorTheme === 'green' ? 'bg-green-500' : 'bg-blue-500'}`}></div>
              {notebook.title}
            </CardTitle>
            <p className="text-gray-600">{notebook.description}</p>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="bg-blue-50 p-4 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <FileText className="h-5 w-5 text-blue-600" />
                  <span className="font-medium">Total Pages</span>
                </div>
                <p className="text-2xl font-bold text-blue-600">{notebook.totalPages}</p>
              </div>
              
              <div className="bg-green-50 p-4 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <Target className="h-5 w-5 text-green-600" />
                  <span className="font-medium">Completed</span>
                </div>
                <p className="text-2xl font-bold text-green-600">{notebook.completedPages}</p>
              </div>
              
              <div className="bg-purple-50 p-4 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <Clock className="h-5 w-5 text-purple-600" />
                  <span className="font-medium">Time Spent</span>
                </div>
                <p className="text-2xl font-bold text-purple-600">
                  {Math.floor(notebook.timeSpent / 60)}h {notebook.timeSpent % 60}m
                </p>
              </div>
            </div>

            {notebookDetails?.sections && (
              <div>
                <h3 className="font-semibold mb-4">Sections</h3>
                <div className="space-y-3">
                  {notebookDetails.sections.map((section: any) => (
                    <div key={section.id} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium">{section.title}</h4>
                          <p className="text-sm text-gray-600">{section.description}</p>
                        </div>
                        <Badge variant="outline">
                          {section.pages?.filter((p: any) => p.id).length || 0} pages
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="notes" className="mt-6">
        <Card>
          <CardHeader>
            <CardTitle>Notes & Pages</CardTitle>
          </CardHeader>
          <CardContent>
            {notebookDetails?.sections ? (
              <div className="space-y-6">
                {notebookDetails.sections.map((section: any) => (
                  <div key={section.id}>
                    <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
                      <div className={`w-3 h-3 rounded bg-${section.color}-500`}></div>
                      {section.title}
                    </h3>
                    <div className="grid gap-3 ml-5">
                      {section.pages?.filter((p: any) => p.id).map((page: any) => (
                        <div key={page.id} className="border rounded-lg p-4 hover:bg-gray-50 cursor-pointer">
                          <div className="flex items-center justify-between">
                            <div>
                              <h4 className="font-medium">{page.title}</h4>
                              <div className="flex items-center gap-4 mt-1 text-sm text-gray-500">
                                <span>{page.word_count} words</span>
                                {page.is_completed && (
                                  <Badge variant="secondary" className="text-xs">Completed</Badge>
                                )}
                              </div>
                            </div>
                            <ChevronRight className="h-4 w-4 text-gray-400" />
                          </div>
                        </div>
                      )) || (
                        <p className="text-gray-500 italic">No pages in this section yet</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500">No sections found in this notebook</p>
            )}
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="reflections" className="mt-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Learning Reflections</CardTitle>
            <Button onClick={onCreateReflection} variant="outline" size="sm">
              <Plus className="h-4 w-4 mr-2" />
              Add Reflection
            </Button>
          </CardHeader>
          <CardContent>
            {reflections.length > 0 ? (
              <div className="space-y-4">
                {reflections.map((reflection) => (
                  <div key={reflection.id} className="border rounded-lg p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-lg">{getMoodEmoji(reflection.mood)}</span>
                          <h4 className="font-medium">{reflection.title}</h4>
                          <Badge variant="outline" className="text-xs">
                            {reflection.reflectionType}
                          </Badge>
                        </div>
                        <p className="text-gray-700 mb-3">{reflection.content}</p>
                        <div className="flex items-center gap-4 text-sm text-gray-500">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {new Date(reflection.createdAt).toLocaleDateString()}
                          </span>
                          {reflection.timeSpent && (
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {reflection.timeSpent} min
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap gap-1 mt-2">
                          {reflection.tags.map((tag) => (
                            <Badge key={tag} variant="secondary" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Heart className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 mb-4">No reflections yet</p>
                <Button onClick={onCreateReflection} variant="outline">
                  <Plus className="h-4 w-4 mr-2" />
                  Create Your First Reflection
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="stats" className="mt-6">
        <div className="grid gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Learning Progress
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between mb-2">
                    <span>Overall Completion</span>
                    <span className="font-medium">
                      {notebook.totalPages > 0 ? Math.round((notebook.completedPages / notebook.totalPages) * 100) : 0}%
                    </span>
                  </div>
                  <Progress value={notebook.totalPages > 0 ? (notebook.completedPages / notebook.totalPages) * 100 : 0} />
                </div>
                
                <div className="grid grid-cols-2 gap-4 mt-6">
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <Brain className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                    <p className="text-2xl font-bold text-blue-600">{reflections.length}</p>
                    <p className="text-sm text-gray-600">Reflections</p>
                  </div>
                  
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <Sparkles className="h-8 w-8 text-green-600 mx-auto mb-2" />
                    <p className="text-2xl font-bold text-green-600">
                      {reflections.filter(r => r.mood === 'confident' || r.mood === 'happy').length}
                    </p>
                    <p className="text-sm text-gray-600">Positive Sessions</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </TabsContent>
    </Tabs>
  );
}

function CreateItemForm({ 
  type, 
  onSubmit, 
  onTypeChange 
}: { 
  type: string;
  onSubmit: (data: any) => void;
  onTypeChange: (type: 'notebook' | 'section' | 'page' | 'reflection') => void;
}) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    colorTheme: 'blue',
    tags: '',
    content: '',
    reflectionType: 'general',
    mood: 'calm'
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const submitData = {
      ...formData,
      tags: formData.tags.split(',').map(tag => tag.trim()).filter(Boolean)
    };
    
    onSubmit(submitData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label>Type</Label>
        <Select value={type} onValueChange={(value: any) => onTypeChange(value)}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="notebook">Notebook</SelectItem>
            <SelectItem value="reflection">Learning Reflection</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label>Title</Label>
        <Input
          value={formData.title}
          onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
          placeholder={type === 'notebook' ? 'My Study Notebook' : 'Today\'s Learning Session'}
          required
        />
      </div>

      {type === 'notebook' ? (
        <>
          <div>
            <Label>Description</Label>
            <Textarea
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              placeholder="What will you learn in this notebook?"
            />
          </div>
          
          <div>
            <Label>Color Theme</Label>
            <Select value={formData.colorTheme} onValueChange={(value) => setFormData(prev => ({ ...prev, colorTheme: value }))}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="blue">Blue</SelectItem>
                <SelectItem value="green">Green</SelectItem>
                <SelectItem value="purple">Purple</SelectItem>
                <SelectItem value="red">Red</SelectItem>
                <SelectItem value="orange">Orange</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div>
            <Label>Tags (comma separated)</Label>
            <Input
              value={formData.tags}
              onChange={(e) => setFormData(prev => ({ ...prev, tags: e.target.value }))}
              placeholder="biology, study, science"
            />
          </div>
        </>
      ) : (
        <>
          <div>
            <Label>Reflection Type</Label>
            <Select value={formData.reflectionType} onValueChange={(value) => setFormData(prev => ({ ...prev, reflectionType: value }))}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="general">General</SelectItem>
                <SelectItem value="struggle">Struggle</SelectItem>
                <SelectItem value="success">Success</SelectItem>
                <SelectItem value="question">Question</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div>
            <Label>Mood</Label>
            <Select value={formData.mood} onValueChange={(value) => setFormData(prev => ({ ...prev, mood: value }))}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="happy">😊 Happy</SelectItem>
                <SelectItem value="confident">😤 Confident</SelectItem>
                <SelectItem value="frustrated">😤 Frustrated</SelectItem>
                <SelectItem value="confused">😕 Confused</SelectItem>
                <SelectItem value="excited">🤩 Excited</SelectItem>
                <SelectItem value="calm">😌 Calm</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div>
            <Label>Content</Label>
            <Textarea
              value={formData.content}
              onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
              placeholder="What did you learn today? What challenges did you face? What insights did you gain?"
              className="min-h-[100px]"
              required
            />
          </div>
          
          <div>
            <Label>Tags (comma separated)</Label>
            <Input
              value={formData.tags}
              onChange={(e) => setFormData(prev => ({ ...prev, tags: e.target.value }))}
              placeholder="cell-biology, membrane, study-session"
            />
          </div>
        </>
      )}

      <Button type="submit" className="w-full">
        Create {type.charAt(0).toUpperCase() + type.slice(1)}
      </Button>
    </form>
  );
}