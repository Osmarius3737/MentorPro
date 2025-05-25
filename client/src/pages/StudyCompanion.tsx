import React, { useState, useEffect } from 'react';
import { StudyCompanion } from '@/components/ai-tools/StudyCompanion';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/hooks/useAuth';
import { apiRequest } from '@/lib/queryClient';
import { useQuery } from '@tanstack/react-query';

export default function StudyCompanionPage() {
  const [, navigate] = useLocation();
  const { isAuthenticated, user } = useAuth();
  const [selectedCourseId, setSelectedCourseId] = useState<number | null>(null);
  const [selectedLessonId, setSelectedLessonId] = useState<number | null>(null);
  
  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login?redirect=/study-companion');
    }
  }, [isAuthenticated, navigate]);

  // Fetch user's enrolled courses
  const { data: enrollments = [] } = useQuery({
    queryKey: ['/api/users', user?.id, 'enrollments'],
    queryFn: async () => {
      if (!user?.id) return [];
      const response = await apiRequest(`/api/users/${user.id}/enrollments`);
      return response || [];
    },
    enabled: !!isAuthenticated && !!user?.id,
  });

  // Fetch selected course details
  const { data: selectedCourse } = useQuery({
    queryKey: ['/api/courses', selectedCourseId],
    queryFn: async () => {
      if (!selectedCourseId) return null;
      const response = await apiRequest(`/api/courses/${selectedCourseId}`);
      return response || null;
    },
    enabled: !!selectedCourseId,
  });

  // Fetch lessons for the selected course
  const { data: lessons = [] } = useQuery({
    queryKey: ['/api/courses', selectedCourseId, 'lessons'],
    queryFn: async () => {
      if (!selectedCourseId) return [];
      const response = await apiRequest(`/api/courses/${selectedCourseId}/lessons`);
      return response || [];
    },
    enabled: !!selectedCourseId,
  });

  // Get selected lesson
  const selectedLesson = lessons.find(lesson => lesson.id === selectedLessonId);

  return (
    <div className="container py-8 px-4 mx-auto max-w-6xl">
      <div className="flex flex-col space-y-4">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-500 to-indigo-700 bg-clip-text text-transparent">
          AI Study Companion
        </h1>
        
        <p className="text-gray-600">
          Get personalized help with your courses and lessons. Ask questions, get explanations, 
          and deepen your understanding with our AI-powered study companion.
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-4">
          <div className="lg:col-span-1">
            <Card className="p-4 h-full">
              <h2 className="text-xl font-semibold mb-4">Context Selection</h2>
              <p className="text-sm text-gray-500 mb-4">
                Select a course and lesson to provide context to your study companion
              </p>
              
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Course</label>
                  <select 
                    className="w-full p-2 border rounded-md mt-1" 
                    value={selectedCourseId || ''}
                    onChange={(e) => {
                      const value = e.target.value;
                      setSelectedCourseId(value ? parseInt(value) : null);
                      setSelectedLessonId(null);
                    }}
                  >
                    <option value="">Select a course</option>
                    {enrollments.map((enrollment) => (
                      <option key={enrollment.courseId} value={enrollment.courseId}>
                        {enrollment.course?.title || `Course #${enrollment.courseId}`}
                      </option>
                    ))}
                  </select>
                </div>
                
                {selectedCourseId && (
                  <div>
                    <label className="text-sm font-medium">Lesson</label>
                    <select 
                      className="w-full p-2 border rounded-md mt-1"
                      value={selectedLessonId || ''}
                      onChange={(e) => {
                        const value = e.target.value;
                        setSelectedLessonId(value ? parseInt(value) : null);
                      }}
                    >
                      <option value="">All lessons</option>
                      {lessons.map((lesson) => (
                        <option key={lesson.id} value={lesson.id}>
                          {lesson.title}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
                
                <div className="mt-6">
                  <h3 className="text-md font-medium mb-2">Selected Context</h3>
                  {selectedCourse ? (
                    <div className="bg-indigo-50 p-3 rounded-md">
                      <p className="text-sm font-medium">Course: {selectedCourse.title}</p>
                      {selectedLesson && (
                        <p className="text-sm mt-1">Lesson: {selectedLesson.title}</p>
                      )}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500">No course selected</p>
                  )}
                </div>
              </div>
            </Card>
          </div>
          
          <div className="lg:col-span-2">
            <StudyCompanion 
              courseContext={selectedCourse?.title}
              lessonContext={selectedLesson?.title}
              className="h-full"
            />
          </div>
        </div>
      </div>
    </div>
  );
}