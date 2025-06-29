import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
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
  Sparkles,
  Heart,
  Star,
  Clock,
  Users,
  Award,
  MessageCircle
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface LanguageLearningCourseEditorProps {
  course: any;
  lessons: any[];
  onSave: (course: any) => void;
  onCancel: () => void;
  onEditLesson: (lessonId: number) => void;
  onCreateLesson: () => void;
  onDelete?: (courseId: number) => void;
}

const LanguageLearningCourseEditor: React.FC<LanguageLearningCourseEditorProps> = ({
  course,
  lessons,
  onSave,
  onCancel,
  onEditLesson,
  onCreateLesson,
  onDelete
}) => {
  const { toast } = useToast();
  
  // Initialize with course data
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
  const [isPublishing, setIsPublishing] = useState(false);

  useEffect(() => {
    console.log('🌍 Language Learning Course Editor initialized with:', {
      courseId: course?.id,
      title: course?.title,
      theme: course?.lessonTheme,
      lessonsCount: lessons?.length
    });
    
    // Show a confirmation that the themed editor loaded
    toast({
      title: "Language Learning Studio",
      description: "Cultural immersion course editor loaded successfully!",
      duration: 3000,
    });
  }, [course, lessons, toast]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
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

  const handleSave = async () => {
    try {
      const updatedCourse = {
        ...course,
        ...formData,
        price: parseFloat(formData.price) || 0,
        hashtags: formData.hashtags,
        lessonTheme: 'language-learning' // Ensure theme is preserved
      };
      
      await onSave(updatedCourse);
      
      toast({
        title: "Course saved successfully",
        description: "Your language learning course has been updated.",
      });
    } catch (error) {
      toast({
        title: "Save failed",
        description: "Please try again.",
        variant: "destructive",
      });
    }
  };

  const handlePublish = async () => {
    setIsPublishing(true);
    try {
      const updatedCourse = {
        ...course,
        ...formData,
        price: parseFloat(formData.price) || 0,
        hashtags: formData.hashtags,
        published: true,
        lessonTheme: 'language-learning'
      };
      
      await onSave(updatedCourse);
      
      toast({
        title: "Course published!",
        description: "Your language course is now live and discoverable.",
      });
    } catch (error) {
      toast({
        title: "Publishing failed",
        description: "Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsPublishing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-orange-50 to-amber-50">
      {/* Header with Cultural Design */}
      <div className="bg-gradient-to-r from-rose-500 via-orange-500 to-amber-500 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={onCancel}
                className="text-white hover:bg-white/20 hover:text-white"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-white/20 rounded-lg">
                  <Languages className="h-6 w-6" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold">Language Learning Studio</h1>
                  <p className="text-rose-100 text-sm">Cultural Immersion Course Editor</p>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <Badge variant="secondary" className="bg-white/20 text-white border-white/30">
                Theme: Language Learning
              </Badge>
              <div className="flex items-center space-x-2 text-sm text-rose-100">
                <BookOpen className="h-4 w-4" />
                <span>{lessons?.length || 0} Lessons</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <Tabs defaultValue="details" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-8 bg-white/60 backdrop-blur-sm">
            <TabsTrigger value="details" className="data-[state=active]:bg-rose-500 data-[state=active]:text-white">
              Course Details
            </TabsTrigger>
            <TabsTrigger value="lessons" className="data-[state=active]:bg-orange-500 data-[state=active]:text-white">
              Lessons
            </TabsTrigger>
            <TabsTrigger value="settings" className="data-[state=active]:bg-amber-500 data-[state=active]:text-white">
              Settings
            </TabsTrigger>
          </TabsList>

          <TabsContent value="details" className="space-y-6">
            <Card className="bg-white/80 backdrop-blur-sm border-rose-200 shadow-lg">
              <CardHeader className="bg-gradient-to-r from-rose-500/10 via-orange-500/10 to-amber-500/10">
                <CardTitle className="flex items-center space-x-2 text-rose-800">
                  <Globe className="h-5 w-5" />
                  <span>Course Information</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="title" className="text-rose-700 font-medium">Course Title *</Label>
                    <Input
                      id="title"
                      name="title"
                      value={formData.title}
                      onChange={handleInputChange}
                      placeholder="e.g., Advanced Spanish Conversation"
                      className="border-rose-200 focus:border-rose-500 focus:ring-rose-500"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="estimatedTime" className="text-orange-700 font-medium">Duration</Label>
                    <Input
                      id="estimatedTime"
                      name="estimatedTime"
                      value={formData.estimatedTime}
                      onChange={handleInputChange}
                      placeholder="e.g., 4 weeks"
                      className="border-orange-200 focus:border-orange-500 focus:ring-orange-500"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description" className="text-amber-700 font-medium">Course Description *</Label>
                  <Textarea
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows={4}
                    placeholder="Describe your language learning journey, cultural context, and learning objectives..."
                    className="border-amber-200 focus:border-amber-500 focus:ring-amber-500"
                  />
                </div>

                <div className="space-y-4">
                  <Label className="text-rose-700 font-medium">Language Tags</Label>
                  <div className="flex flex-wrap gap-2 mb-3">
                    {formData.hashtags.map((tag, index) => (
                      <Badge
                        key={index}
                        variant="secondary"
                        className="bg-gradient-to-r from-rose-500 to-orange-500 text-white hover:from-rose-600 hover:to-orange-600 cursor-pointer"
                        onClick={() => handleRemoveHashtag(tag)}
                      >
                        {tag} ×
                      </Badge>
                    ))}
                  </div>
                  <div className="flex space-x-2">
                    <Input
                      value={newHashtag}
                      onChange={(e) => setNewHashtag(e.target.value)}
                      placeholder="Add language tag (e.g., spanish, beginner, culture)"
                      className="border-rose-200 focus:border-rose-500"
                      onKeyPress={(e) => e.key === 'Enter' && handleAddHashtag()}
                    />
                    <Button
                      onClick={handleAddHashtag}
                      className="bg-gradient-to-r from-rose-500 to-orange-500 hover:from-rose-600 hover:to-orange-600"
                    >
                      Add
                    </Button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="price" className="text-rose-700 font-medium">Price (USD)</Label>
                    <Input
                      id="price"
                      name="price"
                      type="number"
                      value={formData.price}
                      onChange={handleInputChange}
                      placeholder="0"
                      className="border-rose-200 focus:border-rose-500"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="thumbnail" className="text-orange-700 font-medium">Course Image URL</Label>
                    <Input
                      id="thumbnail"
                      name="thumbnail"
                      value={formData.thumbnail}
                      onChange={handleInputChange}
                      placeholder="https://example.com/image.jpg"
                      className="border-orange-200 focus:border-orange-500"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Action Buttons */}
            <div className="flex justify-between items-center">
              <div className="flex space-x-3">
                <Button
                  onClick={handleSave}
                  className="bg-gradient-to-r from-rose-500 to-orange-500 hover:from-rose-600 hover:to-orange-600 text-white"
                >
                  <Save className="h-4 w-4 mr-2" />
                  Save Course
                </Button>
                <Button
                  onClick={handlePublish}
                  disabled={isPublishing}
                  className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white"
                >
                  <Sparkles className="h-4 w-4 mr-2" />
                  {isPublishing ? 'Publishing...' : 'Publish Course'}
                </Button>
              </div>
              <Button
                variant="outline"
                onClick={onCancel}
                className="border-rose-300 text-rose-700 hover:bg-rose-50"
              >
                Cancel
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="lessons" className="space-y-6">
            <Card className="bg-white/80 backdrop-blur-sm border-orange-200 shadow-lg">
              <CardHeader className="bg-gradient-to-r from-orange-500/10 via-amber-500/10 to-rose-500/10">
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center space-x-2 text-orange-800">
                    <BookOpen className="h-5 w-5" />
                    <span>Learning Journey</span>
                  </CardTitle>
                  <Button
                    onClick={onCreateLesson}
                    className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Create Lesson
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-6">
                {lessons && lessons.length > 0 ? (
                  <div className="space-y-4">
                    {lessons.map((lesson, index) => (
                      <div
                        key={lesson.id}
                        className="flex items-center justify-between p-4 bg-gradient-to-r from-orange-50 to-amber-50 rounded-lg border border-orange-200 hover:shadow-md transition-shadow"
                      >
                        <div className="flex items-center space-x-4">
                          <div className="w-8 h-8 bg-gradient-to-r from-orange-500 to-amber-500 text-white rounded-full flex items-center justify-center text-sm font-bold">
                            {index + 1}
                          </div>
                          <div>
                            <h3 className="font-medium text-orange-900">{lesson.title}</h3>
                            <p className="text-sm text-orange-600">
                              {lesson.contentBlocks?.length || 0} content blocks
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => onEditLesson(lesson.id)}
                            className="text-orange-600 hover:text-orange-800 hover:bg-orange-100"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <BookOpen className="h-12 w-12 text-orange-300 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-orange-800 mb-2">No lessons yet</h3>
                    <p className="text-orange-600 mb-4">Start building your language learning journey</p>
                    <Button
                      onClick={onCreateLesson}
                      className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Create First Lesson
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="settings" className="space-y-6">
            <Card className="bg-white/80 backdrop-blur-sm border-amber-200 shadow-lg">
              <CardHeader className="bg-gradient-to-r from-amber-500/10 via-rose-500/10 to-orange-500/10">
                <CardTitle className="flex items-center space-x-2 text-amber-800">
                  <Target className="h-5 w-5" />
                  <span>Course Settings</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="p-4 bg-gradient-to-br from-rose-50 to-orange-50 rounded-lg border border-rose-200">
                      <div className="flex items-center space-x-3 mb-2">
                        <Heart className="h-5 w-5 text-rose-500" />
                        <span className="font-medium text-rose-800">Cultural Focus</span>
                      </div>
                      <p className="text-sm text-rose-600">Immersive cultural learning experience</p>
                    </div>
                    <div className="p-4 bg-gradient-to-br from-orange-50 to-amber-50 rounded-lg border border-orange-200">
                      <div className="flex items-center space-x-3 mb-2">
                        <MessageCircle className="h-5 w-5 text-orange-500" />
                        <span className="font-medium text-orange-800">Conversation</span>
                      </div>
                      <p className="text-sm text-orange-600">Interactive dialogue practice</p>
                    </div>
                    <div className="p-4 bg-gradient-to-br from-amber-50 to-rose-50 rounded-lg border border-amber-200">
                      <div className="flex items-center space-x-3 mb-2">
                        <Award className="h-5 w-5 text-amber-500" />
                        <span className="font-medium text-amber-800">Progress Tracking</span>
                      </div>
                      <p className="text-sm text-amber-600">Milestone-based advancement</p>
                    </div>
                  </div>
                  
                  <Separator className="bg-gradient-to-r from-rose-200 via-orange-200 to-amber-200" />
                  
                  <div className="space-y-4">
                    <h3 className="font-medium text-amber-800">Language Learning Features</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-2 h-2 bg-rose-400 rounded-full"></div>
                        <span className="text-sm text-gray-700">Cultural immersion content</span>
                      </div>
                      <div className="flex items-center space-x-3">
                        <div className="w-2 h-2 bg-orange-400 rounded-full"></div>
                        <span className="text-sm text-gray-700">Interactive dialogues</span>
                      </div>
                      <div className="flex items-center space-x-3">
                        <div className="w-2 h-2 bg-amber-400 rounded-full"></div>
                        <span className="text-sm text-gray-700">Pronunciation practice</span>
                      </div>
                      <div className="flex items-center space-x-3">
                        <div className="w-2 h-2 bg-rose-400 rounded-full"></div>
                        <span className="text-sm text-gray-700">Grammar in context</span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default LanguageLearningCourseEditor;