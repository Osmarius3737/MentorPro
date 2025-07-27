import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';
import { BookOpen, Target, Brain, Zap, TrendingUp, Clock, Star, Trophy, CheckCircle, XCircle, RotateCcw, Eye, Plus } from 'lucide-react';

interface Word {
  id: number;
  text: string;
  definition: string;
  category: string;
  difficulty: number;
  languageId: string;
}

interface UserWordProgress {
  id: number;
  userId: string;
  languageId: string;
  wordId: number;
  status: 'learning' | 'known' | 'due' | 'new';
  lastSeen: string | null;
  nextReview: string | null;
  easeFactor: number;
  interval: number;
  repetitions: number;
  correctAnswers: number;
  wrongAnswers: number;
}

interface DashboardData {
  stats: {
    knownWords: number;
    learningWords: number;
    dueWords: number;
    totalWords: number;
    xp: number;
    level: number;
    streak: number;
  };
  wordsForReview: Array<{
    wordId: number;
    text: string;
    definition: string;
    category: string;
    status: string;
    nextReview: string | null;
  }>;
}

interface VocabularyDashboardProps {
  languageId: string;
  languageName: string;
  flag: string;
}

export default function VocabularyDashboard({ languageId, languageName, flag }: VocabularyDashboardProps) {
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [reviewWords, setReviewWords] = useState<any[]>([]);
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [isReviewing, setIsReviewing] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);
  const [newWord, setNewWord] = useState({ text: '', definition: '', category: 'general' });
  const [isAddingWord, setIsAddingWord] = useState(false);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    loadDashboardData();
    loadReviewWords();
  }, [languageId]);

  const loadDashboardData = async () => {
    try {
      const response = await fetch(`/api/dashboard/${languageId}`);
      if (response.ok) {
        const data = await response.json();
        setDashboardData(data);
      } else {
        // Create default dashboard data if none exists
        setDashboardData({
          stats: {
            knownWords: 0,
            learningWords: 0,
            dueWords: 0,
            totalWords: 0,
            xp: 0,
            level: 1,
            streak: 0
          },
          wordsForReview: []
        });
      }
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      toast({
        title: "Error",
        description: "Failed to load dashboard data",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const loadReviewWords = async () => {
    try {
      const response = await fetch(`/api/word-progress/${languageId}/review?limit=20`);
      if (response.ok) {
        const words = await response.json();
        setReviewWords(words);
      }
    } catch (error) {
      console.error('Error loading review words:', error);
    }
  };

  const handleWordResponse = async (result: 'correct' | 'wrong' | 'easy' | 'hard') => {
    if (!reviewWords[currentWordIndex]) return;

    const currentWord = reviewWords[currentWordIndex];
    
    try {
      const response = await fetch('/api/word-progress/update', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: '123456', // TODO: Get from auth
          languageId,
          wordId: currentWord.wordId,
          result
        })
      });

      if (response.ok) {
        // Show success feedback
        const resultMessages = {
          correct: "Correct! Keep it up! 📚",
          easy: "Too easy? Great memory! ⭐",
          wrong: "No worries, you'll get it next time! 💪",
          hard: "Challenging word noted, we'll review it more often! 🎯"
        };

        toast({
          title: "Response recorded",
          description: resultMessages[result],
        });

        // Move to next word or finish review
        if (currentWordIndex < reviewWords.length - 1) {
          setCurrentWordIndex(currentWordIndex + 1);
          setShowAnswer(false);
        } else {
          // Finish review session
          setIsReviewing(false);
          setCurrentWordIndex(0);
          setShowAnswer(false);
          await loadDashboardData(); // Refresh stats
          await loadReviewWords(); // Refresh review words

          toast({
            title: "Review session complete!",
            description: `You reviewed ${reviewWords.length} words. Great job!`,
          });
        }
      }
    } catch (error) {
      console.error('Error updating word progress:', error);
      toast({
        title: "Error",
        description: "Failed to update word progress",
        variant: "destructive"
      });
    }
  };

  const addNewWord = async () => {
    if (!newWord.text.trim() || !newWord.definition.trim()) {
      toast({
        title: "Error",
        description: "Please fill in both word and definition",
        variant: "destructive"
      });
      return;
    }

    try {
      const response = await fetch('/api/words', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text: newWord.text.trim(),
          definition: newWord.definition.trim(),
          category: newWord.category,
          languageId,
          difficulty: 1
        })
      });

      if (response.ok) {
        setNewWord({ text: '', definition: '', category: 'general' });
        setIsAddingWord(false);
        await loadDashboardData();
        await loadReviewWords();
        
        toast({
          title: "Word added successfully!",
          description: `"${newWord.text}" has been added to your vocabulary`,
        });
      }
    } catch (error) {
      console.error('Error adding word:', error);
      toast({
        title: "Error",
        description: "Failed to add word",
        variant: "destructive"
      });
    }
  };

  const initializeSampleWords = async () => {
    try {
      const response = await fetch('/api/words/bulk-import', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          languageId,
          words: languageId === 'fa' ? 
            [
              { text: 'سلام', definition: 'Hello, greeting', category: 'greetings', difficulty: 1 },
              { text: 'خوب', definition: 'Good, well', category: 'adjectives', difficulty: 1 },
              { text: 'آب', definition: 'Water', category: 'nouns', difficulty: 1 },
              { text: 'خانه', definition: 'House, home', category: 'nouns', difficulty: 2 },
              { text: 'کتاب', definition: 'Book', category: 'nouns', difficulty: 2 }
            ] : [
              { text: 'hello', definition: 'A greeting', category: 'greetings', difficulty: 1 },
              { text: 'good', definition: 'Positive, well', category: 'adjectives', difficulty: 1 },
              { text: 'water', definition: 'H2O, liquid', category: 'nouns', difficulty: 1 },
              { text: 'house', definition: 'Building for living', category: 'nouns', difficulty: 2 },
              { text: 'book', definition: 'Written work', category: 'nouns', difficulty: 2 }
            ]
        })
      });

      if (response.ok) {
        await loadDashboardData();
        await loadReviewWords();
        toast({
          title: "Sample words added!",
          description: "Your vocabulary now has some words to practice with",
        });
      }
    } catch (error) {
      console.error('Error adding sample words:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-emerald-500"></div>
      </div>
    );
  }

  const currentWord = reviewWords[currentWordIndex];
  const stats = dashboardData?.stats || { knownWords: 0, learningWords: 0, dueWords: 0, totalWords: 0, xp: 0, level: 1, streak: 0 };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <span className="text-4xl">{flag}</span>
            <h1 className="text-4xl font-bold text-gray-900">{languageName} Vocabulary</h1>
          </div>
          <p className="text-gray-600 text-lg">Track your vocabulary progress with spaced repetition learning</p>
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="review">Review ({reviewWords.length})</TabsTrigger>
            <TabsTrigger value="vocabulary">Vocabulary</TabsTrigger>
            <TabsTrigger value="progress">Progress</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="bg-gradient-to-br from-emerald-500 to-teal-600 text-white">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-emerald-100">Known Words</p>
                      <p className="text-3xl font-bold">{stats.knownWords}</p>
                    </div>
                    <CheckCircle className="h-8 w-8 text-emerald-200" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-blue-100">Learning</p>
                      <p className="text-3xl font-bold">{stats.learningWords}</p>
                    </div>
                    <Brain className="h-8 w-8 text-blue-200" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-orange-500 to-red-600 text-white">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-orange-100">Due for Review</p>
                      <p className="text-3xl font-bold">{stats.dueWords}</p>
                    </div>
                    <Clock className="h-8 w-8 text-orange-200" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-purple-500 to-pink-600 text-white">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-purple-100">Total Words</p>
                      <p className="text-3xl font-bold">{stats.totalWords}</p>
                    </div>
                    <BookOpen className="h-8 w-8 text-purple-200" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Progress and Streak */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Trophy className="h-5 w-5 text-emerald-600" />
                    Learning Progress
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between text-sm mb-2">
                        <span>Level {stats.level}</span>
                        <span>{stats.xp} XP</span>
                      </div>
                      <Progress value={(stats.xp % 1000) / 10} className="h-2" />
                      <p className="text-xs text-gray-500 mt-1">
                        {1000 - (stats.xp % 1000)} XP to next level
                      </p>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Zap className="h-4 w-4 text-orange-500" />
                      <span className="text-sm font-medium">{stats.streak} day streak</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Quick Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {reviewWords.length > 0 ? (
                    <Button 
                      onClick={() => setIsReviewing(true)} 
                      className="w-full bg-emerald-600 hover:bg-emerald-700"
                    >
                      <RotateCcw className="h-4 w-4 mr-2" />
                      Start Review Session ({reviewWords.length} words)
                    </Button>
                  ) : (
                    <Button 
                      onClick={initializeSampleWords}
                      className="w-full bg-emerald-600 hover:bg-emerald-700"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Add Sample Words to Get Started
                    </Button>
                  )}
                  
                  <Button 
                    onClick={() => setIsAddingWord(true)} 
                    variant="outline" 
                    className="w-full"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add New Word
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Review Tab */}
          <TabsContent value="review">
            {!isReviewing ? (
              <Card>
                <CardHeader>
                  <CardTitle>Review Session</CardTitle>
                </CardHeader>
                <CardContent>
                  {reviewWords.length > 0 ? (
                    <div className="text-center space-y-4">
                      <p className="text-lg">Ready to review {reviewWords.length} words?</p>
                      <Button 
                        onClick={() => setIsReviewing(true)} 
                        className="bg-emerald-600 hover:bg-emerald-700"
                      >
                        Start Review Session
                      </Button>
                    </div>
                  ) : (
                    <div className="text-center space-y-4">
                      <p className="text-lg text-gray-600">No words due for review right now!</p>
                      <p className="text-sm text-gray-500">Check back later or add more words to your vocabulary.</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardHeader>
                  <CardTitle className="flex justify-between items-center">
                    Review Session
                    <Badge variant="outline">
                      {currentWordIndex + 1} / {reviewWords.length}
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {currentWord && (
                    <div className="space-y-6">
                      <div className="text-center">
                        <h2 className="text-4xl font-bold text-gray-900 mb-4">
                          {currentWord.text}
                        </h2>
                        <Badge variant="secondary" className="mb-4">
                          {currentWord.category}
                        </Badge>
                      </div>

                      {!showAnswer ? (
                        <div className="text-center">
                          <Button 
                            onClick={() => setShowAnswer(true)}
                            className="bg-emerald-600 hover:bg-emerald-700"
                          >
                            <Eye className="h-4 w-4 mr-2" />
                            Show Definition
                          </Button>
                        </div>
                      ) : (
                        <div className="space-y-6">
                          <div className="text-center">
                            <p className="text-lg text-gray-700 mb-6">
                              {currentWord.definition}
                            </p>
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <Button 
                              onClick={() => handleWordResponse('wrong')}
                              variant="destructive"
                              className="h-12"
                            >
                              <XCircle className="h-4 w-4 mr-2" />
                              Don't Know
                            </Button>
                            <Button 
                              onClick={() => handleWordResponse('hard')}
                              variant="outline"
                              className="h-12"
                            >
                              Hard
                            </Button>
                            <Button 
                              onClick={() => handleWordResponse('correct')}
                              className="bg-emerald-600 hover:bg-emerald-700 h-12"
                            >
                              <CheckCircle className="h-4 w-4 mr-2" />
                              Know It
                            </Button>
                            <Button 
                              onClick={() => handleWordResponse('easy')}
                              className="bg-green-600 hover:bg-green-700 h-12"
                            >
                              <Star className="h-4 w-4 mr-2" />
                              Too Easy
                            </Button>
                          </div>
                        </div>
                      )}

                      <Progress value={((currentWordIndex + 1) / reviewWords.length) * 100} />
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Vocabulary Tab */}
          <TabsContent value="vocabulary">
            <Card>
              <CardHeader>
                <CardTitle>Vocabulary Management</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <Button onClick={() => setIsAddingWord(true)} className="bg-emerald-600 hover:bg-emerald-700">
                    <Plus className="h-4 w-4 mr-2" />
                    Add New Word
                  </Button>
                  
                  {stats.totalWords === 0 && (
                    <div className="text-center py-8">
                      <p className="text-gray-600 mb-4">No words in your vocabulary yet.</p>
                      <Button onClick={initializeSampleWords} variant="outline">
                        Add Sample Words
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Progress Tab */}
          <TabsContent value="progress">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-emerald-600" />
                  Learning Analytics
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-semibold mb-4">Vocabulary Distribution</h3>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span>Known Words</span>
                        <div className="flex items-center gap-2">
                          <div className="w-32 bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-emerald-500 h-2 rounded-full" 
                              style={{ width: `${stats.totalWords > 0 ? (stats.knownWords / stats.totalWords) * 100 : 0}%` }}
                            />
                          </div>
                          <span className="text-sm text-gray-600">{stats.knownWords}</span>
                        </div>
                      </div>
                      <div className="flex justify-between items-center">
                        <span>Learning</span>
                        <div className="flex items-center gap-2">
                          <div className="w-32 bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-blue-500 h-2 rounded-full" 
                              style={{ width: `${stats.totalWords > 0 ? (stats.learningWords / stats.totalWords) * 100 : 0}%` }}
                            />
                          </div>
                          <span className="text-sm text-gray-600">{stats.learningWords}</span>
                        </div>
                      </div>
                      <div className="flex justify-between items-center">
                        <span>Due for Review</span>
                        <div className="flex items-center gap-2">
                          <div className="w-32 bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-orange-500 h-2 rounded-full" 
                              style={{ width: `${stats.totalWords > 0 ? (stats.dueWords / stats.totalWords) * 100 : 0}%` }}
                            />
                          </div>
                          <span className="text-sm text-gray-600">{stats.dueWords}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Add Word Dialog */}
        <AlertDialog open={isAddingWord} onOpenChange={setIsAddingWord}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Add New Word</AlertDialogTitle>
              <AlertDialogDescription>
                Add a new word to your {languageName} vocabulary.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium">Word</label>
                <Input
                  value={newWord.text}
                  onChange={(e) => setNewWord({ ...newWord, text: e.target.value })}
                  placeholder="Enter the word"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Definition</label>
                <Input
                  value={newWord.definition}
                  onChange={(e) => setNewWord({ ...newWord, definition: e.target.value })}
                  placeholder="Enter the definition"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Category</label>
                <Select value={newWord.category} onValueChange={(value) => setNewWord({ ...newWord, category: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="general">General</SelectItem>
                    <SelectItem value="nouns">Nouns</SelectItem>
                    <SelectItem value="verbs">Verbs</SelectItem>
                    <SelectItem value="adjectives">Adjectives</SelectItem>
                    <SelectItem value="greetings">Greetings</SelectItem>
                    <SelectItem value="food">Food</SelectItem>
                    <SelectItem value="family">Family</SelectItem>
                    <SelectItem value="travel">Travel</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={addNewWord}>Add Word</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}