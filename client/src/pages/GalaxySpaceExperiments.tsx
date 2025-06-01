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
import { ArrowLeft, Plus, Rocket, Brain, FileQuestion, Trash2 } from 'lucide-react';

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

interface TrainingModule {
  id: string;
  front: string;
  back: string;
  missionId?: number;
  createdAt: Date;
}

interface SpaceQuiz {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation?: string;
  missionId?: number;
  createdAt: Date;
}

export default function GalaxySpaceExperiments() {
  const [, params] = useRoute('/galaxy/:courseId/experiments');
  const [, setLocation] = useLocation();
  const [trainingModules, setTrainingModules] = useState<TrainingModule[]>([]);
  const [spaceQuizzes, setSpaceQuizzes] = useState<SpaceQuiz[]>([]);
  const [newModule, setNewModule] = useState({ front: '', back: '' });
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

  const handleCreateModule = () => {
    if (!newModule.front.trim() || !newModule.back.trim()) return;
    
    const module: TrainingModule = {
      id: Date.now().toString(),
      front: newModule.front,
      back: newModule.back,
      createdAt: new Date(),
    };
    
    setTrainingModules([...trainingModules, module]);
    setNewModule({ front: '', back: '' });
  };

  const handleCreateQuiz = () => {
    if (!newQuiz.question.trim() || newQuiz.options.some(opt => !opt.trim())) return;
    
    const quiz: SpaceQuiz = {
      id: Date.now().toString(),
      question: newQuiz.question,
      options: [...newQuiz.options],
      correctAnswer: newQuiz.correctAnswer,
      explanation: newQuiz.explanation,
      createdAt: new Date(),
    };
    
    setSpaceQuizzes([...spaceQuizzes, quiz]);
    setNewQuiz({
      question: '',
      options: ['', '', '', ''],
      correctAnswer: 0,
      explanation: ''
    });
  };

  const handleDeleteModule = (id: string) => {
    setTrainingModules(trainingModules.filter(module => module.id !== id));
  };

  const handleDeleteQuiz = (id: string) => {
    setSpaceQuizzes(spaceQuizzes.filter(quiz => quiz.id !== id));
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-950 via-purple-900 to-black">
      <div className="container mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-8">
          <Button
            onClick={() => setLocation(`/galaxy/${courseId}`)}
            variant="outline"
            className="bg-black/50 border-purple-400/30 text-purple-400 hover:bg-purple-400/10"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Galaxy
          </Button>
          
          <Badge variant="outline" className="border-yellow-400/50 text-yellow-400 px-4 py-2">
            🧪 Space Experiments
          </Badge>
        </div>

        <motion.div
          className="text-center mb-8"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 via-orange-400 to-purple-400 mb-2">
            Training Simulations
          </h1>
          <p className="text-purple-300">Create custom training modules from {course?.title} mission data</p>
        </motion.div>

        <Tabs defaultValue="modules" className="w-full">
          <TabsList className="grid w-full grid-cols-2 bg-black/60 border border-gray-700">
            <TabsTrigger 
              value="modules" 
              className="data-[state=active]:bg-purple-600 data-[state=active]:text-white"
            >
              <Brain className="w-4 h-4 mr-2" />
              Training Modules
            </TabsTrigger>
            <TabsTrigger 
              value="quizzes"
              className="data-[state=active]:bg-yellow-600 data-[state=active]:text-white"
            >
              <FileQuestion className="w-4 h-4 mr-2" />
              Space Quizzes
            </TabsTrigger>
          </TabsList>

          <TabsContent value="modules" className="mt-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <motion.div
                className="lg:col-span-1"
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
              >
                <Card className="bg-black/60 border-purple-500/30 backdrop-blur-sm">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-white">
                      <Plus className="w-5 h-5 text-purple-400" />
                      New Training Module
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <label className="text-sm text-gray-300 mb-2 block">Challenge</label>
                      <Textarea
                        value={newModule.front}
                        onChange={(e) => setNewModule({ ...newModule, front: e.target.value })}
                        placeholder="Mission challenge or question..."
                        className="bg-gray-800/50 border-gray-600 text-white placeholder-gray-400"
                        rows={3}
                      />
                    </div>
                    <div>
                      <label className="text-sm text-gray-300 mb-2 block">Solution</label>
                      <Textarea
                        value={newModule.back}
                        onChange={(e) => setNewModule({ ...newModule, back: e.target.value })}
                        placeholder="Mission solution or answer..."
                        className="bg-gray-800/50 border-gray-600 text-white placeholder-gray-400"
                        rows={3}
                      />
                    </div>
                    <Button
                      onClick={handleCreateModule}
                      disabled={!newModule.front.trim() || !newModule.back.trim()}
                      className="w-full bg-purple-600 hover:bg-purple-700 text-white disabled:opacity-50"
                    >
                      <Rocket className="w-4 h-4 mr-2" />
                      Create Training Module
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div
                className="lg:col-span-2"
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <Card className="bg-black/60 border-blue-500/30 backdrop-blur-sm">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-white">
                      <Brain className="w-5 h-5 text-blue-400" />
                      Training Arsenal ({trainingModules.length})
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {trainingModules.length === 0 ? (
                      <p className="text-gray-400 text-center py-8">No training modules created. Begin building your mission simulations!</p>
                    ) : (
                      <div className="grid gap-4">
                        {trainingModules.map((module) => (
                          <motion.div
                            key={module.id}
                            className="p-4 bg-gray-800/50 rounded-lg"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                          >
                            <div className="flex justify-between items-start mb-3">
                              <Badge variant="outline" className="border-purple-400/50 text-purple-400 text-xs">
                                Module #{module.id.slice(-4)}
                              </Badge>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleDeleteModule(module.id)}
                                className="text-red-400 hover:text-red-300 hover:bg-red-400/10"
                              >
                                <Trash2 className="w-3 h-3" />
                              </Button>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <h4 className="text-purple-400 font-medium text-sm mb-1">Challenge</h4>
                                <p className="text-gray-300 text-sm">{module.front}</p>
                              </div>
                              <div>
                                <h4 className="text-blue-400 font-medium text-sm mb-1">Solution</h4>
                                <p className="text-gray-300 text-sm">{module.back}</p>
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
              <motion.div
                className="lg:col-span-1"
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
              >
                <Card className="bg-black/60 border-yellow-500/30 backdrop-blur-sm">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-white">
                      <Plus className="w-5 h-5 text-yellow-400" />
                      New Space Quiz
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <label className="text-sm text-gray-300 mb-2 block">Mission Challenge</label>
                      <Textarea
                        value={newQuiz.question}
                        onChange={(e) => setNewQuiz({ ...newQuiz, question: e.target.value })}
                        placeholder="Enter your space mission challenge..."
                        className="bg-gray-800/50 border-gray-600 text-white placeholder-gray-400"
                        rows={2}
                      />
                    </div>
                    
                    <div>
                      <label className="text-sm text-gray-300 mb-2 block">Response Options</label>
                      {newQuiz.options.map((option, index) => (
                        <div key={index} className="flex items-center gap-2 mb-2">
                          <input
                            type="radio"
                            name="correctAnswer"
                            checked={newQuiz.correctAnswer === index}
                            onChange={() => setNewQuiz({ ...newQuiz, correctAnswer: index })}
                            className="text-yellow-400"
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
                      <label className="text-sm text-gray-300 mb-2 block">Mission Briefing (Optional)</label>
                      <Textarea
                        value={newQuiz.explanation}
                        onChange={(e) => setNewQuiz({ ...newQuiz, explanation: e.target.value })}
                        placeholder="Explain the mission strategy..."
                        className="bg-gray-800/50 border-gray-600 text-white placeholder-gray-400"
                        rows={2}
                      />
                    </div>

                    <Button
                      onClick={handleCreateQuiz}
                      disabled={!newQuiz.question.trim() || newQuiz.options.some(opt => !opt.trim())}
                      className="w-full bg-yellow-600 hover:bg-yellow-700 text-white disabled:opacity-50"
                    >
                      <Rocket className="w-4 h-4 mr-2" />
                      Create Space Quiz
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div
                className="lg:col-span-2"
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <Card className="bg-black/60 border-orange-500/30 backdrop-blur-sm">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-white">
                      <FileQuestion className="w-5 h-5 text-orange-400" />
                      Mission Challenges ({spaceQuizzes.length})
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {spaceQuizzes.length === 0 ? (
                      <p className="text-gray-400 text-center py-8">No space quizzes created. Begin designing mission challenges!</p>
                    ) : (
                      <div className="grid gap-4">
                        {spaceQuizzes.map((quiz) => (
                          <motion.div
                            key={quiz.id}
                            className="p-4 bg-gray-800/50 rounded-lg"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                          >
                            <div className="flex justify-between items-start mb-3">
                              <Badge variant="outline" className="border-yellow-400/50 text-yellow-400 text-xs">
                                Challenge #{quiz.id.slice(-4)}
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
                                  Mission Brief: {quiz.explanation}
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