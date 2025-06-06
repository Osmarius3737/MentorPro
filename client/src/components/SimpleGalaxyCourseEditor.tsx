import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Label } from '@/components/ui/label';
import { Save, ArrowLeft, Plus, Edit, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { apiRequest, queryClient } from '@/lib/queryClient';
import AIContentGenerator from './AIContentGenerator';

interface Course {
  id?: number;
  title: string;
  description: string;
  categoryId: number;
  price: number;
  estimatedTime: string;
  thumbnail: string;
  published: boolean;
  lessonTheme: string;
}

interface Lesson {
  id: number;
  title: string;
  courseId: number;
  order: number;
  content: any;
}

interface GalaxyCourseEditorProps {
  course?: Course;
  lessons?: Lesson[];
  categories: any[];
  onSave: (course: Course) => void;
  onCancel: () => void;
  onEditLesson: (lessonId: number) => void;
  onCreateLesson: () => void;
  onDelete?: (courseId: number) => void;
}

export default function SimpleGalaxyCourseEditor({
  course,
  lessons = [],
  categories,
  onSave,
  onCancel,
  onEditLesson,
  onCreateLesson,
  onDelete
}: GalaxyCourseEditorProps) {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('details');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [courseLessons, setCourseLessons] = useState<Lesson[]>(lessons);

  const [formData, setFormData] = useState({
    title: course?.title || '',
    description: course?.description || '',
    categoryId: course?.categoryId?.toString() || '',
    price: course?.price?.toString() || '0',
    estimatedTime: course?.estimatedTime || '',
    thumbnail: course?.thumbnail || '',
    published: course?.published || false,
    lessonTheme: 'galaxy'
  });

  useEffect(() => {
    setCourseLessons(lessons);
  }, [lessons]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSwitchChange = (name: string, checked: boolean) => {
    setFormData(prev => ({ ...prev, [name]: checked }));
  };

  const handleDeleteLesson = async (lessonId: number) => {
    try {
      await apiRequest('DELETE', `/api/lessons/${lessonId}`);
      setCourseLessons(prev => prev.filter(lesson => lesson.id !== lessonId));
      
      toast({
        title: "Lesson Deleted",
        description: "The lesson has been removed successfully.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete lesson. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleDeleteCourse = async () => {
    if (!course?.id) return;
    
    if (!confirm("Are you sure you want to delete this entire galaxy course? This action cannot be undone.")) {
      return;
    }

    try {
      await apiRequest('DELETE', `/api/courses/${course.id}`);
      
      toast({
        title: "Galaxy Course Deleted",
        description: "The course has been permanently deleted.",
      });
      
      queryClient.invalidateQueries({ queryKey: ['/api/courses'] });
      queryClient.invalidateQueries({ queryKey: ['/api/courses/author'] });
      
      if (onDelete) {
        onDelete(course.id);
      } else {
        onCancel();
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete course. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleSave = async () => {
    if (!formData.title.trim() || !formData.description.trim() || !formData.categoryId) {
      toast({
        title: "Missing Information",
        description: "Please fill in title, description, and category.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const courseData = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        categoryId: parseInt(formData.categoryId),
        price: parseInt(formData.price) || 0,
        estimatedTime: formData.estimatedTime?.trim() || null,
        thumbnail: formData.thumbnail?.trim() || null,
        published: formData.published,
        lessonTheme: formData.lessonTheme,
      };

      let savedCourse;

      if (course?.id) {
        const response = await apiRequest('PUT', `/api/courses/${course.id}`, courseData);
        savedCourse = await response.json();
        queryClient.invalidateQueries({ queryKey: [`/api/courses/${course.id}`] });
      } else {
        const response = await apiRequest('POST', '/api/courses', courseData);
        savedCourse = await response.json();
        queryClient.invalidateQueries({ queryKey: ['/api/courses'] });
      }

      toast({
        title: "Course Saved",
        description: "Your course has been saved successfully.",
      });

      onSave(savedCourse);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save course. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900">
      <div className="container mx-auto px-6 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-4xl mx-auto"
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-cyan-400">
                {course?.id ? '🚀 Edit Course' : '🚀 Create New Course'}
              </h1>
              <p className="text-purple-200 mt-2">
                Create space-themed educational content
              </p>
            </div>
            <div className="flex gap-3">
              {course?.id && (
                <Button 
                  variant="destructive" 
                  onClick={handleDeleteCourse}
                  className="bg-red-700 hover:bg-red-600 border-red-600 text-white"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete Course
                </Button>
              )}
              <Button 
                variant="outline" 
                onClick={onCancel} 
                className="border-purple-400 text-purple-200 hover:bg-purple-800/20"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Cancel
              </Button>
            </div>
          </div>

          {/* Main Editor */}
          <Card className="bg-black/40 border-cyan-500/30 backdrop-blur-sm">
            <CardContent className="p-6">
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="grid w-full grid-cols-3 bg-purple-900/50 border border-purple-700">
                  <TabsTrigger value="details" className="data-[state=active]:bg-cyan-600">
                    📊 Course Details
                  </TabsTrigger>
                  <TabsTrigger value="lessons" className="data-[state=active]:bg-cyan-600">
                    🚀 Lessons
                  </TabsTrigger>
                  <TabsTrigger value="ai-generator" className="data-[state=active]:bg-cyan-600">
                    🤖 AI Helper
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="details" className="mt-6 space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div>
                        <Label className="text-purple-200">Course Title *</Label>
                        <Input
                          name="title"
                          value={formData.title}
                          onChange={handleInputChange}
                          placeholder="Enter course title..."
                          className="bg-purple-900/30 border-cyan-500/30 text-purple-100"
                        />
                      </div>

                      <div>
                        <Label className="text-purple-200">Category *</Label>
                        <Select value={formData.categoryId} onValueChange={(value) => handleSelectChange('categoryId', value)}>
                          <SelectTrigger className="bg-purple-900/30 border-cyan-500/30 text-purple-100">
                            <SelectValue placeholder="Select category" />
                          </SelectTrigger>
                          <SelectContent>
                            {categories.map((category) => (
                              <SelectItem key={category.id} value={category.id.toString()}>
                                {category.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label className="text-purple-200">Price</Label>
                          <Input
                            type="number"
                            name="price"
                            value={formData.price}
                            onChange={handleInputChange}
                            placeholder="0"
                            className="bg-purple-900/30 border-cyan-500/30 text-purple-100"
                          />
                        </div>
                        <div>
                          <Label className="text-purple-200">Duration</Label>
                          <Input
                            name="estimatedTime"
                            value={formData.estimatedTime}
                            onChange={handleInputChange}
                            placeholder="2 hours"
                            className="bg-purple-900/30 border-cyan-500/30 text-purple-100"
                          />
                        </div>
                      </div>

                      <div className="flex items-center justify-between p-4 bg-purple-900/20 rounded-lg">
                        <div>
                          <Label className="text-purple-200">Publish Course</Label>
                          <p className="text-sm text-purple-300">Make available to students</p>
                        </div>
                        <Switch
                          checked={formData.published}
                          onCheckedChange={(checked) => handleSwitchChange('published', checked)}
                        />
                      </div>
                    </div>

                    <div>
                      <Label className="text-purple-200">Description *</Label>
                      <Textarea
                        name="description"
                        value={formData.description}
                        onChange={handleInputChange}
                        placeholder="Describe your course..."
                        rows={8}
                        className="bg-purple-900/30 border-cyan-500/30 text-purple-100"
                      />
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="lessons" className="mt-6">
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-lg font-semibold text-cyan-400">Course Content</h3>
                        <p className="text-purple-300 text-sm">Add lessons with text, quizzes, and flashcards</p>
                      </div>
                      <Button 
                        onClick={onCreateLesson}
                        className="bg-cyan-600 hover:bg-cyan-700"
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Add Lesson
                      </Button>
                    </div>

                    <div className="space-y-3">
                      {courseLessons.map((lesson, index) => (
                        <Card key={lesson.id} className="bg-purple-900/30 border-purple-600 hover:border-cyan-500/50 transition-all">
                          <CardContent className="p-4">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 bg-cyan-600 rounded-full flex items-center justify-center text-white text-sm">
                                  {index + 1}
                                </div>
                                <div>
                                  <h4 className="font-medium text-cyan-300">{lesson.title}</h4>
                                  <p className="text-sm text-purple-300">Lesson {index + 1}</p>
                                </div>
                              </div>
                              
                              <div className="flex items-center gap-2">
                                <Button 
                                  size="sm" 
                                  onClick={() => onEditLesson(lesson.id)}
                                  className="bg-blue-600 hover:bg-blue-700"
                                >
                                  <Edit className="w-4 h-4 mr-1" />
                                  Edit
                                </Button>
                                <Button 
                                  size="sm" 
                                  variant="outline"
                                  onClick={() => handleDeleteLesson(lesson.id)}
                                  className="border-red-500 text-red-400 hover:bg-red-900/20"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>

                    {courseLessons.length === 0 && (
                      <div className="text-center py-12 border-2 border-dashed border-purple-600 rounded-lg">
                        <p className="text-purple-300 mb-4">No lessons added yet</p>
                        <Button 
                          onClick={onCreateLesson}
                          className="bg-cyan-600 hover:bg-cyan-700"
                        >
                          <Plus className="w-4 h-4 mr-2" />
                          Create Your First Lesson
                        </Button>
                      </div>
                    )}
                  </div>
                </TabsContent>

                <TabsContent value="ai-generator" className="mt-6">
                  <AIContentGenerator
                    theme="galaxy"
                    context={{
                      courseTitle: formData.title,
                      selectedStructure: 'sol'
                    }}
                    onContentGenerated={(content) => {
                      console.log('Generated content:', content);
                      toast({
                        title: "Content Generated",
                        description: "AI-generated content is ready to use.",
                      });
                    }}
                  />
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>

          {/* Save Button */}
          <div className="mt-8 flex justify-end">
            <Button
              onClick={handleSave}
              disabled={isSubmitting}
              className="px-8 py-3 bg-cyan-600 hover:bg-cyan-700 text-white"
            >
              {isSubmitting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
                  Saving...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Save Course
                </>
              )}
            </Button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}