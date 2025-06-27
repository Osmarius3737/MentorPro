import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  ArrowLeft, 
  Plus, 
  Save, 
  Eye, 
  Globe, 
  BookOpen, 
  Target,
  Edit,
  Trash2,
  Languages,
  Wand2,
  Sparkles,
  Heart,
  Star,
  Clock
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface LanguageThemeCourseEditorProps {
  course: any;
  lessons: any[];
  onSave: (course: any) => void;
  onCancel: () => void;
  onEditLesson: (lessonId: number) => void;
  onCreateLesson: () => void;
}

const LanguageThemeCourseEditor: React.FC<LanguageThemeCourseEditorProps> = ({
  course,
  lessons,
  onSave,
  onCancel,
  onEditLesson,
  onCreateLesson
}) => {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    title: course?.title || '',
    description: course?.description || '',
    hashtags: course?.hashtags || [],
    price: course?.price?.toString() || '0',
    estimatedTime: course?.estimatedTime || '30 minutes',
    thumbnail: course?.thumbnail || '',
    published: course?.published || false,
  });

  const [newHashtag, setNewHashtag] = useState('');

  useEffect(() => {
    console.log('🌍 Language Theme Course Editor loaded with course:', course);
  }, [course]);

  const handleSave = async () => {
    try {
      const updatedCourse = {
        ...course,
        ...formData,
        price: parseFloat(formData.price) || 0,
        hashtags: formData.hashtags
      };
      
      await onSave(updatedCourse);
      
      toast({
        title: "Course saved successfully",
        description: "Your language course has been updated.",
      });
    } catch (error) {
      toast({
        title: "Save failed", 
        description: "Could not save the course. Please try again.",
        variant: "destructive"
      });
    }
  };

  const handleAddHashtag = () => {
    if (newHashtag.trim() && !formData.hashtags.includes(newHashtag.trim())) {
      setFormData(prev => ({
        ...prev,
        hashtags: [...prev.hashtags, newHashtag.trim()]
      }));
      setNewHashtag('');
    }
  };

  const handleRemoveHashtag = (tagToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      hashtags: prev.hashtags.filter(tag => tag !== tagToRemove)
    }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-orange-50 to-amber-50">
      {/* Cultural Header */}
      <div className="bg-gradient-to-r from-rose-500 via-orange-500 to-amber-500 text-white">
        <div className="container mx-auto px-6 py-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button 
                onClick={onCancel}
                variant="ghost" 
                className="text-white hover:bg-white/20"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                  <Languages className="w-6 h-6" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold">Language Learning Studio</h1>
                  <p className="text-orange-100">Create immersive cultural experiences</p>
                </div>
              </div>
            </div>
            <div className="flex space-x-3">
              <Button 
                onClick={handleSave}
                className="bg-white/20 hover:bg-white/30 text-white border border-white/30"
              >
                <Save className="w-4 h-4 mr-2" />
                Save Course
              </Button>
              <Button 
                onClick={() => window.open(`/courses/${course?.id}`, '_blank')}
                className="bg-white/20 hover:bg-white/30 text-white border border-white/30"
              >
                <Eye className="w-4 h-4 mr-2" />
                Preview
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Course Details Panel */}
          <div className="lg:col-span-2">
            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader className="bg-gradient-to-r from-rose-100 to-orange-100">
                <CardTitle className="flex items-center text-gray-800">
                  <Globe className="w-5 h-5 mr-2 text-rose-500" />
                  Course Information
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-6">
                <div>
                  <Label htmlFor="title" className="text-sm font-medium text-gray-700">Course Title</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                    className="mt-1"
                    placeholder="Enter your language course title..."
                  />
                </div>

                <div>
                  <Label htmlFor="description" className="text-sm font-medium text-gray-700">Description</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    className="mt-1"
                    rows={4}
                    placeholder="Describe your language learning journey..."
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="price" className="text-sm font-medium text-gray-700">Price</Label>
                    <Input
                      id="price"
                      type="number"
                      value={formData.price}
                      onChange={(e) => setFormData(prev => ({ ...prev, price: e.target.value }))}
                      className="mt-1"
                      placeholder="0"
                    />
                  </div>
                  <div>
                    <Label htmlFor="estimatedTime" className="text-sm font-medium text-gray-700">Estimated Duration</Label>
                    <Input
                      id="estimatedTime"
                      value={formData.estimatedTime}
                      onChange={(e) => setFormData(prev => ({ ...prev, estimatedTime: e.target.value }))}
                      className="mt-1"
                      placeholder="30 minutes"
                    />
                  </div>
                </div>

                <div>
                  <Label className="text-sm font-medium text-gray-700">Hashtags</Label>
                  <div className="flex space-x-2 mt-1">
                    <Input
                      value={newHashtag}
                      onChange={(e) => setNewHashtag(e.target.value)}
                      placeholder="Add a hashtag..."
                      onKeyPress={(e) => e.key === 'Enter' && handleAddHashtag()}
                    />
                    <Button onClick={handleAddHashtag} size="sm">
                      Add
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-3">
                    {formData.hashtags.map((tag: string, index: number) => (
                      <Badge 
                        key={index} 
                        variant="secondary" 
                        className="bg-gradient-to-r from-rose-100 to-orange-100 text-gray-700"
                      >
                        #{tag}
                        <button
                          onClick={() => handleRemoveHashtag(tag)}
                          className="ml-2 text-gray-500 hover:text-gray-700"
                        >
                          ×
                        </button>
                      </Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Lessons Panel */}
          <div>
            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader className="bg-gradient-to-r from-amber-100 to-orange-100">
                <CardTitle className="flex items-center justify-between text-gray-800">
                  <div className="flex items-center">
                    <BookOpen className="w-5 h-5 mr-2 text-amber-500" />
                    Language Lessons
                  </div>
                  <Button 
                    onClick={onCreateLesson}
                    size="sm"
                    className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white"
                  >
                    <Plus className="w-4 h-4 mr-1" />
                    Add Lesson
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4">
                {lessons.length === 0 ? (
                  <div className="text-center py-8">
                    <div className="w-16 h-16 bg-gradient-to-br from-amber-200 to-orange-200 rounded-full flex items-center justify-center mx-auto mb-4">
                      <BookOpen className="w-8 h-8 text-amber-600" />
                    </div>
                    <h3 className="font-semibold text-gray-700 mb-2">Start Your Language Journey</h3>
                    <p className="text-gray-500 text-sm mb-4">Create your first immersive lesson</p>
                    <Button 
                      onClick={onCreateLesson}
                      className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Create Lesson
                    </Button>
                  </div>
                ) : (
                  <ScrollArea className="h-96">
                    <div className="space-y-3">
                      {lessons.map((lesson, index) => (
                        <Card key={lesson.id} className="p-4 hover:shadow-md transition-shadow border border-orange-100">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                              <div className="w-8 h-8 bg-gradient-to-r from-rose-400 to-orange-400 rounded-full flex items-center justify-center text-white text-sm font-medium">
                                {index + 1}
                              </div>
                              <div>
                                <h4 className="font-medium text-gray-800">{lesson.title}</h4>
                                <p className="text-sm text-gray-500">
                                  <Clock className="w-3 h-3 inline mr-1" />
                                  {lesson.estimatedTime || '15 min'}
                                </p>
                              </div>
                            </div>
                            <div className="flex space-x-1">
                              <Button
                                onClick={() => onEditLesson(lesson.id)}
                                size="sm"
                                variant="ghost"
                                className="h-8 w-8 p-0"
                              >
                                <Edit className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>
                        </Card>
                      ))}
                    </div>
                  </ScrollArea>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LanguageThemeCourseEditor;