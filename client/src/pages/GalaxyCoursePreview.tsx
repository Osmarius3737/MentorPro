import { useRoute, useLocation } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import GalaxyMap from '@/components/GalaxyMap';
import { motion } from 'framer-motion';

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

export default function GalaxyCoursePreview() {
  const [, params] = useRoute('/galaxy/:courseId');
  const [, setLocation] = useLocation();
  const courseId = params?.courseId ? parseInt(params.courseId) : null;
  
  console.log('Galaxy page loaded with courseId:', courseId, 'params:', params);

  const { data: course, isLoading: courseLoading } = useQuery<Course>({
    queryKey: [`/api/courses/${courseId}`],
    enabled: !!courseId,
  });

  const { data: lessons = [], isLoading: lessonsLoading } = useQuery<Lesson[]>({
    queryKey: [`/api/courses/${courseId}/lessons`],
    enabled: !!courseId,
  });

  // Debug logging
  console.log('Galaxy Course Preview - Course:', course);
  console.log('Galaxy Course Preview - Course lessonTheme:', course?.lessonTheme);
  console.log('Galaxy Course Preview - Lessons:', lessons);
  console.log('Galaxy Course Preview - Course ID:', courseId);

  const handleLessonClick = (lessonId: number) => {
    setLocation(`/galaxy-lesson/${lessonId}`);
  };

  const handleBackToCourses = () => {
    setLocation('/courses');
  };

  if (courseLoading || lessonsLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-indigo-950 via-purple-900 to-black flex items-center justify-center">
        <motion.div
          className="text-white text-xl"
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          Initializing Galaxy Explorer...
        </motion.div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-indigo-950 via-purple-900 to-black flex items-center justify-center">
        <div className="text-white text-center">
          <h2 className="text-2xl font-bold mb-4">Galaxy Not Found</h2>
          <p className="text-gray-300 mb-6">This cosmic learning destination doesn't exist.</p>
          <Button onClick={handleBackToCourses} variant="outline" className="border-white/20 text-white">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Return to Galaxy Map
          </Button>
        </div>
      </div>
    );
  }

  // Only allow Galaxy-themed courses to use this view
  if (course.lessonTheme !== 'galaxy') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-indigo-950 via-purple-900 to-black flex items-center justify-center">
        <div className="text-white text-center">
          <h2 className="text-2xl font-bold mb-4">Access Denied</h2>
          <p className="text-gray-300 mb-6">This course is not configured for Galaxy theme.</p>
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
        className="absolute top-6 left-6 z-40"
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.5 }}
      >
        <Button
          onClick={handleBackToCourses}
          variant="outline"
          className="bg-black/50 border-white/20 text-white hover:bg-black/70 backdrop-blur-sm"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Exit Galaxy
        </Button>
      </motion.div>

      {/* Galaxy Map */}
      {course && (
        <GalaxyMap
          course={course}
          lessons={lessons}
          onLessonClick={handleLessonClick}
        />
      )}
    </div>
  );
}