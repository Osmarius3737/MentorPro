import React, { useState, useEffect } from 'react';
import { useRoute, useLocation } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowLeft } from 'lucide-react';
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

export default function DNACoursePreview() {
  const [, params] = useRoute('/dna/:courseId');
  const [, setLocation] = useLocation();
  
  const courseId = params?.courseId ? parseInt(params.courseId) : null;
  
  console.log('DNA page loaded with courseId:', courseId, 'params:', params);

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

  const handleBackToCourses = () => {
    setLocation('/courses');
  };

  if (courseLoading || lessonsLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-emerald-950 via-teal-900 to-black flex items-center justify-center">
        <motion.div
          className="text-white text-xl"
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          Sequencing DNA strands...
        </motion.div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-emerald-950 via-teal-900 to-black flex items-center justify-center">
        <div className="text-white text-center">
          <h2 className="text-2xl font-bold mb-4">DNA Sequence Not Found</h2>
          <p className="text-gray-300 mb-6">This molecular learning sequence doesn't exist.</p>
          <Button onClick={handleBackToCourses} variant="outline" className="border-white/20 text-white">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Return to Course Library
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
          <h2 className="text-2xl font-bold mb-4">Access Denied</h2>
          <p className="text-gray-300 mb-6">This course is not configured for DNA theme.</p>
          <Button onClick={() => setLocation(`/courses/${courseId}`)} variant="outline" className="border-white/20 text-white">
            <ArrowLeft className="w-4 h-4 mr-2" />
            View Standard Course
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative">
      {/* Back button overlay */}
      <motion.div
        className="absolute top-6 left-6 z-30"
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 1 }}
      >
        <Button
          onClick={handleBackToCourses}
          variant="outline"
          className="bg-black/50 border-white/20 text-white hover:bg-black/70 backdrop-blur-sm"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Courses
        </Button>
      </motion.div>

      {/* Course info panel */}
      <motion.div
        className="absolute top-6 right-6 z-30"
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 1 }}
      >
        <Card className="bg-black/50 border-white/20 backdrop-blur-sm">
          <CardContent className="p-4">
            <div className="text-white text-center">
              <h3 className="font-bold text-lg mb-1">{course.title}</h3>
              <p className="text-sm text-gray-300">DNA Learning Sequence</p>
              <div className="mt-3 text-xs text-gray-400">
                {lessons.length} Nucleotide Pairs
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* DNA Helix Component */}
      <DNAHelix 
        course={course} 
        lessons={lessons} 
        onLessonClick={handleLessonClick} 
      />
    </div>
  );
}