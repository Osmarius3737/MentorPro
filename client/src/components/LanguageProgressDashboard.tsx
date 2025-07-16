import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BookOpen, Clock, Target, TrendingUp, Plus, Search, Star, Globe, ArrowRight } from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';

interface Language {
  id: string;
  name: string;
  nativeName: string;
  flag: string;
  direction: 'ltr' | 'rtl';
  family: string;
  difficultyLevel: number;
  totalSpeakers?: number;
}

interface UserLanguageProgress {
  id: number;
  userId: string;
  languageId: string;
  knownWords: number;
  lingqsCreated: number;
  wordsRead: number;
  minutesListened: number;
  lessonsCompleted: number;
  currentStreak: number;
  longestStreak: number;
  lastActivityAt: string;
  createdAt: string;
  updatedAt: string;
}

interface LingqWord {
  id: number;
  userId: string;
  languageId: string;
  word: string;
  translation: string;
  definition: string;
  status: 'new' | 'learning' | 'known';
  timesEncountered: number;
  timesReviewed: number;
  lastReviewed: string;
  nextReview: string;
  lessonId?: number;
  createdAt: string;
  updatedAt: string;
}

interface Course {
  id: number;
  title: string;
  description: string;
  thumbnail?: string;
  authorId: string;
  languageId?: string;
  type: string;
  lessonsCount?: number;
  enrollmentCount: number;
  rating: number;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

interface LanguageProgressDashboardProps {
  userId: string;
}

const LanguageProgressDashboard: React.FC<LanguageProgressDashboardProps> = ({ userId }) => {
  const [selectedLanguage, setSelectedLanguage] = useState<string>('');
  const [newWord, setNewWord] = useState({ word: '', translation: '', definition: '' });
  const queryClient = useQueryClient();

  // Fetch all languages
  const { data: languages = [], isLoading: languagesLoading } = useQuery<Language[]>({
    queryKey: ['/api/languages'],
    enabled: !!userId,
  });

  // Fetch user language progress
  const { data: userProgress = [], isLoading: progressLoading } = useQuery<UserLanguageProgress[]>({
    queryKey: ['/api/languages', userId, 'progress'],
    enabled: !!userId,
  });

  // Fetch vocabulary words for all languages
  const { data: lingqWords = [], isLoading: wordsLoading } = useQuery<LingqWord[]>({
    queryKey: ['/api/vocabulary-words'],
    enabled: !!userId,
  });

  // Fetch language courses for selected language
  const { data: languageCourses = [], isLoading: coursesLoading } = useQuery<Course[]>({
    queryKey: ['/api/courses/language', selectedLanguage],
    enabled: !!selectedLanguage,
  });

  // Mutation for creating language progress
  const createProgressMutation = useMutation({
    mutationFn: (data: { languageId: string }) => 
      apiRequest(`/api/languages/${userId}/progress`, 'POST', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/languages', userId, 'progress'] });
    },
  });

  // Mutation for updating language progress
  const updateProgressMutation = useMutation({
    mutationFn: (data: { languageId: string; updates: Partial<UserLanguageProgress> }) => 
      apiRequest(`/api/languages/${userId}/progress/${data.languageId}`, 'PUT', data.updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/languages', userId, 'progress'] });
    },
  });

  // Mutation for creating vocabulary word
  const createWordMutation = useMutation({
    mutationFn: (data: { userId: string; languageId: string; word: string; translation: string; definition: string }) => 
      apiRequest('/api/vocabulary-words', 'POST', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/vocabulary-words'] });
      setNewWord({ word: '', translation: '', definition: '' });
    },
  });

  // Set default selected language
  useEffect(() => {
    if (languages && languages.length > 0 && !selectedLanguage) {
      setSelectedLanguage(languages[0].id);
    }
  }, [languages, selectedLanguage]);

  const handleStartLearning = async (languageId: string) => {
    try {
      await createProgressMutation.mutateAsync({ languageId });
    } catch (error) {
      console.error('Error starting language learning:', error);
    }
  };

  const handleUpdateProgress = async (languageId: string, updates: Partial<UserLanguageProgress>) => {
    try {
      await updateProgressMutation.mutateAsync({ languageId, updates });
    } catch (error) {
      console.error('Error updating progress:', error);
    }
  };

  const handleCreateWord = async () => {
    if (!newWord.word || !newWord.translation || !selectedLanguage) return;

    try {
      await createWordMutation.mutateAsync({
        userId,
        languageId: selectedLanguage,
        word: newWord.word,
        translation: newWord.translation,
        definition: newWord.definition || '',
      });
    } catch (error) {
      console.error('Error creating LingQ word:', error);
    }
  };

  const getProgressForLanguage = (languageId: string) => {
    return userProgress?.find(p => p.languageId === languageId);
  };

  const getDifficultyColor = (level: number) => {
    switch (level) {
      case 1: return 'bg-green-500';
      case 2: return 'bg-yellow-500';
      case 3: return 'bg-orange-500';
      case 4: return 'bg-red-500';
      case 5: return 'bg-purple-500';
      default: return 'bg-gray-500';
    }
  };

  const getDifficultyText = (level: number) => {
    switch (level) {
      case 1: return 'Beginner';
      case 2: return 'Easy';
      case 3: return 'Intermediate';
      case 4: return 'Advanced';
      case 5: return 'Expert';
      default: return 'Unknown';
    }
  };

  if (languagesLoading || progressLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p>Loading language progress...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Language Learning Dashboard</h1>
        <div className="flex items-center space-x-2">
          <Globe className="h-6 w-6 text-blue-600" />
          <span className="text-sm text-gray-600">{languages.length} languages available</span>
        </div>
      </div>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="progress">Progress</TabsTrigger>
          <TabsTrigger value="vocabulary">Vocabulary</TabsTrigger>
          <TabsTrigger value="languages">Languages</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Languages Learning</CardTitle>
                <BookOpen className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{userProgress?.length || 0}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Words Known</CardTitle>
                <Target className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {userProgress?.reduce((total, progress) => total + progress.knownWords, 0) || 0}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Study Time</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {userProgress?.reduce((total, progress) => total + progress.minutesListened, 0) || 0}m
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Best Streak</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {userProgress?.length ? Math.max(...userProgress.map(p => p.longestStreak), 0) : 0}
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>Your language learning progress</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {userProgress?.slice(0, 5).map((progress) => {
                  const language = languages?.find(l => l.id === progress.languageId);
                  return (
                    <div key={progress.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center space-x-3">
                        <span className="text-2xl">{language?.flag}</span>
                        <div>
                          <p className="font-medium">{language?.name}</p>
                          <p className="text-sm text-gray-600">{progress.knownWords} words known</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-600">Streak: {progress.currentStreak}</p>
                        <p className="text-sm text-gray-600">{progress.lessonsCompleted} lessons</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="progress" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Language Progress</CardTitle>
              <CardDescription>Track your progress across different languages</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {languages?.map((language) => {
                  const progress = getProgressForLanguage(language.id);
                  return (
                    <div key={language.id} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center space-x-3">
                          <span className="text-2xl">{language.flag}</span>
                          <div>
                            <h3 className="font-medium">{language.name}</h3>
                            <p className="text-sm text-gray-600">{language.nativeName}</p>
                          </div>
                          <Badge className={`${getDifficultyColor(language.difficultyLevel)} text-white`}>
                            {getDifficultyText(language.difficultyLevel)}
                          </Badge>
                        </div>
                        {!progress ? (
                          <Button 
                            onClick={() => handleStartLearning(language.id)}
                            disabled={createProgressMutation.isPending}
                          >
                            <Plus className="h-4 w-4 mr-2" />
                            Start Learning
                          </Button>
                        ) : (
                          <div className="flex items-center space-x-3">
                            <div className="flex items-center space-x-2">
                              <Star className="h-4 w-4 text-yellow-500" />
                              <span className="text-sm">Current streak: {progress.currentStreak}</span>
                            </div>
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => window.location.href = `/course-creator?type=language&language=${language.id}`}
                            >
                              <ArrowRight className="h-4 w-4 mr-2" />
                              Continue Learning
                            </Button>
                          </div>
                        )}
                      </div>
                      
                      {progress && (
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                          <div className="text-center">
                            <p className="text-2xl font-bold text-blue-600">
                              {lingqWords?.filter(w => w.languageId === language.id && w.status === 'known').length || 0}
                            </p>
                            <p className="text-sm text-gray-600">Words Known</p>
                          </div>
                          <div className="text-center">
                            <p className="text-2xl font-bold text-green-600">
                              {lingqWords?.filter(w => w.languageId === language.id).length || 0}
                            </p>
                            <p className="text-sm text-gray-600">Vocab Cards</p>
                          </div>
                          <div className="text-center">
                            <p className="text-2xl font-bold text-purple-600">
                              {lingqWords?.filter(w => w.languageId === language.id && w.status === 'learning').length || 0}
                            </p>
                            <p className="text-sm text-gray-600">Learning</p>
                          </div>
                          <div className="text-center">
                            <p className="text-2xl font-bold text-orange-600">{progress.minutesListened}</p>
                            <p className="text-sm text-gray-600">Minutes Listened</p>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="vocabulary" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Vocabulary Management</CardTitle>
              <CardDescription>Track and manage your vocabulary learning progress</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center space-x-4">
                  <Select value={selectedLanguage} onValueChange={setSelectedLanguage}>
                    <SelectTrigger className="w-48">
                      <SelectValue placeholder="Select language" />
                    </SelectTrigger>
                    <SelectContent>
                      {languages?.map((language) => (
                        <SelectItem key={language.id} value={language.id}>
                          {language.flag} {language.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="border rounded-lg p-4">
                  <h3 className="font-medium mb-3">Add New Word</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <Input
                      placeholder="Word"
                      value={newWord.word}
                      onChange={(e) => setNewWord(prev => ({ ...prev, word: e.target.value }))}
                    />
                    <Input
                      placeholder="Translation"
                      value={newWord.translation}
                      onChange={(e) => setNewWord(prev => ({ ...prev, translation: e.target.value }))}
                    />
                    <Input
                      placeholder="Definition (optional)"
                      value={newWord.definition}
                      onChange={(e) => setNewWord(prev => ({ ...prev, definition: e.target.value }))}
                    />
                  </div>
                  <Button 
                    onClick={handleCreateWord}
                    disabled={!newWord.word || !newWord.translation || createWordMutation.isPending}
                    className="mt-3"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add Word
                  </Button>
                </div>

                {selectedLanguage && (
                  <div className="space-y-3">
                    <h3 className="font-medium">
                      Your Vocabulary ({lingqWords?.filter(word => word.languageId === selectedLanguage).length || 0})
                    </h3>
                    <div className="space-y-2">
                      {wordsLoading ? (
                        <p className="text-gray-600">Loading vocabulary...</p>
                      ) : !lingqWords || lingqWords.length === 0 ? (
                        <p className="text-gray-600">No vocabulary yet. Start adding some words!</p>
                      ) : (
                        lingqWords.filter(word => word.languageId === selectedLanguage).map((word) => (
                          <div key={word.id} className="flex items-center justify-between p-3 border rounded-lg">
                            <div>
                              <p className="font-medium">{word.word}</p>
                              <p className="text-sm text-gray-600">{word.translation}</p>
                              {word.definition && (
                                <p className="text-xs text-gray-500 mt-1">{word.definition}</p>
                              )}
                            </div>
                            <div className="text-right">
                              <Badge variant={word.status === 'known' ? 'default' : word.status === 'learning' ? 'secondary' : 'outline'}>
                                {word.status}
                              </Badge>
                              <p className="text-xs text-gray-500 mt-1">
                                Encountered: {word.timesEncountered}
                              </p>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="languages" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Available Languages</CardTitle>
              <CardDescription>Browse all available languages for learning</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {languages?.map((language) => (
                  <Card key={language.id} className="hover:shadow-md transition-shadow">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <span className="text-2xl">{language.flag}</span>
                          <div>
                            <CardTitle className="text-lg">{language.name}</CardTitle>
                            <CardDescription>{language.nativeName}</CardDescription>
                          </div>
                        </div>
                        <Badge className={`${getDifficultyColor(language.difficultyLevel)} text-white`}>
                          {getDifficultyText(language.difficultyLevel)}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <div className="space-y-2 text-sm text-gray-600">
                        <p>Family: {language.family}</p>
                        <p>Direction: {language.direction.toUpperCase()}</p>
                        {language.totalSpeakers && (
                          <p>Speakers: {language.totalSpeakers.toLocaleString()}</p>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                )) || []}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default LanguageProgressDashboard;