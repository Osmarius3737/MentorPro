import React, { useState, useEffect } from 'react';
import { useParams, useLocation } from 'wouter';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { 
  Eye, 
  Save, 
  Upload, 
  Users, 
  Star, 
  Coins,
  Sparkles,
  BarChart3,
  MessageSquare
} from 'lucide-react';

import BlockBasedEditor from '@/components/BlockBasedEditor';
import CourseRatingSystem from '@/components/CourseRatingSystem';
import MonetizationDashboard from '@/components/MonetizationDashboard';
import CollaborativeCourseEditor from '@/components/CollaborativeCourseEditor';
import CommunityLeaderboard from '@/components/CommunityLeaderboard';
import CoursePreview from '@/components/CoursePreview';

interface ContentBlock {
  id: string;
  type: 'text' | 'quiz' | 'flashcard' | 'video' | 'audio' | 'image';
  content: any;
  order: number;
}

interface Course {
  id: number;
  title: string;
  description: string;
  categoryId: number;
  authorId: string;
  price: number;
  estimatedTime: string;
  thumbnail?: string;
  published: boolean;
  rating: number;
  enrollmentCount: number;
  hashtags: string[];
  lessonTheme: string;
  createdAt: string;
  updatedAt: string;
}

interface Lesson {
  id: number;
  courseId: number;
  title: string;
  content: any;
  order: number;
  createdAt: string;
  updatedAt: string;
}

const EnhancedCourseEditor = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const [location, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [activeTab, setActiveTab] = useState('content');
  const [showPreview, setShowPreview] = useState(false);
  const [courseBlocks, setCourseBlocks] = useState<ContentBlock[]>([]);
  const [aiSuggestionsEnabled, setAiSuggestionsEnabled] = useState(true);

  // Fetch course data
  const { data: course, isLoading: courseLoading } = useQuery({
    queryKey: ['course', courseId],
    queryFn: () => fetch(`/api/courses/${courseId}`).then(res => res.json()),
    enabled: !!courseId
  });

  // Fetch lessons
  const { data: lessons = [], isLoading: lessonsLoading } = useQuery({
    queryKey: ['lessons', courseId],
    queryFn: () => fetch(`/api/courses/${courseId}/lessons`).then(res => res.json()),
    enabled: !!courseId
  });

  // Mock data for new features - in real implementation, these would be API calls
  const mockReviews = [
    {
      id: 1,
      userId: '1',
      userName: 'Jan Kowalski',
      userAvatar: '',
      rating: 5,
      title: 'Świetny kurs!',
      content: 'Bardzo dobrze wyjaśnione zagadnienia. Polecam wszystkim początkującym.',
      tags: ['dobrze-wyjasniione', 'praktyczne'],
      helpfulCount: 12,
      createdAt: '2024-01-15'
    }
  ];

  const mockUserStats = {
    currency: 1250,
    subscriptionType: 'free' as const,
    totalEarnings: 2840,
    coursesCreated: 3,
    studentsEnrolled: 145,
    averageRating: 4.7
  };

  const mockAchievements = [
    {
      id: '1',
      title: 'Pierwszy kurs',
      description: 'Utworzył pierwszy kurs na platformie',
      badge: '🎓',
      unlockedAt: '2024-01-10'
    },
    {
      id: '2',
      title: '100 uczniów',
      description: 'Zdobył 100 uczniów',
      badge: '👥',
      progress: 145,
      target: 100,
      unlockedAt: '2024-01-12'
    }
  ];

  const mockCollaborators = [
    {
      id: '1',
      userId: '2',
      userName: 'Anna Nowak',
      userAvatar: '',
      role: 'editor' as const,
      permissions: {
        canEdit: true,
        canInvite: false,
        canPublish: false,
        canDelete: false
      },
      acceptedAt: '2024-01-10',
      invitedBy: '1'
    }
  ];

  const mockChangeLog = [
    {
      id: '1',
      userId: '1',
      userName: 'Ty',
      changeType: 'lesson_added' as const,
      description: 'Dodano nową lekcję "Wprowadzenie"',
      timestamp: '2024-01-15T10:30:00Z'
    }
  ];

  // Save course mutation
  const saveMutation = useMutation({
    mutationFn: async (updatedCourse: Partial<Course>) => {
      const response = await fetch(`/api/courses/${courseId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedCourse)
      });
      if (!response.ok) throw new Error('Failed to save course');
      return response.json();
    },
    onSuccess: () => {
      toast({ title: 'Kurs został zapisany', description: 'Zmiany zostały pomyślnie zapisane' });
      queryClient.invalidateQueries({ queryKey: ['course', courseId] });
    },
    onError: () => {
      toast({ title: 'Błąd', description: 'Nie udało się zapisać kursu', variant: 'destructive' });
    }
  });

  // Publish course mutation
  const publishMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch(`/api/courses/${courseId}/publish`, {
        method: 'POST'
      });
      if (!response.ok) throw new Error('Failed to publish course');
      return response.json();
    },
    onSuccess: () => {
      toast({ title: 'Kurs opublikowany', description: 'Kurs jest teraz dostępny dla uczniów' });
      queryClient.invalidateQueries({ queryKey: ['course', courseId] });
    },
    onError: () => {
      toast({ title: 'Błąd', description: 'Nie udało się opublikować kursu', variant: 'destructive' });
    }
  });

  const handleSaveCourse = () => {
    if (course) {
      saveMutation.mutate(course);
    }
  };

  const handlePublishCourse = () => {
    publishMutation.mutate();
  };

  const handleBlocksChange = (newBlocks: ContentBlock[]) => {
    setCourseBlocks(newBlocks);
    // Auto-save blocks to course content
    if (course) {
      saveMutation.mutate({
        ...course,
        content: newBlocks
      });
    }
  };

  const handleSubmitReview = (review: any) => {
    toast({ title: 'Recenzja dodana', description: 'Dziękujemy za opinię!' });
  };

  const handleMarkHelpful = (reviewId: number) => {
    toast({ title: 'Oznaczono jako pomocne', description: 'Dziękujemy za feedback!' });
  };

  const handlePurchaseCurrency = (amount: number) => {
    toast({ title: 'Zakup przetwarzany', description: `Kupujesz ${amount} MentorCoins` });
  };

  const handleUpgradeSubscription = () => {
    toast({ title: 'Przekierowanie do płatności', description: 'Przejdź na Mentor+' });
  };

  const handleInviteCollaborator = (email: string, role: string) => {
    toast({ title: 'Zaproszenie wysłane', description: `Zaproszono ${email} jako ${role}` });
  };

  const handleUpdateCollaboratorRole = (collaboratorId: string, newRole: string) => {
    toast({ title: 'Rola zaktualizowana', description: 'Uprawnienia współpracownika zostały zmienione' });
  };

  const handleRemoveCollaborator = (collaboratorId: string) => {
    toast({ title: 'Współpracownik usunięty', description: 'Dostęp został cofnięty' });
  };

  const handleAddChangeLogEntry = (entry: any) => {
    // In real implementation, this would save to the database
    console.log('New change log entry:', entry);
  };

  if (courseLoading || lessonsLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p>Ładowanie kursu...</p>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold mb-4">Kurs nie został znaleziony</h2>
        <Button onClick={() => navigate('/courses')}>Powrót do kursów</Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">{course.title}</h1>
          <div className="flex items-center space-x-4 mt-2">
            <Badge variant={course.published ? "default" : "secondary"}>
              {course.published ? 'Opublikowany' : 'Szkic'}
            </Badge>
            <div className="flex items-center space-x-1 text-sm text-gray-600">
              <Users className="h-4 w-4" />
              <span>{course.enrollmentCount} uczniów</span>
            </div>
            <div className="flex items-center space-x-1 text-sm text-gray-600">
              <Star className="h-4 w-4 text-yellow-400" />
              <span>{course.rating.toFixed(1)}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            onClick={() => setShowPreview(!showPreview)}
          >
            <Eye className="h-4 w-4 mr-2" />
            {showPreview ? 'Edytor' : 'Podgląd'}
          </Button>
          <Button
            variant="outline"
            onClick={handleSaveCourse}
            disabled={saveMutation.isPending}
          >
            <Save className="h-4 w-4 mr-2" />
            Zapisz
          </Button>
          {!course.published && (
            <Button
              onClick={handlePublishCourse}
              disabled={publishMutation.isPending}
            >
              <Upload className="h-4 w-4 mr-2" />
              Opublikuj
            </Button>
          )}
        </div>
      </div>

      {/* Preview Mode */}
      {showPreview ? (
        <CoursePreview
          course={{
            ...course,
            authorName: 'Demo User',
            categoryName: 'Programming'
          }}
          lessons={lessons.map((lesson: any) => ({
            ...lesson,
            type: 'text' as const
          }))}
          isEnrolled={false}
          onEnroll={() => {}}
          onStartLesson={() => {}}
          mode="preview"
        />
      ) : (
        /* Editor Mode */
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="content">Treść</TabsTrigger>
            <TabsTrigger value="collaboration">Współpraca</TabsTrigger>
            <TabsTrigger value="reviews">Recenzje</TabsTrigger>
            <TabsTrigger value="monetization">Monetyzacja</TabsTrigger>
            <TabsTrigger value="analytics">Analityka</TabsTrigger>
            <TabsTrigger value="community">Społeczność</TabsTrigger>
          </TabsList>

          <TabsContent value="content" className="mt-6">
            <div className="space-y-6">
              {/* AI Suggestions Toggle */}
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Sparkles className="h-5 w-5 text-purple-500" />
                      <span className="font-medium">Sugestie AI</span>
                      <Badge variant="outline">Beta</Badge>
                    </div>
                    <Button
                      variant={aiSuggestionsEnabled ? "default" : "outline"}
                      size="sm"
                      onClick={() => setAiSuggestionsEnabled(!aiSuggestionsEnabled)}
                    >
                      {aiSuggestionsEnabled ? 'Włączone' : 'Wyłączone'}
                    </Button>
                  </div>
                  <p className="text-sm text-gray-600 mt-2">
                    AI automatycznie sugeruje quizy, fiszki i dodatkowe materiały na podstawie zawartości
                  </p>
                </CardContent>
              </Card>

              {/* Block-based Editor */}
              <BlockBasedEditor
                blocks={courseBlocks}
                onBlocksChange={handleBlocksChange}
                showAISuggestions={aiSuggestionsEnabled}
              />
            </div>
          </TabsContent>

          <TabsContent value="collaboration" className="mt-6">
            <CollaborativeCourseEditor
              courseId={course.id}
              collaborators={mockCollaborators}
              changeLog={mockChangeLog}
              currentUserId="1"
              isOwner={true}
              onInviteCollaborator={handleInviteCollaborator}
              onUpdateCollaboratorRole={handleUpdateCollaboratorRole}
              onRemoveCollaborator={handleRemoveCollaborator}
              onAddChangeLogEntry={handleAddChangeLogEntry}
            />
          </TabsContent>

          <TabsContent value="reviews" className="mt-6">
            <CourseRatingSystem
              courseId={course.id}
              averageRating={course.rating}
              totalReviews={mockReviews.length}
              reviews={mockReviews}
              userCanReview={false}
              onSubmitReview={handleSubmitReview}
              onMarkHelpful={handleMarkHelpful}
            />
          </TabsContent>

          <TabsContent value="monetization" className="mt-6">
            <MonetizationDashboard
              userStats={mockUserStats}
              achievements={mockAchievements}
              onPurchaseCurrency={handlePurchaseCurrency}
              onUpgradeSubscription={handleUpgradeSubscription}
            />
          </TabsContent>

          <TabsContent value="analytics" className="mt-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <BarChart3 className="h-5 w-5" />
                    <span>Statystyki kursu</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <div className="text-2xl font-bold">{course.enrollmentCount}</div>
                      <p className="text-sm text-gray-600">Zapisanych uczniów</p>
                    </div>
                    <div>
                      <div className="text-2xl font-bold">{course.rating.toFixed(1)}</div>
                      <p className="text-sm text-gray-600">Średnia ocena</p>
                    </div>
                    <div>
                      <div className="text-2xl font-bold">{mockUserStats.totalEarnings}</div>
                      <p className="text-sm text-gray-600">Łączne zarobki (MC)</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Postęp uczniów</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div>
                      <div className="flex justify-between text-sm">
                        <span>Ukończone</span>
                        <span>45%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div className="bg-green-500 h-2 rounded-full" style={{ width: '45%' }}></div>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-sm">
                        <span>W trakcie</span>
                        <span>35%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div className="bg-blue-500 h-2 rounded-full" style={{ width: '35%' }}></div>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-sm">
                        <span>Porzucone</span>
                        <span>20%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div className="bg-red-500 h-2 rounded-full" style={{ width: '20%' }}></div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Ostatnie opinie</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="border-l-4 border-green-500 pl-3">
                      <div className="font-medium">⭐⭐⭐⭐⭐</div>
                      <p className="text-sm text-gray-600">"Świetny kurs!"</p>
                      <p className="text-xs text-gray-500">Jan K.</p>
                    </div>
                    <div className="border-l-4 border-blue-500 pl-3">
                      <div className="font-medium">⭐⭐⭐⭐</div>
                      <p className="text-sm text-gray-600">"Bardzo pomocne"</p>
                      <p className="text-xs text-gray-500">Anna N.</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="community" className="mt-6">
            <CommunityLeaderboard
              creatorLeaderboard={[
                {
                  rank: 1,
                  userId: '1',
                  userName: 'Demo User',
                  score: 2850,
                  change: 2,
                  coursesCreated: 3,
                  studentsEnrolled: 145,
                  averageRating: 4.7,
                  badges: ['🏆', '⭐']
                }
              ]}
              learnerLeaderboard={[]}
              weeklyHighlights={{
                topCreator: {
                  rank: 1,
                  userId: '1',
                  userName: 'Demo User',
                  score: 2850,
                  change: 2,
                  badges: []
                },
                topLearner: {
                  rank: 1,
                  userId: '2',
                  userName: 'Jan Kowalski',
                  score: 1200,
                  change: 1,
                  badges: []
                },
                risingStars: []
              }}
              currentUser={{
                creatorRank: 1,
                score: 2850
              }}
            />
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
};

export default EnhancedCourseEditor;