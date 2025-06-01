import React, { useState } from 'react';
import { useRoute, useLocation } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeft, Plus, Atom, Brain, FileQuestion, Trash2, Edit } from 'lucide-react';

interface Course {
  id: number;
  title: string;
  description: string;
  categoryId: number;
  lessonTheme?: string;
}

interface Lesson {
  id: number;
  title: string;
  courseId: number;
  lessonOrder: number;
  content: any;
  icon?: string;
}

interface Flashcard {
  id: string;
  front: string;
  back: string;
  lessonId?: number;
  createdAt: Date;
}

interface Quiz {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation?: string;
  lessonId?: number;
  createdAt: Date;
}

export default function DNACreateExperiment() {
  const [, params] = useRoute('/dna/:courseId/experiment');
  const [, setLocation] = useLocation();
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [newFlashcard, setNewFlashcard] = useState({ front: '', back: '' });
  const [newQuiz, setNewQuiz] = useState({
    question: '',
    options: ['', '', '', ''],
    correctAnswer: 0,
    explanation: ''
  });
  
  const courseId = params?.courseId ? parseInt(params.courseId) : null;

  const { data: course } = useQuery<Course>({
    queryKey: [`/api/courses/${courseId}`],
    enabled: !!courseId,
  });

  const { data: lessons = [] } = useQuery<Lesson[]>({
    queryKey: [`/api/courses/${courseId}/lessons`],
    enabled: !!courseId,
  });

  const handleCreateFlashcard = () => {
    if (!newFlashcard.front.trim() || !newFlashcard.back.trim()) return;
    
    const flashcard: Flashcard = {
      id: Date.now().toString(),
      front: newFlashcard.front,
      back: newFlashcard.back,
      createdAt: new Date(),
    };
    
    setFlashcards([...flashcards, flashcard]);
    setNewFlashcard({ front: '', back: '' });
  };

  const handleCreateQuiz = () => {
    if (!newQuiz.question.trim() || newQuiz.options.some(opt => !opt.trim())) return;
    
    const quiz: Quiz = {
      id: Date.now().toString(),
      question: newQuiz.question,
      options: [...newQuiz.options],
      correctAnswer: newQuiz.correctAnswer,
      explanation: newQuiz.explanation,
      createdAt: new Date(),
    };
    
    setQuizzes([...quizzes, quiz]);
    setNewQuiz({
      question: '',
      options: ['', '', '', ''],
      correctAnswer: 0,
      explanation: ''
    });
  };

  const handleDeleteFlashcard = (id: string) => {
    setFlashcards(flashcards.filter(fc => fc.id !== id));
  };

  const handleDeleteQuiz = (id: string) => {
    setQuizzes(quizzes.filter(quiz => quiz.id !== id));
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-950 via-teal-900 to-black">
      <div className="container mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <Button
            onClick={() => setLocation(`/dna/${courseId}`)}
            variant="outline"
            className="bg-black/50 border-cyan-400/30 text-cyan-400 hover:bg-cyan-400/10"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to DNA Lab
          </Button>
          
          <Badge variant="outline" className="border-orange-400/50 text-orange-400 px-4 py-2">
            🧫 Create Experiment
          </Badge>
        </div>

        <motion.div
          className="text-center mb-8"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-yellow-400 to-cyan-400 mb-2">
            Laboratory Experiments
          </h1>
          <p className="text-cyan-300">Create custom flashcards and quizzes from {course?.title} content</p>
        </motion.div>

        <Tabs defaultValue="flashcards" className="w-full">
          <TabsList className="grid w-full grid-cols-2 bg-black/60 border border-gray-700">
            <TabsTrigger 
              value="flashcards" 
              className="data-[state=active]:bg-cyan-600 data-[state=active]:text-white"
            >
              <Brain className="w-4 h-4 mr-2" />
              Flashcard Experiments
            </TabsTrigger>
            <TabsTrigger 
              value="quizzes"
              className="data-[state=active]:bg-orange-600 data-[state=active]:text-white"
            >
              <FileQuestion className="w-4 h-4 mr-2" />
              Quiz Experiments
            </TabsTrigger>
          </TabsList>

          <TabsContent value="flashcards" className="mt-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Create Flashcard */}
              <motion.div
                className="lg:col-span-1"
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
              >
                <Card className="bg-black/60 border-cyan-500/30 backdrop-blur-sm">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-white">
                      <Plus className="w-5 h-5 text-cyan-400" />
                      New Flashcard
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <label className="text-sm text-gray-300 mb-2 block">Front Side</label>
                      <Textarea
                        value={newFlashcard.front}
                        onChange={(e) => setNewFlashcard({ ...newFlashcard, front: e.target.value })}
                        placeholder="Question or term..."
                        className="bg-gray-800/50 border-gray-600 text-white placeholder-gray-400"
                        rows={3}
                      />
                    </div>
                    <div>
                      <label className="text-sm text-gray-300 mb-2 block">Back Side</label>
                      <Textarea
                        value={newFlashcard.back}
                        onChange={(e) => setNewFlashcard({ ...newFlashcard, back: e.target.value })}
                        placeholder="Answer or definition..."
                        className="bg-gray-800/50 border-gray-600 text-white placeholder-gray-400"
                        rows={3}
                      />
                    </div>
                    <Button
                      onClick={handleCreateFlashcard}
                      disabled={!newFlashcard.front.trim() || !newFlashcard.back.trim()}
                      className="w-full bg-cyan-600 hover:bg-cyan-700 text-white disabled:opacity-50"
                    >
                      <Atom className="w-4 h-4 mr-2" />
                      Create Flashcard
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Flashcard List */}
              <motion.div
                className="lg:col-span-2"
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <Card className="bg-black/60 border-emerald-500/30 backdrop-blur-sm">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-white">
                      <Brain className="w-5 h-5 text-emerald-400" />
                      Flashcard Collection ({flashcards.length})
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {flashcards.length === 0 ? (
                      <p className="text-gray-400 text-center py-8">No flashcards created yet. Start building your experiment!</p>
                    ) : (
                      <div className="grid gap-4">
                        {flashcards.map((flashcard) => (
                          <motion.div
                            key={flashcard.id}
                            className="p-4 bg-gray-800/50 rounded-lg"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                          >
                            <div className="flex justify-between items-start mb-3">
                              <Badge variant="outline" className="border-cyan-400/50 text-cyan-400 text-xs">
                                Flashcard #{flashcard.id.slice(-4)}
                              </Badge>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleDeleteFlashcard(flashcard.id)}
                                className="text-red-400 hover:text-red-300 hover:bg-red-400/10"
                              >
                                <Trash2 className="w-3 h-3" />
                              </Button>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <h4 className="text-cyan-400 font-medium text-sm mb-1">Front</h4>
                                <p className="text-gray-300 text-sm">{flashcard.front}</p>
                              </div>
                              <div>
                                <h4 className="text-emerald-400 font-medium text-sm mb-1">Back</h4>
                                <p className="text-gray-300 text-sm">{flashcard.back}</p>
                              </div>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            </div>
          </TabsContent>

          <TabsContent value="quizzes" className="mt-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Create Quiz */}
              <motion.div
                className="lg:col-span-1"
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
              >
                <Card className="bg-black/60 border-orange-500/30 backdrop-blur-sm">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-white">
                      <Plus className="w-5 h-5 text-orange-400" />
                      New Quiz Question
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <label className="text-sm text-gray-300 mb-2 block">Question</label>
                      <Textarea
                        value={newQuiz.question}
                        onChange={(e) => setNewQuiz({ ...newQuiz, question: e.target.value })}
                        placeholder="Enter your question..."
                        className="bg-gray-800/50 border-gray-600 text-white placeholder-gray-400"
                        rows={2}
                      />
                    </div>
                    
                    <div>
                      <label className="text-sm text-gray-300 mb-2 block">Answer Options</label>
                      {newQuiz.options.map((option, index) => (
                        <div key={index} className="flex items-center gap-2 mb-2">
                          <input
                            type="radio"
                            name="correctAnswer"
                            checked={newQuiz.correctAnswer === index}
                            onChange={() => setNewQuiz({ ...newQuiz, correctAnswer: index })}
                            className="text-orange-400"
                          />
                          <Input
                            value={option}
                            onChange={(e) => {
                              const newOptions = [...newQuiz.options];
                              newOptions[index] = e.target.value;
                              setNewQuiz({ ...newQuiz, options: newOptions });
                            }}
                            placeholder={`Option ${index + 1}...`}
                            className="bg-gray-800/50 border-gray-600 text-white placeholder-gray-400"
                          />
                        </div>
                      ))}
                    </div>

                    <div>
                      <label className="text-sm text-gray-300 mb-2 block">Explanation (Optional)</label>
                      <Textarea
                        value={newQuiz.explanation}
                        onChange={(e) => setNewQuiz({ ...newQuiz, explanation: e.target.value })}
                        placeholder="Explain the correct answer..."
                        className="bg-gray-800/50 border-gray-600 text-white placeholder-gray-400"
                        rows={2}
                      />
                    </div>

                    <Button
                      onClick={handleCreateQuiz}
                      disabled={!newQuiz.question.trim() || newQuiz.options.some(opt => !opt.trim())}
                      className="w-full bg-orange-600 hover:bg-orange-700 text-white disabled:opacity-50"
                    >
                      <Atom className="w-4 h-4 mr-2" />
                      Create Quiz
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Quiz List */}
              <motion.div
                className="lg:col-span-2"
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <Card className="bg-black/60 border-yellow-500/30 backdrop-blur-sm">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-white">
                      <FileQuestion className="w-5 h-5 text-yellow-400" />
                      Quiz Collection ({quizzes.length})
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {quizzes.length === 0 ? (
                      <p className="text-gray-400 text-center py-8">No quiz questions created yet. Start building your experiment!</p>
                    ) : (
                      <div className="grid gap-4">
                        {quizzes.map((quiz) => (
                          <motion.div
                            key={quiz.id}
                            className="p-4 bg-gray-800/50 rounded-lg"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                          >
                            <div className="flex justify-between items-start mb-3">
                              <Badge variant="outline" className="border-orange-400/50 text-orange-400 text-xs">
                                Quiz #{quiz.id.slice(-4)}
                              </Badge>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleDeleteQuiz(quiz.id)}
                                className="text-red-400 hover:text-red-300 hover:bg-red-400/10"
                              >
                                <Trash2 className="w-3 h-3" />
                              </Button>
                            </div>
                            <div>
                              <h4 className="text-yellow-400 font-medium mb-2">{quiz.question}</h4>
                              <div className="grid gap-1">
                                {quiz.options.map((option, index) => (
                                  <div
                                    key={index}
                                    className={`text-sm p-2 rounded ${
                                      index === quiz.correctAnswer
                                        ? 'bg-green-400/20 text-green-300'
                                        : 'text-gray-400'
                                    }`}
                                  >
                                    {index + 1}. {option}
                                  </div>
                                ))}
                              </div>
                              {quiz.explanation && (
                                <div className="mt-2 text-xs text-gray-400 italic">
                                  Explanation: {quiz.explanation}
                                </div>
                              )}
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}