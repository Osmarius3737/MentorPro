import React, { useState } from 'react';
import { useRoute, useLocation } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { ArrowLeft, Sword, Star, Trophy, Zap, CheckCircle } from 'lucide-react';

interface Lesson {
  id: number;
  title: string;
  courseId: number;
  lessonOrder: number;
  content: any;
  icon?: string;
}

interface Course {
  id: number;
  title: string;
  description: string;
  categoryId: number;
  lessonTheme?: string;
}

export default function PixelRPGLessonView() {
  const [, params] = useRoute('/pixel-lesson/:lessonId');
  const [, setLocation] = useLocation();
  const [questCompleted, setQuestCompleted] = useState(false);
  const [xpGained, setXpGained] = useState(0);
  
  const lessonId = params?.lessonId ? parseInt(params.lessonId) : null;

  const { data: lesson, isLoading: lessonLoading } = useQuery<Lesson>({
    queryKey: [`/api/lessons/${lessonId}`],
    enabled: !!lessonId,
  });

  const { data: course } = useQuery<Course>({
    queryKey: [`/api/courses/${lesson?.courseId}`],
    enabled: !!lesson?.courseId,
  });

  const handleCompleteQuest = () => {
    const baseXP = 100;
    const bonusXP = Math.floor(Math.random() * 50);
    const totalXP = baseXP + bonusXP;
    
    setXpGained(totalXP);
    setQuestCompleted(true);
    
    // Update hero XP in localStorage
    if (course?.id) {
      const savedHero = localStorage.getItem(`courseHero_${course.id}`);
      if (savedHero) {
        const hero = JSON.parse(savedHero);
        hero.xp += totalXP;
        
        // Level up logic
        const newLevel = Math.floor(hero.xp / 100) + 1;
        if (newLevel > hero.level) {
          hero.level = newLevel;
        }
        
        localStorage.setItem(`courseHero_${course.id}`, JSON.stringify(hero));
      }
    }
  };

  const handleReturnToMap = () => {
    if (course?.id) {
      setLocation(`/pixel/${course.id}`);
    } else {
      setLocation('/explore');
    }
  };

  if (lessonLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-800 to-black flex items-center justify-center">
        <motion.div
          className="text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <div className="relative mb-4">
            <motion.div
              className="w-16 h-16 border-4 border-yellow-400 border-t-transparent rounded-full"
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            />
            <Sword className="w-6 h-6 text-yellow-400 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
          </div>
          <motion.div
            className="text-white text-xl font-semibold pixel-font"
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            Loading Quest...
          </motion.div>
        </motion.div>
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-800 to-black flex items-center justify-center">
        <div className="text-white text-center">
          <Sword className="w-16 h-16 text-red-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-4 pixel-font">Quest Not Found</h2>
          <p className="text-gray-300 mb-6">This quest doesn't exist in our realm.</p>
          <Button onClick={() => setLocation('/explore')} variant="outline" className="border-white/20 text-white pixel-font">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Return to Town
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-800 to-black">
      {/* Quest Completion Modal */}
      {questCompleted && (
        <motion.div
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <motion.div
            className="bg-gradient-to-b from-yellow-600 to-orange-700 border-4 border-yellow-400 rounded-lg p-8 text-center max-w-md"
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", duration: 0.5 }}
          >
            <motion.div
              className="text-6xl mb-4"
              animate={{ rotate: [0, 360] }}
              transition={{ duration: 1 }}
            >
              🏆
            </motion.div>
            <h2 className="text-3xl font-bold text-white mb-4 pixel-font">QUEST COMPLETE!</h2>
            <div className="space-y-2 mb-6">
              <div className="text-white pixel-font">Experience Gained:</div>
              <motion.div
                className="text-4xl font-bold text-yellow-200 pixel-font"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.3, type: "spring" }}
              >
                +{xpGained} XP
              </motion.div>
            </div>
            <Button
              onClick={handleReturnToMap}
              className="bg-green-600 hover:bg-green-700 text-white pixel-font"
            >
              <Star className="w-4 h-4 mr-2" />
              Return to Adventure Map
            </Button>
          </motion.div>
        </motion.div>
      )}

      {/* Header */}
      <div className="relative overflow-hidden bg-gradient-to-r from-purple-900/20 via-blue-900/20 to-cyan-900/20">
        <div className="container mx-auto px-6 py-6">
          <div className="flex items-center justify-between mb-4">
            <Button
              onClick={handleReturnToMap}
              variant="outline"
              className="bg-black/50 border-yellow-400/30 text-yellow-400 hover:bg-yellow-400/10 pixel-font"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Map
            </Button>
            
            <Badge variant="outline" className="border-purple-400/50 text-purple-400 px-4 py-2 pixel-font">
              ⚔️ Active Quest
            </Badge>
          </div>

          <motion.div
            className="text-center"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h1 className="text-4xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 via-orange-400 to-red-400 mb-2 pixel-font">
              {lesson.title}
            </h1>
            <p className="text-gray-300 text-lg pixel-font">Quest #{lesson.lessonOrder}</p>
          </motion.div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          
          {/* Quest Info Panel */}
          <motion.div
            className="lg:col-span-1"
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <Card className="bg-black/60 border-blue-500/30 backdrop-blur-sm mb-4">
              <CardHeader>
                <CardTitle className="text-blue-400 pixel-font">Quest Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center">
                  <div className="text-4xl mb-2">⚔️</div>
                  <h3 className="text-white font-bold pixel-font">Current Quest</h3>
                  <p className="text-gray-300 text-sm pixel-font">Learning Adventure</p>
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-300 pixel-font">Difficulty</span>
                    <Badge className="bg-orange-600 text-white pixel-font">
                      Medium
                    </Badge>
                  </div>
                  
                  <div className="flex justify-between">
                    <span className="text-gray-300 pixel-font">Reward</span>
                    <span className="text-yellow-400 pixel-font">100+ XP</span>
                  </div>
                  
                  <div className="flex justify-between">
                    <span className="text-gray-300 pixel-font">Type</span>
                    <span className="text-blue-400 pixel-font">Knowledge</span>
                  </div>
                </div>

                <div className="pt-4 border-t border-gray-700">
                  <div className="text-center">
                    <div className="text-sm text-gray-400 pixel-font mb-2">Quest Progress</div>
                    <Progress value={questCompleted ? 100 : 0} className="h-3 bg-gray-800" />
                    <div className="text-xs text-gray-400 mt-1 pixel-font">
                      {questCompleted ? 'Complete!' : 'In Progress...'}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Main Quest Content */}
          <motion.div
            className="lg:col-span-3"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="bg-black/60 border-green-500/30 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-green-400 pixel-font flex items-center gap-2">
                  <Trophy className="w-5 h-5" />
                  Quest Briefing
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {/* Quest Content */}
                  <div className="bg-gray-800/50 rounded-lg p-6 border border-gray-700">
                    <div className="prose prose-invert max-w-none">
                      {lesson.content && typeof lesson.content === 'object' && lesson.content.content ? (
                        <div dangerouslySetInnerHTML={{ __html: lesson.content.content }} />
                      ) : (
                        <div className="text-gray-300">
                          <h3 className="text-white font-bold mb-4 pixel-font">Mission Objectives:</h3>
                          <ul className="space-y-2 pixel-font">
                            <li>• Study the provided learning materials</li>
                            <li>• Complete all interactive challenges</li>
                            <li>• Demonstrate understanding of key concepts</li>
                            <li>• Apply knowledge to practical scenarios</li>
                          </ul>
                          
                          <div className="mt-6 p-4 bg-blue-900/20 border border-blue-500/30 rounded-lg">
                            <h4 className="text-blue-400 font-bold mb-2 pixel-font">Quest Lore:</h4>
                            <p className="text-gray-300 pixel-font">
                              As a brave adventurer in the realm of knowledge, you must master the ancient arts 
                              contained within this sacred lesson. Complete the challenges ahead to prove your 
                              worth and gain the experience needed to face greater quests that await you.
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Quest Actions */}
                  {!questCompleted ? (
                    <div className="flex gap-4 justify-center">
                      <Button
                        onClick={handleCompleteQuest}
                        className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white pixel-font text-lg px-8 py-3"
                      >
                        <CheckCircle className="w-5 h-5 mr-2" />
                        Complete Quest
                      </Button>
                    </div>
                  ) : (
                    <div className="text-center">
                      <motion.div
                        className="inline-flex items-center gap-2 bg-green-600/20 border border-green-500/50 rounded-lg px-6 py-3"
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring" }}
                      >
                        <CheckCircle className="w-5 h-5 text-green-400" />
                        <span className="text-green-400 pixel-font">Quest Completed!</span>
                      </motion.div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  );
}