import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  BookOpen, 
  Plus, 
  FileText, 
  Clock, 
  Target, 
  ChevronRight,
  Heart,
  Smile,
  Meh,
  Frown,
  Calendar,
  TrendingUp,
  Award,
  BookMarked,
  Sparkles,
  Loader2
} from 'lucide-react';

interface Notebook {
  id: number;
  userId: string;
  courseId?: number;
  title: string;
  description?: string;
  coverImage?: string;
  colorTheme: string;
  tags: string[];
  totalPages: string;
  completedPages: string;
  timeSpent: number;
  isArchived: boolean;
  createdAt: string;
  updatedAt: string;
}

interface LearningReflection {
  id: number;
  notebookId: number;
  userId: string;
  content: string;
  mood: 'excited' | 'confident' | 'neutral' | 'confused' | 'frustrated';
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

// Helper function to get color values for styling
function getColorValue(color: string): string {
  const colorMap: Record<string, string> = {
    blue: '#3b82f6',
    green: '#10b981',
    purple: '#8b5cf6',
    red: '#ef4444',
    orange: '#f59e0b'
  };
  return colorMap[color] || colorMap.blue;
}

// Helper function to get mood emoji
function getMoodEmoji(mood: string): string {
  const moodMap: Record<string, string> = {
    excited: '🤩',
    confident: '😊',
    neutral: '😐',
    confused: '🤔',
    frustrated: '😤'
  };
  return moodMap[mood] || '😐';
}

export default function MentorNote() {
  const [selectedNotebook, setSelectedNotebook] = useState<Notebook | null>(null);
  const [isCreatingNotebook, setIsCreatingNotebook] = useState(false);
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
      setIsCreatingNotebook(false);
    }
  });

  if (isLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 max-w-7xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 flex items-center">
            <BookMarked className="w-8 h-8 mr-3 text-primary" />
            Mentor Notes
          </h1>
          <p className="text-slate-600 mt-2">Organize your learning journey with intelligent note-taking</p>
        </div>
        <Button 
          onClick={() => setIsCreatingNotebook(true)}
          className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
        >
          <Plus className="w-4 h-4 mr-2" />
          New Notebook
        </Button>
      </div>

      {/* Create Notebook Form */}
      {isCreatingNotebook && (
        <Card className="mb-8 border-2 border-dashed border-primary/30 bg-primary/5">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Sparkles className="w-5 h-5 mr-2 text-primary" />
              Create New Notebook
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.target as HTMLFormElement);
              const tags = (formData.get('tags') as string)?.split(',').map(t => t.trim()).filter(Boolean) || [];
              createNotebookMutation.mutate({
                title: formData.get('title') as string,
                description: formData.get('description') as string,
                colorTheme: formData.get('colorTheme') as string || 'blue',
                tags
              });
            }} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Notebook Title</label>
                  <input 
                    name="title" 
                    required
                    placeholder="e.g. Biology Study Notes"
                    className="w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-primary/20"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Color Theme</label>
                  <select name="colorTheme" className="w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-primary/20">
                    <option value="blue">🔵 Blue</option>
                    <option value="green">🟢 Green</option>
                    <option value="purple">🟣 Purple</option>
                    <option value="red">🔴 Red</option>
                    <option value="orange">🟠 Orange</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Description</label>
                <input 
                  name="description" 
                  placeholder="Brief description of your notebook"
                  className="w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Tags (comma-separated)</label>
                <input 
                  name="tags" 
                  placeholder="e.g. biology, science, study"
                  className="w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <div className="flex space-x-2">
                <Button type="submit" disabled={createNotebookMutation.isPending}>
                  {createNotebookMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4 mr-2" />
                      Create Notebook
                    </>
                  )}
                </Button>
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setIsCreatingNotebook(false)}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Notebooks Sidebar */}
        <div className="lg:col-span-1">
          <h2 className="text-xl font-semibold mb-4 flex items-center">
            <BookOpen className="w-5 h-5 mr-2" />
            My Notebooks
          </h2>
          
          {notebooks.length === 0 ? (
            <Card className="p-6 text-center bg-gradient-to-br from-slate-50 to-blue-50 border-2 border-dashed border-blue-200">
              <BookOpen className="w-12 h-12 mx-auto mb-3 text-blue-500" />
              <h3 className="font-medium mb-2">No notebooks yet</h3>
              <p className="text-sm text-slate-600 mb-4">Create your first notebook to start organizing your learning</p>
              <Button 
                size="sm"
                onClick={() => setIsCreatingNotebook(true)}
                className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
              >
                <Plus className="w-4 h-4 mr-2" />
                Create Notebook
              </Button>
            </Card>
          ) : (
            <div className="space-y-3">
              {notebooks.map((notebook: Notebook) => (
                <NotebookCard 
                  key={notebook.id} 
                  notebook={notebook} 
                  isSelected={selectedNotebook?.id === notebook.id}
                  onClick={() => setSelectedNotebook(notebook)}
                />
              ))}
            </div>
          )}
        </div>

        {/* Main Content */}
        <div className="lg:col-span-2">
          {selectedNotebook ? (
            <NotebookView notebook={selectedNotebook} />
          ) : (
            <Card className="p-12 text-center">
              <div className="w-20 h-20 mx-auto mb-4 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full flex items-center justify-center">
                <BookOpen className="w-10 h-10 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Welcome to Mentor Notes</h3>
              <p className="text-slate-600 mb-6">
                Select a notebook from the sidebar to start taking notes, or create a new one to begin your learning journey.
              </p>
              <div className="flex justify-center space-x-4">
                <Button 
                  onClick={() => setIsCreatingNotebook(true)}
                  className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Create Notebook
                </Button>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

function NotebookCard({ notebook, isSelected, onClick }: { 
  notebook: Notebook; 
  isSelected: boolean; 
  onClick: () => void;
}) {
  const totalPages = parseInt(notebook.totalPages) || 0;
  const completedPages = parseInt(notebook.completedPages) || 0;
  const progressPercentage = totalPages > 0 ? (completedPages / totalPages) * 100 : 0;

  // Get notebook cover icon based on color theme
  const getCoverIcon = (theme: string) => {
    const icons: Record<string, string> = {
      blue: '📘',
      green: '📗',
      purple: '📜',
      red: '📕',
      orange: '📙'
    };
    return icons[theme] || '📓';
  };

  // Get notebook texture background
  const getNotebookStyle = (theme: string) => {
    const baseColor = getColorValue(theme);
    return {
      background: `linear-gradient(135deg, ${baseColor}08 0%, ${baseColor}03 100%)`,
      borderLeft: `6px solid ${baseColor}`,
      boxShadow: `0 4px 12px -2px ${baseColor}20, 0 0 0 1px ${baseColor}10`
    };
  };

  return (
    <div 
      className={`relative cursor-pointer transition-all duration-300 hover:scale-[1.01] hover:shadow-2xl ${
        isSelected ? 'shadow-xl' : 'shadow-lg'
      }`}
      onClick={onClick}
      style={{
        filter: isSelected ? 'brightness(1.02)' : 'none'
      }}
    >
      {/* GoodNotes-style Notebook Cover */}
      <div 
        className="relative w-full h-48 rounded-2xl overflow-hidden bg-gradient-to-br from-white to-gray-50"
        style={{
          background: `linear-gradient(145deg, 
            ${getColorValue(notebook.colorTheme)}12 0%, 
            ${getColorValue(notebook.colorTheme)}08 25%, 
            #ffffff 50%, 
            ${getColorValue(notebook.colorTheme)}05 100%)`,
          boxShadow: `
            0 8px 32px -4px ${getColorValue(notebook.colorTheme)}20,
            0 0 0 1px ${getColorValue(notebook.colorTheme)}15,
            inset 0 1px 0 rgba(255,255,255,0.5),
            inset 0 -1px 0 rgba(0,0,0,0.1)
          `
        }}
      >
        {/* Paper Texture Overlay */}
        <div className="absolute inset-0 opacity-[0.03]" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='20' height='20' viewBox='0 0 20 20'%3E%3Cg fill='%23000000' fill-opacity='0.1'%3E%3Cpath d='M0 0h20v20H0z'/%3E%3C/g%3E%3C/svg%3E")`,
          backgroundSize: '8px 8px'
        }} />
        
        {/* Notebook Binding Edge */}
        <div 
          className="absolute left-0 top-0 w-2 h-full opacity-40"
          style={{
            background: `linear-gradient(to right, ${getColorValue(notebook.colorTheme)}60, transparent)`,
            boxShadow: `inset -2px 0 4px ${getColorValue(notebook.colorTheme)}30`
          }}
        />

        {/* Ring Binding Holes */}
        <div className="absolute left-4 top-6 flex flex-col space-y-4">
          {[...Array(4)].map((_, i) => (
            <div 
              key={i} 
              className="w-2 h-2 rounded-full border border-gray-300"
              style={{
                background: 'radial-gradient(circle at 30% 30%, #ffffff, #f0f0f0)',
                boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.2), 0 1px 0 rgba(255,255,255,0.8)'
              }}
            />
          ))}
        </div>

        {/* GoodNotes-style Notebook Label */}
        <div className="absolute top-4 left-12 right-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center space-x-2">
              <span className="text-3xl">{getCoverIcon(notebook.colorTheme)}</span>
              <div className="text-xs text-gray-600 uppercase tracking-wide font-medium">
                Learning Journal
              </div>
            </div>
            {isSelected && (
              <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
            )}
          </div>
          
          <h3 className="text-lg font-bold text-gray-800 mb-1 leading-tight">
            {notebook.title}
          </h3>
          
          {notebook.description && (
            <p className="text-sm text-gray-600 mb-3 line-clamp-2 leading-relaxed">
              {notebook.description}
            </p>
          )}
        </div>

        {/* GoodNotes-style Bottom Section */}
        <div className="absolute bottom-4 left-12 right-4">
          {/* Progress and Stats */}
          <div className="mb-3">
            <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
              <span>{completedPages} of {totalPages} pages</span>
              <span>{Math.floor(notebook.timeSpent / 60)}h {notebook.timeSpent % 60}m</span>
            </div>
            <div className="w-full h-1 bg-gray-200 rounded-full overflow-hidden">
              <div 
                className="h-full rounded-full transition-all duration-300"
                style={{ 
                  width: `${progressPercentage}%`,
                  backgroundColor: getColorValue(notebook.colorTheme)
                }}
              />
            </div>
          </div>

          {/* Tags */}
          {notebook.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {notebook.tags.slice(0, 3).map((tag, index) => (
                <span 
                  key={index}
                  className="text-xs px-2 py-0.5 rounded-full text-gray-600 font-medium"
                  style={{
                    backgroundColor: `${getColorValue(notebook.colorTheme)}15`,
                    color: getColorValue(notebook.colorTheme)
                  }}
                >
                  {tag}
                </span>
              ))}
              {notebook.tags.length > 3 && (
                <span className="text-xs text-gray-400">
                  +{notebook.tags.length - 3}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Subtle Page Lines Effect */}
        <div className="absolute inset-x-12 top-20 bottom-20 opacity-5">
          <div className="h-full w-full" style={{
            backgroundImage: 'repeating-linear-gradient(transparent, transparent 15px, #e5e7eb 15px, #e5e7eb 16px)',
            backgroundSize: '100% 16px'
          }} />
        </div>

        {/* Corner Bookmark */}
        <div 
          className="absolute top-0 right-6 w-3 h-8 opacity-60"
          style={{
            backgroundColor: getColorValue(notebook.colorTheme),
            clipPath: 'polygon(0 0, 100% 0, 100% 70%, 50% 100%, 0 70%)',
            boxShadow: `0 2px 4px ${getColorValue(notebook.colorTheme)}40`
          }}
        />
      </div>
    </div>
  );
}

function NotebookView({ notebook }: { notebook: Notebook }) {
  const [isCreatingSection, setIsCreatingSection] = useState(false);
  const [isCreatingPage, setIsCreatingPage] = useState(false);
  const [selectedSectionForPage, setSelectedSectionForPage] = useState<number | null>(null);
  const [isCreatingReflection, setIsCreatingReflection] = useState(false);
  const queryClient = useQueryClient();

  // Fetch notebook details
  const { data: notebookDetails } = useQuery({
    queryKey: ['/api/notebooks', notebook.id],
    queryFn: async () => {
      const response = await fetch(`/api/notebooks/${notebook.id}`);
      if (!response.ok) throw new Error('Failed to fetch notebook details');
      return response.json();
    }
  });

  // Fetch reflections
  const { data: reflections = [] } = useQuery({
    queryKey: ['/api/notebooks', notebook.id, 'reflections'],
    queryFn: async () => {
      const response = await fetch(`/api/notebooks/${notebook.id}/reflections`);
      if (!response.ok) throw new Error('Failed to fetch reflections');
      return response.json();
    }
  });

  // Create section mutation
  const createSectionMutation = useMutation({
    mutationFn: async (data: { title: string; description: string; color: string }) => {
      const response = await fetch(`/api/notebooks/${notebook.id}/sections`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (!response.ok) throw new Error('Failed to create section');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/notebooks', notebook.id] });
      setIsCreatingSection(false);
    }
  });

  // Create page mutation
  const createPageMutation = useMutation({
    mutationFn: async (data: { title: string; content: any; sectionId: number }) => {
      const response = await fetch(`/api/sections/${data.sectionId}/pages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: data.title,
          content: data.content || { blocks: [{ type: 'text', content: 'Start writing your notes here...' }] }
        })
      });
      if (!response.ok) throw new Error('Failed to create page');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/notebooks', notebook.id] });
      setIsCreatingPage(false);
      setSelectedSectionForPage(null);
    }
  });

  // Create reflection mutation
  const createReflectionMutation = useMutation({
    mutationFn: async (data: { content: string; mood: string; tags: string[] }) => {
      const response = await fetch(`/api/notebooks/${notebook.id}/reflections`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (!response.ok) throw new Error('Failed to create reflection');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/notebooks', notebook.id, 'reflections'] });
      setIsCreatingReflection(false);
    }
  });

  return (
    <Tabs defaultValue="overview" className="w-full">
      <TabsList className="grid w-full grid-cols-4">
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="notes">Notes</TabsTrigger>
        <TabsTrigger value="reflections">Reflections</TabsTrigger>
        <TabsTrigger value="stats">Progress</TabsTrigger>
      </TabsList>

      <TabsContent value="overview" className="mt-6">
        {/* GoodNotes-style Notebook Header */}
        <div 
          className="relative rounded-2xl p-8 mb-6 overflow-hidden"
          style={{
            background: `linear-gradient(145deg, 
              ${getColorValue(notebook.colorTheme)}08 0%, 
              #ffffff 40%, 
              ${getColorValue(notebook.colorTheme)}05 100%)`,
            boxShadow: `
              0 8px 32px -8px ${getColorValue(notebook.colorTheme)}20,
              0 0 0 1px ${getColorValue(notebook.colorTheme)}10,
              inset 0 1px 0 rgba(255,255,255,0.8)
            `
          }}
        >
          {/* Paper texture */}
          <div className="absolute inset-0 opacity-[0.02]" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='20' height='20' viewBox='0 0 20 20'%3E%3Cg fill='%23000000' fill-opacity='0.1'%3E%3Cpath d='M0 0h20v20H0z'/%3E%3C/g%3E%3C/svg%3E")`,
            backgroundSize: '12px 12px'
          }} />

          {/* Ring binding edge */}
          <div className="absolute left-0 top-0 w-3 h-full opacity-30" style={{
            background: `linear-gradient(to right, ${getColorValue(notebook.colorTheme)}40, transparent)`
          }} />

          {/* Ring holes */}
          <div className="absolute left-6 top-8 flex flex-col space-y-6">
            {[...Array(3)].map((_, i) => (
              <div 
                key={i} 
                className="w-3 h-3 rounded-full border-2 border-gray-300"
                style={{
                  background: 'radial-gradient(circle at 30% 30%, #ffffff, #f5f5f5)',
                  boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.2)'
                }}
              />
            ))}
          </div>

          <div className="relative ml-16">
            <div className="flex items-start space-x-4 mb-4">
              <span className="text-5xl">
                {notebook.colorTheme === 'blue' ? '📘' : notebook.colorTheme === 'green' ? '📗' : 
                 notebook.colorTheme === 'red' ? '📕' : notebook.colorTheme === 'orange' ? '📙' : '📜'}
              </span>
              <div>
                <h1 className="text-3xl font-bold text-gray-800 mb-2">{notebook.title}</h1>
                <p className="text-lg text-gray-600 italic leading-relaxed">"{notebook.description}"</p>
                <p className="text-sm text-gray-500 mt-3">
                  Personal Learning Journal • Last opened {new Date(notebook.updatedAt).toLocaleDateString()}
                </p>
              </div>
            </div>
          </div>
        </div>

        <Card className="shadow-lg border-0" style={{
          boxShadow: '0 4px 20px -4px rgba(0,0,0,0.1), 0 0 0 1px rgba(0,0,0,0.05)'
        }}>
          <CardContent className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="bg-blue-50 p-4 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <FileText className="h-5 w-5 text-blue-600" />
                  <span className="font-medium">Total Pages</span>
                </div>
                <p className="text-2xl font-bold text-blue-600">{notebook.totalPages || 0}</p>
              </div>
              
              <div className="bg-green-50 p-4 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <Target className="h-5 w-5 text-green-600" />
                  <span className="font-medium">Completed</span>
                </div>
                <p className="text-2xl font-bold text-green-600">{notebook.completedPages || 0}</p>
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
                          {section.pages?.length || 0} pages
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
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold flex items-center">
              <BookOpen className="w-5 h-5 mr-2 text-primary" />
              Notes & Sections
            </h3>
            <Button 
              size="sm" 
              onClick={() => setIsCreatingSection(true)}
              className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Section
            </Button>
          </div>
          
          {/* Create Section Dialog */}
          {isCreatingSection && (
            <Card className="p-6 border-2 border-dashed border-primary/30 bg-primary/5">
              <h4 className="font-semibold mb-4 flex items-center">
                <Sparkles className="w-4 h-4 mr-2 text-primary" />
                Create New Section
              </h4>
              <form onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.target as HTMLFormElement);
                createSectionMutation.mutate({
                  title: formData.get('title') as string,
                  description: formData.get('description') as string,
                  color: formData.get('color') as string || 'blue'
                });
              }} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Section Title</label>
                  <input 
                    name="title" 
                    required
                    placeholder="e.g. Circulatory System"
                    className="w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-primary/20"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Description (optional)</label>
                  <input 
                    name="description" 
                    placeholder="Brief overview of this section"
                    className="w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-primary/20"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Color Theme</label>
                  <select name="color" className="w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-primary/20">
                    <option value="blue">🔵 Blue</option>
                    <option value="green">🟢 Green</option>
                    <option value="purple">🟣 Purple</option>
                    <option value="red">🔴 Red</option>
                    <option value="orange">🟠 Orange</option>
                  </select>
                </div>
                <div className="flex space-x-2">
                  <Button type="submit" disabled={createSectionMutation.isPending}>
                    {createSectionMutation.isPending ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Creating...
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4 mr-2" />
                        Create Section
                      </>
                    )}
                  </Button>
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => setIsCreatingSection(false)}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </Card>
          )}
          
          {notebookDetails?.sections?.length === 0 && !isCreatingSection ? (
            <Card className="p-8 text-center bg-gradient-to-br from-slate-50 to-blue-50 border-2 border-dashed border-blue-200">
              <div className="w-16 h-16 mx-auto mb-4 bg-blue-100 rounded-full flex items-center justify-center">
                <BookOpen className="w-8 h-8 text-blue-500" />
              </div>
              <h4 className="text-lg font-semibold mb-2 text-slate-800">Ready to organize your knowledge?</h4>
              <p className="text-slate-600 mb-6 max-w-md mx-auto">
                Break your learning into focused sections. Start with key topics like:
              </p>
              <div className="flex flex-wrap justify-center gap-2 mb-6">
                <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm">📌 Key Concepts</span>
                <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm">🧪 Examples</span>
                <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm">💡 Insights</span>
              </div>
              <Button 
                onClick={() => setIsCreatingSection(true)}
                className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
              >
                <Plus className="w-4 h-4 mr-2" />
                Create Your First Section
              </Button>
            </Card>
          ) : (
            <div className="space-y-4">
              {notebookDetails?.sections?.map((section: any) => (
                <Card key={section.id} className="p-6 hover:shadow-md transition-shadow border-l-4" 
                      style={{ borderLeftColor: getColorValue(section.color || 'blue') }}>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div 
                        className="w-4 h-4 rounded-full shadow-sm" 
                        style={{ backgroundColor: getColorValue(section.color || 'blue') }}
                      />
                      <h4 className="font-semibold text-lg">{section.title}</h4>
                      <span className="px-2 py-1 bg-slate-100 text-slate-600 rounded-full text-xs">
                        {section.pages?.length || 0} pages
                      </span>
                    </div>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      onClick={() => {
                        setSelectedSectionForPage(section.id);
                        setIsCreatingPage(true);
                      }}
                      className="hover:bg-primary/5"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Add Page
                    </Button>
                  </div>
                  
                  {section.description && (
                    <p className="text-slate-600 mb-4 italic">{section.description}</p>
                  )}
                  
                  {/* Create Page Form */}
                  {isCreatingPage && selectedSectionForPage === section.id && (
                    <Card className="p-4 mb-4 border-2 border-dashed border-primary/30 bg-primary/5">
                      <h5 className="font-medium mb-3 flex items-center">
                        <FileText className="w-4 h-4 mr-2 text-primary" />
                        Add New Page
                      </h5>
                      <form onSubmit={(e) => {
                        e.preventDefault();
                        const formData = new FormData(e.target as HTMLFormElement);
                        createPageMutation.mutate({
                          title: formData.get('title') as string,
                          content: { blocks: [{ type: 'text', content: 'Start writing your notes here...' }] },
                          sectionId: section.id
                        });
                      }} className="space-y-3">
                        <div>
                          <input 
                            name="title" 
                            required
                            placeholder="Page title (e.g. Heart Structure, Key Formulas)"
                            className="w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-primary/20"
                          />
                        </div>
                        <div className="flex space-x-2">
                          <Button type="submit" size="sm" disabled={createPageMutation.isPending}>
                            {createPageMutation.isPending ? (
                              <>
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                Creating...
                              </>
                            ) : (
                              <>
                                <Plus className="w-3 h-3 mr-2" />
                                Create Page
                              </>
                            )}
                          </Button>
                          <Button 
                            type="button" 
                            size="sm" 
                            variant="outline" 
                            onClick={() => {
                              setIsCreatingPage(false);
                              setSelectedSectionForPage(null);
                            }}
                          >
                            Cancel
                          </Button>
                        </div>
                      </form>
                    </Card>
                  )}
                  
                  {section.pages?.length === 0 ? (
                    <div className="text-center py-6 text-slate-500 bg-slate-50 rounded-lg">
                      <FileText className="w-10 h-10 mx-auto mb-2 text-slate-400" />
                      <p className="text-sm">No pages yet - click "Add Page" to get started!</p>
                    </div>
                  ) : (
                    <div className="grid gap-3">
                      {section.pages?.map((page: any) => (
                        <div key={page.id} className="flex items-center justify-between p-3 rounded-lg bg-white border hover:shadow-sm transition-shadow cursor-pointer">
                          <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 bg-gradient-to-br from-blue-100 to-purple-100 rounded flex items-center justify-center">
                              <FileText className="w-4 h-4 text-blue-600" />
                            </div>
                            <div>
                              <span className="font-medium text-slate-800">{page.title}</span>
                              <p className="text-xs text-slate-500">
                                Created {new Date(page.created_at).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2 text-xs text-slate-400">
                            <Clock className="w-3 h-3" />
                            <span>Recently updated</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </Card>
              ))}
            </div>
          )}
        </div>
      </TabsContent>

      <TabsContent value="reflections" className="mt-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center">
                <Heart className="w-5 h-5 mr-2 text-pink-500" />
                Learning Reflections
              </CardTitle>
              <p className="text-sm text-gray-600 mt-1">
                Capture your learning journey and insights
              </p>
            </div>
            <Button 
              size="sm" 
              onClick={() => setIsCreatingReflection(true)}
              className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Reflection
            </Button>
          </CardHeader>
          <CardContent>
            {/* Create Reflection Form */}
            {isCreatingReflection && (
              <Card className="p-4 mb-6 border-2 border-dashed border-pink-300 bg-pink-50">
                <h4 className="font-medium mb-3 flex items-center">
                  <Heart className="w-4 h-4 mr-2 text-pink-500" />
                  New Learning Reflection
                </h4>
                <form onSubmit={(e) => {
                  e.preventDefault();
                  const formData = new FormData(e.target as HTMLFormElement);
                  const tags = (formData.get('tags') as string)?.split(',').map(t => t.trim()).filter(Boolean) || [];
                  createReflectionMutation.mutate({
                    content: formData.get('content') as string,
                    mood: formData.get('mood') as string,
                    tags
                  });
                }} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">How are you feeling about your learning?</label>
                    <select name="mood" required className="w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-pink-200">
                      <option value="">Select your mood...</option>
                      <option value="excited">🤩 Excited - This is amazing!</option>
                      <option value="confident">😊 Confident - I understand this well</option>
                      <option value="neutral">😐 Neutral - Making steady progress</option>
                      <option value="confused">🤔 Confused - Need to review more</option>
                      <option value="frustrated">😤 Frustrated - This is challenging</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">What did you learn or discover?</label>
                    <textarea 
                      name="content" 
                      required
                      rows={4}
                      placeholder="Share your insights, breakthroughs, or questions..."
                      className="w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-pink-200"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Tags (optional)</label>
                    <input 
                      name="tags" 
                      placeholder="e.g. breakthrough, difficult, review-needed"
                      className="w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-pink-200"
                    />
                  </div>
                  <div className="flex space-x-2">
                    <Button type="submit" disabled={createReflectionMutation.isPending}>
                      {createReflectionMutation.isPending ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Saving...
                        </>
                      ) : (
                        <>
                          <Heart className="w-4 h-4 mr-2" />
                          Save Reflection
                        </>
                      )}
                    </Button>
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => setIsCreatingReflection(false)}
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              </Card>
            )}

            {reflections.length === 0 ? (
              <div className="text-center py-8">
                <Heart className="w-12 h-12 mx-auto mb-3 text-pink-400" />
                <h3 className="font-medium mb-2">No reflections yet</h3>
                <p className="text-sm text-gray-600 mb-4">
                  Start documenting your learning journey and insights
                </p>
                <Button 
                  size="sm"
                  onClick={() => setIsCreatingReflection(true)}
                  className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Your First Reflection
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {reflections.map((reflection: LearningReflection) => (
                  <div key={reflection.id} className="border rounded-lg p-4 hover:bg-gray-50">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center space-x-2">
                        <span className="text-2xl">{getMoodEmoji(reflection.mood)}</span>
                        <div>
                          <span className="font-medium capitalize">{reflection.mood}</span>
                          <p className="text-xs text-gray-500">
                            {new Date(reflection.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </div>
                    <p className="text-gray-700 mb-3">{reflection.content}</p>
                    {reflection.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {reflection.tags.map((tag: string, index: number) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="stats" className="mt-6">
        <div className="grid gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <TrendingUp className="w-5 h-5 mr-2 text-green-500" />
                Learning Progress
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <FileText className="w-8 h-8 mx-auto mb-2 text-blue-600" />
                  <p className="text-2xl font-bold text-blue-600">{notebook.totalPages || 0}</p>
                  <p className="text-sm text-blue-600">Total Pages</p>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <Target className="w-8 h-8 mx-auto mb-2 text-green-600" />
                  <p className="text-2xl font-bold text-green-600">{notebook.completedPages || 0}</p>
                  <p className="text-sm text-green-600">Completed</p>
                </div>
                <div className="text-center p-4 bg-purple-50 rounded-lg">
                  <Clock className="w-8 h-8 mx-auto mb-2 text-purple-600" />
                  <p className="text-2xl font-bold text-purple-600">
                    {Math.floor(notebook.timeSpent / 60)}h {notebook.timeSpent % 60}m
                  </p>
                  <p className="text-sm text-purple-600">Time Spent</p>
                </div>
                <div className="text-center p-4 bg-pink-50 rounded-lg">
                  <Heart className="w-8 h-8 mx-auto mb-2 text-pink-600" />
                  <p className="text-2xl font-bold text-pink-600">{reflections.length}</p>
                  <p className="text-sm text-pink-600">Reflections</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Award className="w-5 h-5 mr-2 text-yellow-500" />
                Recent Activity
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {reflections.slice(0, 3).map((r: LearningReflection) => (
                  <div key={r.id} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                    <span className="text-xl">{getMoodEmoji(r.mood)}</span>
                    <div className="flex-1">
                      <p className="text-sm font-medium">Learning reflection</p>
                      <p className="text-xs text-gray-500">
                        {new Date(r.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))}
                {reflections.length === 0 && (
                  <p className="text-gray-500 text-center py-4">No recent activity</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </TabsContent>
    </Tabs>
  );
}