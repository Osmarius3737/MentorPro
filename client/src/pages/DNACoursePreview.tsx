import React, { useState, useEffect } from 'react';
import { useRoute, useLocation } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Microscope, FlaskConical, Zap, Target, Atom } from 'lucide-react';
import DNAHelix from '../components/DNAHelix';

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

// DNA Progress Component
const DNAProgressTracker = ({ currentPairs, totalPairs, course }: { currentPairs: number, totalPairs: number, course: Course }) => {
  const nucleotides = ['A', 'T', 'C', 'G', 'A', 'T', 'C', 'G'];
  const progressPercentage = (currentPairs / totalPairs) * 100;
  
  return (
    <Card className="bg-black/60 border-cyan-500/30 backdrop-blur-sm">
      <CardContent className="p-4">
        <div className="flex items-center gap-3 mb-3">
          <Atom className="w-5 h-5 text-cyan-400" />
          <h3 className="text-white font-semibold">DNA Sequence Progress</h3>
        </div>
        
        {/* Interactive DNA Progress Helix */}
        <div className="relative mb-4">
          <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-cyan-400 via-teal-400 to-emerald-400 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${progressPercentage}%` }}
              transition={{ duration: 1.5, ease: "easeOut" }}
            />
          </div>
          
          {/* Nucleotide Milestones */}
          <div className="flex justify-between mt-2">
            {nucleotides.slice(0, Math.min(totalPairs, 8)).map((base, i) => (
              <motion.div
                key={i}
                className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold border-2 ${
                  i < currentPairs 
                    ? 'bg-cyan-400 text-black border-cyan-400 shadow-lg shadow-cyan-400/50' 
                    : 'bg-gray-700 text-gray-400 border-gray-600'
                }`}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: i * 0.1 }}
              >
                {base}
              </motion.div>
            ))}
          </div>
        </div>
        
        <div className="flex justify-between items-center text-sm">
          <span className="text-cyan-400">🧬 {currentPairs}/{totalPairs} Pairs Collected</span>
          <span className="text-gray-400">{progressPercentage.toFixed(0)}% Complete</span>
        </div>
      </CardContent>
    </Card>
  );
};

// Lab Stats Component
const LabStatsPanel = ({ course, lessons }: { course: Course, lessons: Lesson[] }) => {
  return (
    <Card className="bg-black/60 border-emerald-500/30 backdrop-blur-sm">
      <CardContent className="p-4">
        <div className="flex items-center gap-3 mb-4">
          <FlaskConical className="w-5 h-5 text-emerald-400" />
          <h3 className="text-white font-semibold">Lab Statistics</h3>
        </div>
        
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-orange-400" />
              <span className="text-gray-300 text-sm">Daily Streak</span>
            </div>
            <Badge variant="outline" className="border-orange-400/50 text-orange-400">
              🔥 3-day streak
            </Badge>
          </div>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Microscope className="w-4 h-4 text-purple-400" />
              <span className="text-gray-300 text-sm">Experiments</span>
            </div>
            <Badge variant="outline" className="border-purple-400/50 text-purple-400">
              🔬 2/{lessons.length} Complete
            </Badge>
          </div>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Target className="w-4 h-4 text-cyan-400" />
              <span className="text-gray-300 text-sm">Accuracy</span>
            </div>
            <Badge variant="outline" className="border-cyan-400/50 text-cyan-400">
              🎯 87% Precision
            </Badge>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

// DNA Lab Navigation
const DNALabNavigation = ({ onNavigate, courseId }: { onNavigate: (route: string) => void, courseId: number }) => {
  const navItems = [
    { icon: FlaskConical, label: 'Lab Home', route: `/dna/${courseId}`, color: 'text-cyan-400', description: 'Return to DNA strand' },
    { icon: Microscope, label: 'Lab Notes', route: `/dna/${courseId}/notes`, color: 'text-emerald-400', description: 'Personal course notes' },
    { icon: Target, label: 'Genome Dashboard', route: `/dna/${courseId}/genome`, color: 'text-purple-400', description: 'Progress analytics' },
    { icon: Atom, label: 'Create Experiment', route: `/dna/${courseId}/experiment`, color: 'text-orange-400', description: 'Build flashcards & quizzes' },
  ];

  return (
    <Card className="bg-black/60 border-teal-500/30 backdrop-blur-sm">
      <CardContent className="p-4">
        <div className="flex items-center gap-3 mb-4">
          <Atom className="w-5 h-5 text-teal-400" />
          <h3 className="text-white font-semibold">DNA Lab Tools</h3>
        </div>
        
        <div className="space-y-2">
          {navItems.map((item, index) => (
            <motion.button
              key={item.route}
              onClick={() => onNavigate(item.route)}
              className="w-full flex flex-col gap-1 p-3 rounded-lg bg-gray-800/50 hover:bg-gray-700/50 transition-colors group text-left"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <div className="flex items-center gap-3">
                <item.icon className={`w-5 h-5 ${item.color} group-hover:scale-110 transition-transform`} />
                <span className="text-gray-300 group-hover:text-white transition-colors font-medium">{item.label}</span>
              </div>
              <span className="text-xs text-gray-500 ml-8">{item.description}</span>
            </motion.button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default function DNACoursePreview() {
  const [, params] = useRoute('/dna/:courseId');
  const [, setLocation] = useLocation();
  
  const courseId = params?.courseId ? parseInt(params.courseId) : null;

  const { data: course, isLoading: courseLoading } = useQuery<Course>({
    queryKey: [`/api/courses/${courseId}`],
    enabled: !!courseId,
  });

  const { data: lessons = [], isLoading: lessonsLoading } = useQuery<Lesson[]>({
    queryKey: [`/api/courses/${courseId}/lessons`],
    enabled: !!courseId,
  });

  const handleLessonClick = (lessonId: number) => {
    setLocation(`/dna-lesson/${lessonId}`);
  };

  const handleNavigation = (route: string) => {
    setLocation(route);
  };

  const completedLessons = 0; // TODO: Get from user progress
  const totalPairs = lessons.length;

  if (courseLoading || lessonsLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-emerald-950 via-teal-900 to-black flex items-center justify-center">
        <motion.div
          className="text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <div className="relative mb-4">
            <motion.div
              className="w-16 h-16 border-4 border-cyan-400 border-t-transparent rounded-full"
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            />
            <Atom className="w-6 h-6 text-cyan-400 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
          </div>
          <motion.div
            className="text-white text-xl font-semibold"
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            Analyzing DNA sequence...
          </motion.div>
          <p className="text-cyan-300 mt-2">Preparing molecular structure</p>
        </motion.div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-emerald-950 via-teal-900 to-black flex items-center justify-center">
        <div className="text-white text-center">
          <Atom className="w-16 h-16 text-red-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-4">DNA Sequence Not Found</h2>
          <p className="text-gray-300 mb-6">This molecular learning sequence doesn't exist in our database.</p>
          <Button onClick={() => setLocation('/explore')} variant="outline" className="border-white/20 text-white">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Return to DNA Explorer
          </Button>
        </div>
      </div>
    );
  }

  // Only allow DNA-themed courses to use this view
  if (course.lessonTheme !== 'dna') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-emerald-950 via-teal-900 to-black flex items-center justify-center">
        <div className="text-white text-center">
          <FlaskConical className="w-16 h-16 text-yellow-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-4">Lab Access Restricted</h2>
          <p className="text-gray-300 mb-6">This course requires DNA lab clearance to access molecular view.</p>
          <Button onClick={() => setLocation(`/courses/${courseId}`)} variant="outline" className="border-white/20 text-white">
            <ArrowLeft className="w-4 h-4 mr-2" />
            View Standard Course
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-950 via-teal-900 to-black">
      {/* DNA Lab Header with Interactive Helix */}
      <motion.div
        className="relative overflow-hidden"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1 }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/10 via-teal-500/10 to-emerald-500/10" />
        
        <div className="relative z-10 container mx-auto px-6 py-8">
          <div className="flex items-center justify-between mb-6">
            <Button
              onClick={() => setLocation('/explore')}
              variant="outline"
              className="bg-black/50 border-cyan-400/30 text-cyan-400 hover:bg-cyan-400/10"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Exit DNA Lab
            </Button>
            
            <Badge variant="outline" className="border-emerald-400/50 text-emerald-400 px-4 py-2">
              🧬 Molecular Biology Lab
            </Badge>
          </div>
          
          {/* Animated DNA Title Header */}
          <div className="text-center mb-8">
            <motion.div
              className="relative inline-block"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.8 }}
            >
              <h1 className="text-4xl md:text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-teal-400 to-emerald-400 mb-2">
                {course.title}
              </h1>
              <div className="absolute -top-2 -left-2 w-full h-full">
                <motion.div
                  className="w-full h-1 bg-gradient-to-r from-cyan-400/30 to-emerald-400/30 rounded-full"
                  animate={{ 
                    boxShadow: [
                      '0 0 10px rgba(34, 211, 238, 0.5)',
                      '0 0 20px rgba(34, 211, 238, 0.8)',
                      '0 0 10px rgba(34, 211, 238, 0.5)'
                    ]
                  }}
                  transition={{ duration: 2, repeat: Infinity }}
                />
              </div>
            </motion.div>
            <p className="text-cyan-300 text-lg italic">Decode the building blocks of life!</p>
          </div>
        </div>
      </motion.div>

      {/* 3-Column Lab Layout */}
      <div className="container mx-auto px-6 pb-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[600px]">
          
          {/* Left: DNA Lab Tools (Navigation) */}
          <motion.div
            className="lg:col-span-3 space-y-4"
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
          >
            <DNALabNavigation onNavigate={handleNavigation} courseId={courseId || 0} />
          </motion.div>

          {/* Center: Course Content (Main Focus) */}
          <motion.div
            className="lg:col-span-6"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <DNAHelix 
              course={course} 
              lessons={lessons} 
              onLessonClick={handleLessonClick} 
            />
          </motion.div>

          {/* Right: User Dashboard (Progress/Stats) */}
          <motion.div
            className="lg:col-span-3 space-y-4"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.7 }}
          >
            <DNAProgressTracker 
              currentPairs={completedLessons} 
              totalPairs={totalPairs} 
              course={course} 
            />
            <LabStatsPanel course={course} lessons={lessons} />
          </motion.div>
          
        </div>
      </div>
    </div>
  );
}