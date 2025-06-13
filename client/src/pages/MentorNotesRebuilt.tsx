import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link, useLocation } from 'wouter';
import { 
  FileText, 
  Plus, 
  Search, 
  Filter, 
  BookOpen, 
  Clock, 
  Star,
  Grid3X3,
  List,
  ArrowLeft,
  Edit3,
  Bookmark,
  Users,
  TrendingUp
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { apiRequest } from '@/lib/queryClient';
import type { SelectNotebook, InsertNotebook, SelectNotebookSection, SelectNotePage } from '@shared/schema';

// Zod schema for creating notebooks
const createNotebookSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  colorTheme: z.enum(['blue', 'green', 'red', 'orange', 'purple', 'teal']),
  tags: z.array(z.string()).default([])
});

type CreateNotebookForm = z.infer<typeof createNotebookSchema>;

// Enhanced Notebook type with computed properties
interface EnhancedNotebook extends SelectNotebook {
  sections?: SelectNotebookSection[];
  totalPages: number;
  completedPages: number;
  progressPercentage: number;
}

export default function MentorNotesRebuilt() {
  const [location, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string>('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState<'recent' | 'progress' | 'alphabetical'>('recent');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const queryClient = useQueryClient();

  // Fetch notebooks with enhanced data
  const { data: notebooks = [], isLoading } = useQuery<EnhancedNotebook[]>({
    queryKey: ['/api/notebooks'],
    select: (data: SelectNotebook[]) => data.map(notebook => ({
      ...notebook,
      sections: [],
      totalPages: parseInt(notebook.totalPages?.toString() || '0'),
      completedPages: parseInt(notebook.completedPages?.toString() || '0'),
      progressPercentage: notebook.totalPages > 0 
        ? Math.round((parseInt(notebook.completedPages?.toString() || '0') / parseInt(notebook.totalPages?.toString() || '1')) * 100)
        : 0
    }))
  });

  // Get unique tags for filtering
  const allTags = notebooks.flatMap(nb => nb.tags || []);
  const uniqueTags = Array.from(new Set(allTags));

  // Create notebook mutation
  const createNotebookMutation = useMutation({
    mutationFn: async (data: CreateNotebookForm) => {
      const response = await apiRequest('POST', '/api/notebooks', data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/notebooks'] });
      setIsCreateDialogOpen(false);
    }
  });

  // Form for creating notebooks
  const createForm = useForm<CreateNotebookForm>({
    resolver: zodResolver(createNotebookSchema),
    defaultValues: {
      title: '',
      description: '',
      colorTheme: 'blue',
      tags: []
    }
  });

  // Filter and sort notebooks
  const filteredNotebooks = notebooks
    .filter(notebook => {
      const matchesSearch = notebook.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           notebook.description?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesTag = !selectedTag || selectedTag === 'all-tags' || notebook.tags?.includes(selectedTag);
      return matchesSearch && matchesTag;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'alphabetical':
          return a.title.localeCompare(b.title);
        case 'progress':
          return b.progressPercentage - a.progressPercentage;
        case 'recent':
        default:
          return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      }
    });

  const onCreateNotebook = (data: CreateNotebookForm) => {
    createNotebookMutation.mutate(data);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 rounded w-1/3"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-64 bg-gray-200 rounded-2xl"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-red-50">
      {/* Goodreads-style Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-amber-200/50 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <BookOpen className="h-8 w-8 text-amber-600" />
                <h1 className="text-2xl font-bold text-gray-800">Mentor Notes</h1>
              </div>
              <div className="hidden md:flex items-center space-x-2 text-sm text-gray-600">
                <span>{notebooks.length} notebooks</span>
                <span>•</span>
                <span>{notebooks.reduce((acc, nb) => acc + nb.totalPages, 0)} pages</span>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search notebooks..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 w-64"
                />
              </div>

              {/* Create Button */}
              <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-amber-600 hover:bg-amber-700">
                    <Plus className="h-4 w-4 mr-2" />
                    New Notebook
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle>Create New Notebook</DialogTitle>
                  </DialogHeader>
                  <Form {...createForm}>
                    <form onSubmit={createForm.handleSubmit(onCreateNotebook)} className="space-y-4">
                      <FormField
                        control={createForm.control}
                        name="title"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Title</FormLabel>
                            <FormControl>
                              <Input placeholder="My Learning Journal" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={createForm.control}
                        name="description"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Description</FormLabel>
                            <FormControl>
                              <Textarea placeholder="What will you learn about?" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={createForm.control}
                        name="colorTheme"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Color Theme</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Choose a color" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="blue">📘 Blue</SelectItem>
                                <SelectItem value="green">📗 Green</SelectItem>
                                <SelectItem value="red">📕 Red</SelectItem>
                                <SelectItem value="orange">📙 Orange</SelectItem>
                                <SelectItem value="purple">📜 Purple</SelectItem>
                                <SelectItem value="teal">📖 Teal</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div className="flex justify-end space-x-2 pt-4">
                        <Button type="button" variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                          Cancel
                        </Button>
                        <Button type="submit" disabled={createNotebookMutation.isPending}>
                          {createNotebookMutation.isPending ? 'Creating...' : 'Create Notebook'}
                        </Button>
                      </div>
                    </form>
                  </Form>
                </DialogContent>
              </Dialog>
            </div>
          </div>

          {/* Filters and Controls */}
          <div className="flex items-center justify-between mt-4">
            <div className="flex items-center space-x-4">
              {/* Sort Dropdown */}
              <Select value={sortBy} onValueChange={(value: any) => setSortBy(value)}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="recent">Recently Updated</SelectItem>
                  <SelectItem value="alphabetical">Alphabetical</SelectItem>
                  <SelectItem value="progress">Progress</SelectItem>
                </SelectContent>
              </Select>

              {/* Tag Filter */}
              {uniqueTags.length > 0 && (
                <Select value={selectedTag} onValueChange={setSelectedTag}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="All tags" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all-tags">All tags</SelectItem>
                    {uniqueTags.map(tag => (
                      <SelectItem key={tag} value={tag}>{tag}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>

            {/* View Mode Toggle */}
            <div className="flex items-center space-x-2">
              <Button
                variant={viewMode === 'grid' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('grid')}
              >
                <Grid3X3 className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === 'list' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('list')}
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {filteredNotebooks.length === 0 ? (
          <EmptyState searchQuery={searchQuery} onCreateNotebook={() => setIsCreateDialogOpen(true)} />
        ) : (
          <NotebookGrid notebooks={filteredNotebooks} viewMode={viewMode} />
        )}
      </div>
    </div>
  );
}

// Empty state component
function EmptyState({ searchQuery, onCreateNotebook }: { searchQuery: string; onCreateNotebook: () => void }) {
  return (
    <div className="text-center py-16">
      <BookOpen className="h-16 w-16 text-gray-300 mx-auto mb-4" />
      <h3 className="text-xl font-semibold text-gray-700 mb-2">
        {searchQuery ? 'No notebooks found' : 'Start Your Learning Journey'}
      </h3>
      <p className="text-gray-500 mb-6 max-w-md mx-auto">
        {searchQuery 
          ? `No notebooks match "${searchQuery}". Try adjusting your search or create a new notebook.`
          : 'Create your first notebook to start organizing your learning notes and reflections.'
        }
      </p>
      <Button onClick={onCreateNotebook} className="bg-amber-600 hover:bg-amber-700">
        <Plus className="h-4 w-4 mr-2" />
        Create Your First Notebook
      </Button>
    </div>
  );
}

// Notebook grid component
function NotebookGrid({ notebooks, viewMode }: { notebooks: EnhancedNotebook[]; viewMode: 'grid' | 'list' }) {
  if (viewMode === 'list') {
    return (
      <div className="space-y-4">
        {notebooks.map(notebook => (
          <NotebookListItem key={notebook.id} notebook={notebook} />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
      {notebooks.map(notebook => (
        <NotebookCard key={notebook.id} notebook={notebook} />
      ))}
    </div>
  );
}

// Helper function to get color values
function getColorValue(theme: string): string {
  const colors = {
    blue: '#3b82f6',
    green: '#10b981',
    red: '#ef4444',
    orange: '#f97316',
    purple: '#8b5cf6',
    teal: '#14b8a6'
  };
  return colors[theme as keyof typeof colors] || colors.blue;
}

// Helper function to get notebook icon
function getCoverIcon(theme: string): string {
  const icons = {
    blue: '📘',
    green: '📗',
    red: '📕',
    orange: '📙',
    purple: '📜',
    teal: '📖'
  };
  return icons[theme as keyof typeof icons] || icons.blue;
}

// Goodreads-style notebook card with realistic paper aesthetic
function NotebookCard({ notebook }: { notebook: EnhancedNotebook }) {
  const [location, setLocation] = useLocation();

  const handleClick = () => {
    setLocation(`/mentor-notes/${notebook.id}`);
  };

  return (
    <div 
      className="cursor-pointer transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl group"
      onClick={handleClick}
    >
      {/* Paper-like Notebook Cover */}
      <div 
        className="relative w-full h-72 rounded-2xl overflow-hidden"
        style={{
          background: `linear-gradient(145deg, 
            ${getColorValue(notebook.colorTheme)}08 0%, 
            #ffffff 40%, 
            ${getColorValue(notebook.colorTheme)}05 100%)`,
          boxShadow: `
            0 12px 40px -8px ${getColorValue(notebook.colorTheme)}25,
            0 0 0 1px ${getColorValue(notebook.colorTheme)}15,
            inset 0 1px 0 rgba(255,255,255,0.6),
            inset 0 -1px 0 rgba(0,0,0,0.1)
          `
        }}
      >
        {/* Realistic Paper Texture */}
        <div 
          className="absolute inset-0 opacity-[0.015]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='60' height='60' viewBox='0 0 60 60'%3E%3Cg fill='%23000000' fill-opacity='0.05'%3E%3Cpath d='M0 0h60v60H0z'/%3E%3C/g%3E%3C/svg%3E")`,
            backgroundSize: '30px 30px'
          }}
        />

        {/* Notebook Binding with Ring Holes */}
        <div className="absolute left-0 top-0 w-4 h-full opacity-40" style={{
          background: `linear-gradient(to right, ${getColorValue(notebook.colorTheme)}50, transparent)`
        }} />
        
        <div className="absolute left-6 top-8 flex flex-col space-y-6">
          {[...Array(4)].map((_, i) => (
            <div 
              key={i} 
              className="w-3 h-3 rounded-full border-2"
              style={{
                borderColor: `${getColorValue(notebook.colorTheme)}40`,
                background: `radial-gradient(circle at 30% 30%, #ffffff, #f8f8f8)`,
                boxShadow: `inset 0 1px 3px rgba(0,0,0,0.15), 0 1px 0 rgba(255,255,255,0.8)`
              }}
            />
          ))}
        </div>

        {/* Cover Content */}
        <div className="relative ml-16 p-6 h-full flex flex-col">
          {/* Header */}
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center space-x-3">
              <span className="text-4xl">{getCoverIcon(notebook.colorTheme)}</span>
              <div className="text-xs text-gray-500 uppercase tracking-wider font-medium">
                Learning Journal
              </div>
            </div>
          </div>

          {/* Title */}
          <h3 className="text-xl font-bold text-gray-800 mb-2 leading-tight line-clamp-2">
            {notebook.title}
          </h3>

          {/* Description */}
          {notebook.description && (
            <p className="text-sm text-gray-600 mb-4 line-clamp-3 leading-relaxed font-['Caveat']">
              "{notebook.description}"
            </p>
          )}

          {/* Spacer */}
          <div className="flex-1" />

          {/* Bottom Section */}
          <div className="space-y-3">
            {/* Stats */}
            <div className="flex items-center justify-between text-xs text-gray-500">
              <span>{notebook.completedPages} of {notebook.totalPages} pages</span>
              <span>{Math.floor(notebook.timeSpent / 60)}h {notebook.timeSpent % 60}m</span>
            </div>

            {/* Progress Bar */}
            <div className="w-full h-1.5 bg-gray-200 rounded-full overflow-hidden">
              <div 
                className="h-full rounded-full transition-all duration-300"
                style={{ 
                  width: `${notebook.progressPercentage}%`,
                  backgroundColor: getColorValue(notebook.colorTheme)
                }}
              />
            </div>

            {/* Tags */}
            {notebook.tags && notebook.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {notebook.tags.slice(0, 3).map((tag, index) => (
                  <Badge 
                    key={index}
                    variant="secondary"
                    className="text-xs px-2 py-0.5 font-medium"
                    style={{
                      backgroundColor: `${getColorValue(notebook.colorTheme)}12`,
                      color: getColorValue(notebook.colorTheme)
                    }}
                  >
                    {tag}
                  </Badge>
                ))}
                {notebook.tags.length > 3 && (
                  <span className="text-xs text-gray-400">
                    +{notebook.tags.length - 3}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Page Corner Fold */}
        <div 
          className="absolute top-0 right-0 w-8 h-8 opacity-20"
          style={{
            background: `linear-gradient(-45deg, transparent 40%, ${getColorValue(notebook.colorTheme)}30 100%)`,
            clipPath: 'polygon(100% 0, 0 100%, 100% 100%)'
          }}
        />

        {/* Subtle ruled lines effect */}
        <div className="absolute inset-x-16 top-24 bottom-16 opacity-5">
          <div className="h-full w-full" style={{
            backgroundImage: 'repeating-linear-gradient(transparent, transparent 18px, #e5e7eb 18px, #e5e7eb 19px)',
            backgroundSize: '100% 19px'
          }} />
        </div>

        {/* Bookmark ribbon */}
        <div 
          className="absolute top-0 right-8 w-4 h-12 opacity-70 group-hover:opacity-90 transition-opacity"
          style={{
            backgroundColor: getColorValue(notebook.colorTheme),
            clipPath: 'polygon(0 0, 100% 0, 100% 80%, 50% 100%, 0 80%)',
            boxShadow: `0 2px 8px ${getColorValue(notebook.colorTheme)}40`
          }}
        />
      </div>

      {/* Last updated info */}
      <div className="mt-3 text-center">
        <p className="text-xs text-gray-400">
          Last opened {new Date(notebook.updatedAt).toLocaleDateString('en-US', { 
            month: 'short', 
            day: 'numeric',
            year: new Date(notebook.updatedAt).getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined
          })}
        </p>
      </div>
    </div>
  );
}

// List view item for notebooks
function NotebookListItem({ notebook }: { notebook: EnhancedNotebook }) {
  const [location, setLocation] = useLocation();

  return (
    <Card 
      className="hover:shadow-lg transition-shadow cursor-pointer"
      onClick={() => setLocation(`/mentor-notes/${notebook.id}`)}
    >
      <CardContent className="p-6">
        <div className="flex items-center space-x-4">
          <div className="text-3xl">{getCoverIcon(notebook.colorTheme)}</div>
          
          <div className="flex-1">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-800">{notebook.title}</h3>
              <div className="flex items-center space-x-4 text-sm text-gray-500">
                <span>{notebook.completedPages}/{notebook.totalPages} pages</span>
                <span>{notebook.progressPercentage}% complete</span>
                <span>{new Date(notebook.updatedAt).toLocaleDateString()}</span>
              </div>
            </div>
            
            {notebook.description && (
              <p className="text-gray-600 mt-1 line-clamp-1">{notebook.description}</p>
            )}

            <div className="flex items-center justify-between mt-3">
              <div className="flex flex-wrap gap-1">
                {notebook.tags?.slice(0, 4).map((tag, index) => (
                  <Badge key={index} variant="secondary" className="text-xs">
                    {tag}
                  </Badge>
                ))}
              </div>
              
              <div className="w-32 h-2 bg-gray-200 rounded-full overflow-hidden">
                <div 
                  className="h-full rounded-full"
                  style={{ 
                    width: `${notebook.progressPercentage}%`,
                    backgroundColor: getColorValue(notebook.colorTheme)
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}