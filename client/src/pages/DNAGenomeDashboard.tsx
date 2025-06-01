import React from 'react';
import { useRoute, useLocation } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Target, TrendingUp, Clock, Award, BarChart3, Activity } from 'lucide-react';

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

export default function DNAGenomeDashboard() {
  const [, params] = useRoute('/dna/:courseId/genome');
  const [, setLocation] = useLocation();
  
  const courseId = params?.courseId ? parseInt(params.courseId) : null;

  const { data: course } = useQuery<Course>({
    queryKey: [`/api/courses/${courseId}`],
    enabled: !!courseId,
  });

  const { data: lessons = [] } = useQuery<Lesson[]>({
    queryKey: [`/api/courses/${courseId}/lessons`],
    enabled: !!courseId,
  });

  // Real progress data from course and lessons
  const totalLessons = lessons.length;
  const completedLessons = 0; // TODO: Get actual user progress from backend
  const progressPercentage = totalLessons > 0 ? (completedLessons / totalLessons) * 100 : 0;
  
  // Calculate real stats based on actual course data
  const stats = {
    accuracy: completedLessons > 0 ? 0 : 0, // TODO: Calculate from actual quiz/lesson completion data
    streak: 0, // TODO: Get from user activity tracking
    timeSpent: 0, // TODO: Calculate from lesson engagement data
    rank: progressPercentage > 75 ? 'Advanced Researcher' : 
          progressPercentage > 50 ? 'Intermediate Researcher' : 
          progressPercentage > 25 ? 'Junior Researcher' : 'Novice Researcher'
  };

  const genomeMap = lessons.map((lesson, index) => ({
    id: lesson.id,
    title: lesson.title,
    position: index,
    completed: completedLessons > index,
    accuracy: 0, // TODO: Get from actual lesson performance data
    timeSpent: 0, // TODO: Get from lesson engagement tracking
  }));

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
          
          <Badge variant="outline" className="border-purple-400/50 text-purple-400 px-4 py-2">
            🧬 Genome Dashboard
          </Badge>
        </div>

        <motion.div
          className="text-center mb-8"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-cyan-400 to-emerald-400 mb-2">
            Genomic Analysis
          </h1>
          <p className="text-cyan-300">Course progression mapped as biological genome sequence</p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Stats Panel */}
          <motion.div
            className="lg:col-span-4 space-y-4"
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <Card className="bg-black/60 border-purple-500/30 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-white">
                  <BarChart3 className="w-5 h-5 text-purple-400" />
                  Research Statistics
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-3 bg-gray-800/50 rounded-lg">
                    <div className="text-2xl font-bold text-cyan-400">{progressPercentage.toFixed(0)}%</div>
                    <div className="text-xs text-gray-400">Genome Mapped</div>
                  </div>
                  <div className="text-center p-3 bg-gray-800/50 rounded-lg">
                    <div className="text-2xl font-bold text-emerald-400">{totalLessons}</div>
                    <div className="text-xs text-gray-400">Total Sequences</div>
                  </div>
                  <div className="text-center p-3 bg-gray-800/50 rounded-lg">
                    <div className="text-2xl font-bold text-orange-400">{completedLessons}</div>
                    <div className="text-xs text-gray-400">Completed</div>
                  </div>
                  <div className="text-center p-3 bg-gray-800/50 rounded-lg">
                    <div className="text-2xl font-bold text-yellow-400">{totalLessons - completedLessons}</div>
                    <div className="text-xs text-gray-400">Remaining</div>
                  </div>
                </div>
                
                <div className="pt-4 border-t border-gray-700">
                  <div className="flex items-center gap-2 mb-2">
                    <Award className="w-4 h-4 text-yellow-400" />
                    <span className="text-white font-medium">Research Level</span>
                  </div>
                  <Badge variant="outline" className="border-yellow-400/50 text-yellow-400">
                    {stats.rank}
                  </Badge>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-black/60 border-emerald-500/30 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-white">
                  <Activity className="w-5 h-5 text-emerald-400" />
                  Recent Activity
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {lessons.length === 0 ? (
                  <p className="text-gray-400 text-sm italic">No course activity yet</p>
                ) : (
                  <>
                    <div className="flex items-center gap-3 p-2 bg-gray-800/50 rounded">
                      <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                      <span className="text-sm text-gray-300">Course: {course?.title}</span>
                    </div>
                    <div className="flex items-center gap-3 p-2 bg-gray-800/50 rounded">
                      <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                      <span className="text-sm text-gray-300">{totalLessons} lessons available</span>
                    </div>
                    {lessons.slice(0, 2).map((lesson, index) => (
                      <div key={lesson.id} className="flex items-center gap-3 p-2 bg-gray-800/50 rounded">
                        <div className="w-2 h-2 bg-yellow-400 rounded-full"></div>
                        <span className="text-sm text-gray-300">Lesson: {lesson.title}</span>
                      </div>
                    ))}
                  </>
                )}
              </CardContent>
            </Card>
          </motion.div>

          {/* Genome Map */}
          <motion.div
            className="lg:col-span-8"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="bg-black/60 border-cyan-500/30 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-white">
                  <Target className="w-5 h-5 text-cyan-400" />
                  Course Genome Map
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {/* Overall Progress */}
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-white font-medium">Genome Sequencing Progress</span>
                      <span className="text-cyan-400">{completedLessons}/{totalLessons} sequences</span>
                    </div>
                    <Progress value={progressPercentage} className="h-3 bg-gray-800" />
                  </div>

                  {/* Genome Visualization */}
                  <div className="grid grid-cols-8 gap-2">
                    {genomeMap.map((item, index) => (
                      <motion.div
                        key={item.id}
                        className={`relative h-16 rounded-lg flex flex-col items-center justify-center cursor-pointer transition-all ${
                          item.completed
                            ? 'bg-gradient-to-br from-cyan-400/80 to-emerald-400/80 text-black'
                            : 'bg-gray-800/60 text-gray-400 border border-gray-600'
                        }`}
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ delay: index * 0.05 }}
                        whileHover={{ scale: 1.05 }}
                        title={item.title}
                      >
                        <div className="text-xs font-bold">
                          {index % 4 === 0 ? 'A' : index % 4 === 1 ? 'T' : index % 4 === 2 ? 'C' : 'G'}
                        </div>
                        <div className="text-xs">{index + 1}</div>
                        
                        {item.completed && (
                          <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full border border-white"></div>
                        )}
                      </motion.div>
                    ))}
                  </div>

                  {/* Real Course Metrics */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-gray-700">
                    <div className="text-center">
                      <div className="flex items-center justify-center gap-2 mb-1">
                        <TrendingUp className="w-4 h-4 text-green-400" />
                        <span className="text-sm text-gray-300">Course Progress</span>
                      </div>
                      <div className="text-lg font-bold text-green-400">{completedLessons}/{totalLessons}</div>
                    </div>
                    <div className="text-center">
                      <div className="flex items-center justify-center gap-2 mb-1">
                        <Clock className="w-4 h-4 text-blue-400" />
                        <span className="text-sm text-gray-300">Lessons Available</span>
                      </div>
                      <div className="text-lg font-bold text-blue-400">{totalLessons}</div>
                    </div>
                    <div className="text-center">
                      <div className="flex items-center justify-center gap-2 mb-1">
                        <Target className="w-4 h-4 text-purple-400" />
                        <span className="text-sm text-gray-300">Course Status</span>
                      </div>
                      <div className="text-lg font-bold text-purple-400">
                        {progressPercentage === 0 ? 'Not Started' : 
                         progressPercentage === 100 ? 'Complete' : 
                         `${progressPercentage.toFixed(0)}% Done`}
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  );
}