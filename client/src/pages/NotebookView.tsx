import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRoute, Link } from 'wouter';
import { 
  ArrowLeft, 
  Plus, 
  Edit3, 
  Bookmark, 
  Clock, 
  FileText, 
  Trash2,
  MoreHorizontal,
  Star,
  MessageCircle,
  Save,
  X,
  BookOpen
} from 'lucide-react';
import NoteReader from '@/components/NoteReader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { apiRequest } from '@/lib/queryClient';
import type { SelectNotebook, SelectNotebookSection, SelectNotePage, SelectLearningReflection } from '@shared/schema';

// Form schemas
const createSectionSchema = z.object({
  title: z.string().min(1, 'Section title is required'),
  description: z.string().optional(),
  color: z.string().default('gray')
});

const createPageSchema = z.object({
  title: z.string().min(1, 'Page title is required'),
  content: z.object({}).default({})
});

const createReflectionSchema = z.object({
  title: z.string().min(1, 'Reflection title is required'),
  content: z.string().min(1, 'Reflection content is required'),
  reflectionType: z.enum(['general', 'struggle', 'success', 'question']).default('general'),
  mood: z.string().optional(),
  tags: z.array(z.string()).default([])
});

type CreateSectionForm = z.infer<typeof createSectionSchema>;
type CreatePageForm = z.infer<typeof createPageSchema>;
type CreateReflectionForm = z.infer<typeof createReflectionSchema>;

// Enhanced types
interface EnhancedNotebook extends SelectNotebook {
  sections: EnhancedSection[];
}

interface EnhancedSection extends SelectNotebookSection {
  pages: SelectNotePage[];
}

export default function NotebookView() {
  const [match, params] = useRoute('/mentor-notes/:id');
  const notebookId = params?.id ? parseInt(params.id) : null;
  const [activeTab, setActiveTab] = useState('overview');
  const [isCreateSectionOpen, setIsCreateSectionOpen] = useState(false);
  const [isCreatePageOpen, setIsCreatePageOpen] = useState(false);
  const [isCreateReflectionOpen, setIsCreateReflectionOpen] = useState(false);
  const [selectedSectionId, setSelectedSectionId] = useState<number | null>(null);
  const [selectedPageForReading, setSelectedPageForReading] = useState<SelectNotePage | null>(null);
  const queryClient = useQueryClient();

  // Fetch notebook with sections and pages
  const { data: notebook, isLoading } = useQuery<EnhancedNotebook>({
    queryKey: ['/api/notebooks', notebookId],
    enabled: !!notebookId,
    select: (data: any) => ({
      ...data,
      sections: data.sections || []
    })
  });

  // Fetch reflections
  const { data: reflections = [] } = useQuery<SelectLearningReflection[]>({
    queryKey: ['/api/notebooks', notebookId, 'reflections'],
    enabled: !!notebookId
  });

  // Create section mutation
  const createSectionMutation = useMutation({
    mutationFn: async (data: CreateSectionForm) => {
      const response = await apiRequest('POST', `/api/notebooks/${notebookId}/sections`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/notebooks', notebookId] });
      setIsCreateSectionOpen(false);
    }
  });

  // Create page mutation
  const createPageMutation = useMutation({
    mutationFn: async ({ sectionId, data }: { sectionId: number; data: CreatePageForm }) => {
      const response = await apiRequest('POST', `/api/sections/${sectionId}/pages`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/notebooks', notebookId] });
      setIsCreatePageOpen(false);
      setSelectedSectionId(null);
    }
  });

  // Create reflection mutation
  const createReflectionMutation = useMutation({
    mutationFn: async (data: CreateReflectionForm) => {
      const response = await apiRequest('POST', `/api/notebooks/${notebookId}/reflections`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/notebooks', notebookId, 'reflections'] });
      setIsCreateReflectionOpen(false);
    }
  });

  // Forms
  const sectionForm = useForm<CreateSectionForm>({
    resolver: zodResolver(createSectionSchema),
    defaultValues: { title: '', description: '', color: 'gray' }
  });

  const pageForm = useForm<CreatePageForm>({
    resolver: zodResolver(createPageSchema),
    defaultValues: { title: '', content: {} }
  });

  const reflectionForm = useForm<CreateReflectionForm>({
    resolver: zodResolver(createReflectionSchema),
    defaultValues: { title: '', content: '', reflectionType: 'general', tags: [] }
  });

  if (!match || !notebookId) {
    return <div>Notebook not found</div>;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-50 p-6">
        <div className="max-w-6xl mx-auto">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 rounded w-1/3"></div>
            <div className="h-64 bg-gray-200 rounded-2xl"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!notebook) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Notebook not found</h2>
          <p className="text-gray-600 mb-4">The notebook you're looking for doesn't exist.</p>
          <Link href="/mentor-notes">
            <Button>Back to Notebooks</Button>
          </Link>
        </div>
      </div>
    );
  }

  const getColorValue = (theme: string): string => {
    const colors = {
      blue: '#3b82f6',
      green: '#10b981',
      red: '#ef4444',
      orange: '#f97316',
      purple: '#8b5cf6',
      teal: '#14b8a6'
    };
    return colors[theme as keyof typeof colors] || colors.blue;
  };

  const getCoverIcon = (theme: string): string => {
    const icons = {
      blue: '📘',
      green: '📗',
      red: '📕',
      orange: '📙',
      purple: '📜',
      teal: '📖'
    };
    return icons[theme as keyof typeof icons] || icons.blue;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-red-50">
      {/* Header */}
      <div className="bg-white/90 backdrop-blur-sm border-b border-amber-200/50 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <div className="flex items-center space-x-4">
            <Link href="/mentor-notes">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Notebooks
              </Button>
            </Link>
            
            <div className="flex items-center space-x-3">
              <span className="text-3xl">{getCoverIcon(notebook.colorTheme)}</span>
              <div>
                <h1 className="text-2xl font-bold text-gray-800">{notebook.title}</h1>
                <p className="text-sm text-gray-600">{notebook.description}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-6 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="sections">Sections & Pages</TabsTrigger>
            <TabsTrigger value="reader">Note Reader</TabsTrigger>
            <TabsTrigger value="reflections">Reflections</TabsTrigger>
            <TabsTrigger value="progress">Progress</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <NotebookOverview notebook={notebook} />
          </TabsContent>

          <TabsContent value="sections" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Sections & Pages</h2>
              <Button onClick={() => setIsCreateSectionOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                New Section
              </Button>
            </div>

            <SectionsView 
              sections={notebook.sections}
              onCreatePage={(sectionId) => {
                setSelectedSectionId(sectionId);
                setIsCreatePageOpen(true);
              }}
              onSelectPageForReading={setSelectedPageForReading}
            />

            {/* Create Section Dialog */}
            <Dialog open={isCreateSectionOpen} onOpenChange={setIsCreateSectionOpen}>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create New Section</DialogTitle>
                </DialogHeader>
                <Form {...sectionForm}>
                  <form onSubmit={sectionForm.handleSubmit((data) => createSectionMutation.mutate(data))} className="space-y-4">
                    <FormField
                      control={sectionForm.control}
                      name="title"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Section Title</FormLabel>
                          <FormControl>
                            <Input placeholder="Chapter 1: Introduction" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={sectionForm.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Description (optional)</FormLabel>
                          <FormControl>
                            <Textarea placeholder="What this section covers..." {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="flex justify-end space-x-2">
                      <Button type="button" variant="outline" onClick={() => setIsCreateSectionOpen(false)}>
                        Cancel
                      </Button>
                      <Button type="submit" disabled={createSectionMutation.isPending}>
                        {createSectionMutation.isPending ? 'Creating...' : 'Create Section'}
                      </Button>
                    </div>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>

            {/* Create Page Dialog */}
            <Dialog open={isCreatePageOpen} onOpenChange={setIsCreatePageOpen}>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create New Page</DialogTitle>
                </DialogHeader>
                <Form {...pageForm}>
                  <form onSubmit={pageForm.handleSubmit((data) => {
                    if (selectedSectionId) {
                      createPageMutation.mutate({ sectionId: selectedSectionId, data });
                    }
                  })} className="space-y-4">
                    <FormField
                      control={pageForm.control}
                      name="title"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Page Title</FormLabel>
                          <FormControl>
                            <Input placeholder="My Learning Notes" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="flex justify-end space-x-2">
                      <Button type="button" variant="outline" onClick={() => {
                        setIsCreatePageOpen(false);
                        setSelectedSectionId(null);
                      }}>
                        Cancel
                      </Button>
                      <Button type="submit" disabled={createPageMutation.isPending}>
                        {createPageMutation.isPending ? 'Creating...' : 'Create Page'}
                      </Button>
                    </div>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </TabsContent>

          <TabsContent value="reader" className="space-y-6">
            {selectedPageForReading ? (
              <div className="relative">
                <Button
                  variant="outline"
                  onClick={() => setSelectedPageForReading(null)}
                  className="mb-4"
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Page Selection
                </Button>
                <NoteReader 
                  page={selectedPageForReading}
                  paperTheme="ruled"
                  showMetadata={true}
                />
              </div>
            ) : (
              <div className="space-y-6">
                <div className="text-center py-8">
                  <BookOpen className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-700 mb-2">Immersive Note Reader</h3>
                  <p className="text-gray-500 mb-6">Select any page from your sections to experience authentic paper-like reading</p>
                </div>

                {notebook.sections.map(section => (
                  <Card key={section.id}>
                    <CardHeader>
                      <CardTitle className="flex items-center space-x-2">
                        <div className="w-3 h-3 rounded-full bg-blue-500" />
                        <span>{section.title}</span>
                        <Badge variant="secondary">{section.pages.length} pages</Badge>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      {section.pages.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                          {section.pages.map(page => (
                            <PaperPageCard 
                              key={page.id} 
                              page={page} 
                              onSelectForReading={setSelectedPageForReading}
                            />
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-6 text-gray-500">
                          <FileText className="h-8 w-8 mx-auto mb-2 opacity-50" />
                          <p>No pages to read yet</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}

                {notebook.sections.length === 0 && (
                  <div className="text-center py-12">
                    <FileText className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-700 mb-2">No sections yet</h3>
                    <p className="text-gray-500 mb-4">Create sections and pages to start using the immersive reader</p>
                    <Button onClick={() => setActiveTab('sections')}>
                      Go to Sections
                    </Button>
                  </div>
                )}
              </div>
            )}
          </TabsContent>

          <TabsContent value="reflections" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Learning Reflections</h2>
              <Button onClick={() => setIsCreateReflectionOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                New Reflection
              </Button>
            </div>

            <ReflectionsView reflections={reflections} />

            {/* Create Reflection Dialog */}
            <Dialog open={isCreateReflectionOpen} onOpenChange={setIsCreateReflectionOpen}>
              <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                  <DialogTitle>Create Learning Reflection</DialogTitle>
                </DialogHeader>
                <Form {...reflectionForm}>
                  <form onSubmit={reflectionForm.handleSubmit((data) => createReflectionMutation.mutate(data))} className="space-y-4">
                    <FormField
                      control={reflectionForm.control}
                      name="title"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Reflection Title</FormLabel>
                          <FormControl>
                            <Input placeholder="What I learned today..." {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={reflectionForm.control}
                      name="content"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Your Reflection</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="Write about your learning experience..."
                              className="min-h-32"
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="flex justify-end space-x-2">
                      <Button type="button" variant="outline" onClick={() => setIsCreateReflectionOpen(false)}>
                        Cancel
                      </Button>
                      <Button type="submit" disabled={createReflectionMutation.isPending}>
                        {createReflectionMutation.isPending ? 'Creating...' : 'Create Reflection'}
                      </Button>
                    </div>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </TabsContent>

          <TabsContent value="progress">
            <ProgressView notebook={notebook} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

// Notebook overview component
function NotebookOverview({ notebook }: { notebook: EnhancedNotebook }) {
  const getColorValue = (theme: string): string => {
    const colors = {
      blue: '#3b82f6',
      green: '#10b981',
      red: '#ef4444',
      orange: '#f97316',
      purple: '#8b5cf6',
      teal: '#14b8a6'
    };
    return colors[theme as keyof typeof colors] || colors.blue;
  };

  const totalPages = notebook.sections.reduce((acc, section) => acc + section.pages.length, 0);
  const completedPages = notebook.sections.reduce((acc, section) => 
    acc + section.pages.filter(page => page.isCompleted).length, 0
  );

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <FileText className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm text-gray-600">Total Pages</p>
                <p className="text-2xl font-bold">{totalPages}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Bookmark className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm text-gray-600">Completed</p>
                <p className="text-2xl font-bold">{completedPages}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Clock className="h-5 w-5 text-purple-600" />
              <div>
                <p className="text-sm text-gray-600">Time Spent</p>
                <p className="text-2xl font-bold">{Math.floor(notebook.timeSpent / 60)}h</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Star className="h-5 w-5 text-orange-600" />
              <div>
                <p className="text-sm text-gray-600">Progress</p>
                <p className="text-2xl font-bold">
                  {totalPages > 0 ? Math.round((completedPages / totalPages) * 100) : 0}%
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {notebook.sections.slice(0, 3).map(section => (
              <div key={section.id} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: getColorValue(notebook.colorTheme) }} />
                <div>
                  <p className="font-medium">{section.title}</p>
                  <p className="text-sm text-gray-600">{section.pages.length} pages</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Sections view component
function SectionsView({ sections, onCreatePage, onSelectPageForReading }: { 
  sections: EnhancedSection[]; 
  onCreatePage: (sectionId: number) => void;
  onSelectPageForReading?: (page: SelectNotePage) => void;
}) {
  if (sections.length === 0) {
    return (
      <div className="text-center py-12">
        <FileText className="h-12 w-12 text-gray-300 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-gray-700 mb-2">No sections yet</h3>
        <p className="text-gray-500">Create your first section to start organizing your notes.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {sections.map(section => (
        <Card key={section.id}>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center space-x-2">
                <div className="w-3 h-3 rounded-full bg-blue-500" />
                <span>{section.title}</span>
              </CardTitle>
              <Button size="sm" onClick={() => onCreatePage(section.id)}>
                <Plus className="h-4 w-4 mr-2" />
                Add Page
              </Button>
            </div>
            {section.description && (
              <p className="text-sm text-gray-600">{section.description}</p>
            )}
          </CardHeader>
          <CardContent>
            {section.pages.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {section.pages.map(page => (
                  <PaperPageCard 
                    key={page.id} 
                    page={page} 
                    onSelectForReading={onSelectPageForReading}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <FileText className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p>No pages in this section yet</p>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

// Paper-like page card component
function PaperPageCard({ page, onSelectForReading }: { 
  page: SelectNotePage; 
  onSelectForReading?: (page: SelectNotePage) => void; 
}) {
  return (
    <div 
      className="relative cursor-pointer transition-all duration-300 hover:scale-[1.02] hover:shadow-xl group"
      onClick={() => onSelectForReading && onSelectForReading(page)}
    >
      {/* Realistic paper page */}
      <div 
        className="relative w-full h-48 rounded-lg overflow-hidden bg-gradient-to-br from-white to-gray-50"
        style={{
          boxShadow: `
            0 4px 16px -4px rgba(0,0,0,0.1),
            0 0 0 1px rgba(0,0,0,0.05),
            inset 0 1px 0 rgba(255,255,255,0.8)
          `
        }}
      >
        {/* Paper texture */}
        <div 
          className="absolute inset-0 opacity-[0.02]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 40 40'%3E%3Cg fill='%23000000' fill-opacity='0.03'%3E%3Cpath d='M0 0h40v40H0z'/%3E%3C/g%3E%3C/svg%3E")`,
            backgroundSize: '20px 20px'
          }}
        />

        {/* Paper lines */}
        <div className="absolute inset-4 opacity-[0.07]">
          <div className="h-full w-full" style={{
            backgroundImage: 'repeating-linear-gradient(transparent, transparent 19px, #3b82f6 19px, #3b82f6 20px)',
            backgroundSize: '100% 20px'
          }} />
        </div>

        {/* Left margin */}
        <div className="absolute left-6 top-0 w-px h-full bg-red-300 opacity-30" />

        {/* Read button overlay */}
        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 transition-all duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100">
          <Button variant="secondary" size="sm" className="shadow-lg">
            <BookOpen className="h-4 w-4 mr-2" />
            Read
          </Button>
        </div>

        {/* Content */}
        <div className="relative p-6 h-full flex flex-col">
          <h3 className="font-bold text-gray-800 mb-2 line-clamp-2 font-handwriting text-lg">
            {page.title}
          </h3>
          
          <div className="flex-1" />
          
          <div className="flex items-center justify-between text-xs text-gray-500">
            <span>
              {page.wordCount > 0 ? `${page.wordCount} words` : 'Empty page'}
            </span>
            {page.isCompleted && (
              <div className="w-2 h-2 rounded-full bg-green-500" />
            )}
          </div>
        </div>

        {/* Corner fold */}
        <div 
          className="absolute top-0 right-0 w-4 h-4 opacity-20"
          style={{
            background: 'linear-gradient(-45deg, transparent 40%, #cbd5e1 100%)',
            clipPath: 'polygon(100% 0, 0 100%, 100% 100%)'
          }}
        />
      </div>

      <div className="mt-2 text-center">
        <p className="text-xs text-gray-400">
          {new Date(page.updatedAt).toLocaleDateString()}
        </p>
      </div>
    </div>
  );
}

// Reflections view component
function ReflectionsView({ reflections }: { reflections: SelectLearningReflection[] }) {
  if (reflections.length === 0) {
    return (
      <div className="text-center py-12">
        <MessageCircle className="h-12 w-12 text-gray-300 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-gray-700 mb-2">No reflections yet</h3>
        <p className="text-gray-500">Start reflecting on your learning journey.</p>
      </div>
    );
  }

  const getReflectionIcon = (type: string) => {
    switch (type) {
      case 'success': return '🎉';
      case 'struggle': return '💪';
      case 'question': return '❓';
      default: return '💭';
    }
  };

  return (
    <div className="space-y-4">
      {reflections.map(reflection => (
        <Card key={reflection.id} className="hover:shadow-lg transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-start space-x-4">
              <div className="text-2xl">{getReflectionIcon(reflection.reflectionType)}</div>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-gray-800">{reflection.title}</h3>
                  <span className="text-xs text-gray-500">
                    {new Date(reflection.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-gray-700 mb-3 leading-relaxed font-['Caveat'] text-lg">
                  {reflection.content}
                </p>
                {reflection.tags && reflection.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {reflection.tags.map((tag, index) => (
                      <Badge key={index} variant="secondary" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

// Progress view component
function ProgressView({ notebook }: { notebook: EnhancedNotebook }) {
  const totalPages = notebook.sections.reduce((acc, section) => acc + section.pages.length, 0);
  const completedPages = notebook.sections.reduce((acc, section) => 
    acc + section.pages.filter(page => page.isCompleted).length, 0
  );
  const progressPercentage = totalPages > 0 ? (completedPages / totalPages) * 100 : 0;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Learning Progress</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm text-gray-600 mb-2">
                <span>Overall Progress</span>
                <span>{Math.round(progressPercentage)}%</span>
              </div>
              <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-blue-500 to-green-500 rounded-full transition-all duration-300"
                  style={{ width: `${progressPercentage}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
              <div className="text-center">
                <p className="text-2xl font-bold text-blue-600">{totalPages}</p>
                <p className="text-sm text-gray-600">Total Pages</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-green-600">{completedPages}</p>
                <p className="text-sm text-gray-600">Completed</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-purple-600">{Math.floor(notebook.timeSpent / 60)}h</p>
                <p className="text-sm text-gray-600">Time Spent</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Section Progress */}
      <Card>
        <CardHeader>
          <CardTitle>Section Progress</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {notebook.sections.map(section => {
              const sectionProgress = section.pages.length > 0 
                ? (section.pages.filter(p => p.isCompleted).length / section.pages.length) * 100 
                : 0;

              return (
                <div key={section.id} className="space-y-2">
                  <div className="flex justify-between">
                    <span className="font-medium">{section.title}</span>
                    <span className="text-sm text-gray-600">
                      {section.pages.filter(p => p.isCompleted).length}/{section.pages.length} pages
                    </span>
                  </div>
                  <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-blue-500 rounded-full transition-all duration-300"
                      style={{ width: `${sectionProgress}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}