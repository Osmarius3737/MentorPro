
import { useState, useEffect } from 'react';
import { useAuth } from '@/components/AuthProvider';

export interface LessonProgress {
  lessonId: number;
  completed: boolean;
  rating?: number;
}

export const useProgress = (courseId: number) => {
  const [progress, setProgress] = useState<LessonProgress[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    if (user && courseId) {
      fetchProgress();
    }
  }, [user, courseId]);

  const fetchProgress = async () => {
    try {
      const response = await fetch(`/api/courses/${courseId}/progress`, {
        headers: {
          'Authorization': `Bearer ${user?.id}`,
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        setProgress(data);
      }
    } catch (error) {
      console.error('Error fetching progress:', error);
    } finally {
      setLoading(false);
    }
  };

  const markLessonComplete = async (lessonId: number) => {
    try {
      const response = await fetch(`/api/lessons/${lessonId}/complete`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user?.id}`,
        },
        body: JSON.stringify({ courseId }),
      });

      if (response.ok) {
        setProgress(prev => 
          prev.map(p => 
            p.lessonId === lessonId 
              ? { ...p, completed: true }
              : p
          )
        );
      }
    } catch (error) {
      console.error('Error marking lesson complete:', error);
    }
  };

  const isLessonComplete = (lessonId: number) => {
    return progress.find(p => p.lessonId === lessonId)?.completed || false;
  };

  return {
    progress,
    loading,
    markLessonComplete,
    isLessonComplete,
    refetch: fetchProgress,
  };
};
