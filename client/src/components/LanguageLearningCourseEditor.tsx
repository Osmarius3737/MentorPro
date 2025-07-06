import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Checkbox } from '@/components/ui/checkbox';
import { 
  ArrowLeft, 
  Plus, 
  Save, 
  Globe, 
  BookOpen, 
  Edit,
  Languages,
  Sparkles,
  Heart,
  Award,
  MessageCircle,
  Trash2
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import LanguageLessonEditor from './LanguageLessonEditor';

interface LanguageLearningCourseEditorProps {
  course: any;
  lessons: any[];
  onSave: (course: any) => Promise<void>;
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
  
  // State for showing lesson editor
  const [showLessonEditor, setShowLessonEditor] = useState(false);
  const [editingLesson, setEditingLesson] = useState<any>(null);
  
  // Initialize with course data, ensuring safe access
  const [formData, setFormData] = useState({
    title: course?.title || '',
    description: course?.description || '',
    hashtags: Array.isArray(course?.hashtags) ? course.hashtags : [],
    price: course?.price?.toString() || '0',
    estimatedTime: course?.estimatedTime || '30 minutes',
    thumbnail: course?.thumbnail || '',
    published: course?.published || false,
  });

  const [newHashtag, setNewHashtag] = useState('');
  const [isPublishing, setIsPublishing] = useState(false);
  const [selectedLessons, setSelectedLessons] = useState<number[]>([]);
  const [isDeleting, setIsDeleting] = useState(false);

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
      hashtags: prev.hashtags.filter((tag: string) => tag !== tagToRemove)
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
      console.error('Save error:', error);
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
      console.error('Publish error:', error);
      toast({
        title: "Publishing failed",
        description: "Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsPublishing(false);
    }
  };

  // Handler for creating a new lesson
  const handleCreateLanguageLesson = () => {
    console.log('🌍 Opening Language Learning Lesson Editor');
    toast({
      title: "Language Learning Studio",
      description: "Opening themed lesson editor...",
      variant: "default",
    });
    setEditingLesson(null);
    setShowLessonEditor(true);
  };

  // Handler for editing an existing lesson
  const handleEditLanguageLesson = (lesson: any) => {
    console.log('🌍 Editing Language Learning Lesson:', lesson.title);
    setEditingLesson(lesson);
    setShowLessonEditor(true);
  };

  // Handler for selecting/deselecting lessons
  const handleSelectLesson = (lessonId: number) => {
    setSelectedLessons(prev => 
      prev.includes(lessonId) 
        ? prev.filter(id => id !== lessonId)
        : [...prev, lessonId]
    );
  };

  // Handler for selecting all lessons
  const handleSelectAll = () => {
    if (selectedLessons.length === lessons.length) {
      setSelectedLessons([]);
    } else {
      setSelectedLessons(lessons.map((lesson: any) => lesson.id));
    }
  };

  // Handler for deleting a single lesson
  const handleDeleteLesson = async (lessonId: number) => {
    if (!confirm('Are you sure you want to delete this lesson? This action cannot be undone.')) {
      return;
    }

    try {
      const response = await fetch(`/api/lessons/${lessonId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete lesson');
      }

      toast({
        title: "Lesson Deleted",
        description: "The lesson has been removed successfully.",
      });

      // Refresh the page to update the lessons list
      window.location.reload();
    } catch (error: any) {
      console.error('Error deleting lesson:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to delete lesson",
        variant: "destructive",
      });
    }
  };

  // Handler for bulk deleting selected lessons
  const handleBulkDelete = async () => {
    if (selectedLessons.length === 0) {
      toast({
        title: "No Lessons Selected",
        description: "Please select lessons to delete.",
        variant: "destructive",
      });
      return;
    }

    const confirmMessage = `Are you sure you want to delete ${selectedLessons.length} lesson${selectedLessons.length > 1 ? 's' : ''}? This action cannot be undone.`;
    if (!confirm(confirmMessage)) {
      return;
    }

    setIsDeleting(true);
    try {
      // Delete lessons in parallel
      const deletePromises = selectedLessons.map(lessonId => 
        fetch(`/api/lessons/${lessonId}`, { method: 'DELETE' })
      );

      const responses = await Promise.all(deletePromises);
      
      // Check if all deletions were successful
      const failedDeletions = responses.filter(response => !response.ok);
      
      if (failedDeletions.length > 0) {
        throw new Error(`Failed to delete ${failedDeletions.length} lesson(s)`);
      }

      toast({
        title: "Lessons Deleted",
        description: `Successfully deleted ${selectedLessons.length} lesson${selectedLessons.length > 1 ? 's' : ''}.`,
      });

      // Clear selection and refresh
      setSelectedLessons([]);
      setTimeout(() => {
        window.location.reload();
      }, 1000);

    } catch (error: any) {
      console.error('Error bulk deleting lessons:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to delete some lessons",
        variant: "destructive",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  // Handler for saving lesson
  const handleSaveLesson = async (lessonData: any) => {
    try {
      // Check if we're editing an existing lesson or creating a new one
      const isEditing = editingLesson && editingLesson.id;
      const url = isEditing ? `/api/lessons/${editingLesson.id}` : '/api/lessons';
      const method = isEditing ? 'PUT' : 'POST';
      
      const requestBody = {
        title: lessonData.title,
        description: lessonData.description,
        content: { blocks: lessonData.blocks },
        courseId: course.id,
        order: isEditing ? editingLesson.order : lessons.length,
      };
      
      console.log(`${isEditing ? 'Updating' : 'Creating'} lesson:`, requestBody);
      
      const response = await fetch(url, {
        method: method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        const errorData = await response.text();
        console.error('Save lesson failed:', response.status, errorData);
        throw new Error(`Failed to save lesson: ${response.status} - ${errorData}`);
      }

      const savedLesson = await response.json();
      
      toast({
        title: isEditing ? "Lesson Updated" : "Lesson Created",
        description: `"${lessonData.title}" has been ${isEditing ? 'updated' : 'created'} successfully!`,
      });

      // Close lesson editor and refresh
      setShowLessonEditor(false);
      setEditingLesson(null);
      
      // Wait a bit and refresh to ensure lesson is saved
      setTimeout(() => {
        window.location.reload();
      }, 1000);
      
    } catch (error: any) {
      console.error('Error saving lesson:', error);
      console.error('Lesson data being sent:', lessonData);
      console.error('Course data:', course);
      toast({
        title: "Error",
        description: error.message || "Failed to save lesson. Please try again.",
        variant: "destructive",
      });
    }
  };

  // Handler for canceling lesson creation
  const handleCancelLesson = () => {
    setShowLessonEditor(false);
    setEditingLesson(null);
  };

  // Show lesson editor if requested
  if (showLessonEditor) {
    return (
      <LanguageLessonEditor
        courseId={course.id}
        lessonId={editingLesson?.id}
        lesson={editingLesson}
        onSave={handleSaveLesson}
        onCancel={handleCancelLesson}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-teal-50 to-cyan-50">
      {/* Header with Cultural Design */}
      <div className="bg-gradient-to-r from-green-500 via-teal-500 to-cyan-500 text-white shadow-lg">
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
                  <p className="text-green-100 text-sm">Cultural Immersion Course Editor</p>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <Badge variant="secondary" className="bg-white/20 text-white border-white/30">
                Theme: Language Learning
              </Badge>
              <div className="flex items-center space-x-2 text-sm text-green-100">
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
            <TabsTrigger value="details" className="data-[state=active]:bg-green-500 data-[state=active]:text-white">
              Course Details
            </TabsTrigger>
            <TabsTrigger value="lessons" className="data-[state=active]:bg-teal-500 data-[state=active]:text-white">
              Lessons
            </TabsTrigger>
            <TabsTrigger value="settings" className="data-[state=active]:bg-cyan-500 data-[state=active]:text-white">
              Settings
            </TabsTrigger>
          </TabsList>

          <TabsContent value="details" className="space-y-6">
            <Card className="bg-white/80 backdrop-blur-sm border-green-200 shadow-lg">
              <CardHeader className="bg-gradient-to-r from-green-500/10 via-teal-500/10 to-cyan-500/10">
                <CardTitle className="flex items-center space-x-2 text-green-800">
                  <Globe className="h-5 w-5" />
                  <span>Course Information</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="title" className="text-green-700 font-medium">Course Title *</Label>
                    <Input
                      id="title"
                      name="title"
                      value={formData.title}
                      onChange={handleInputChange}
                      placeholder="e.g., Advanced Spanish Conversation"
                      className="border-green-200 focus:border-green-500 focus:ring-green-500"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="estimatedTime" className="text-teal-700 font-medium">Duration</Label>
                    <Input
                      id="estimatedTime"
                      name="estimatedTime"
                      value={formData.estimatedTime}
                      onChange={handleInputChange}
                      placeholder="e.g., 4 weeks"
                      className="border-teal-200 focus:border-teal-500 focus:ring-teal-500"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description" className="text-cyan-700 font-medium">Course Description *</Label>
                  <Textarea
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows={4}
                    placeholder="Describe your language learning journey, cultural context, and learning objectives..."
                    className="border-cyan-200 focus:border-cyan-500 focus:ring-cyan-500"
                  />
                </div>

                <div className="space-y-4">
                  <Label className="text-green-700 font-medium">Language Tags</Label>
                  <div className="flex flex-wrap gap-2 mb-3">
                    {formData.hashtags.map((tag: string, index: number) => (
                      <Badge
                        key={index}
                        variant="secondary"
                        className="bg-gradient-to-r from-green-500 to-teal-500 text-white hover:from-green-600 hover:to-teal-600 cursor-pointer"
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
                      className="border-green-200 focus:border-green-500"
                      onKeyPress={(e) => e.key === 'Enter' && handleAddHashtag()}
                    />
                    <Button
                      onClick={handleAddHashtag}
                      className="bg-gradient-to-r from-green-500 to-teal-500 hover:from-green-600 hover:to-teal-600"
                    >
                      Add
                    </Button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="price" className="text-green-700 font-medium">Price (USD)</Label>
                    <Input
                      id="price"
                      name="price"
                      type="number"
                      value={formData.price}
                      onChange={handleInputChange}
                      placeholder="0"
                      className="border-green-200 focus:border-green-500"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="thumbnail" className="text-teal-700 font-medium">Course Image URL</Label>
                    <Input
                      id="thumbnail"
                      name="thumbnail"
                      value={formData.thumbnail}
                      onChange={handleInputChange}
                      placeholder="https://example.com/image.jpg"
                      className="border-teal-200 focus:border-teal-500"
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
                  className="bg-gradient-to-r from-green-500 to-teal-500 hover:from-green-600 hover:to-teal-600 text-white"
                >
                  <Save className="h-4 w-4 mr-2" />
                  Save Course
                </Button>
                <Button
                  onClick={handlePublish}
                  disabled={isPublishing}
                  className="bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-600 hover:to-teal-600 text-white"
                >
                  <Sparkles className="h-4 w-4 mr-2" />
                  {isPublishing ? 'Publishing...' : 'Publish Course'}
                </Button>
              </div>
              <Button
                variant="outline"
                onClick={onCancel}
                className="border-green-300 text-green-700 hover:bg-green-50"
              >
                Cancel
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="lessons" className="space-y-6">
            <Card className="bg-white/80 backdrop-blur-sm border-teal-200 shadow-lg">
              <CardHeader className="bg-gradient-to-r from-teal-500/10 via-cyan-500/10 to-green-500/10">
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center space-x-2 text-teal-800">
                    <BookOpen className="h-5 w-5" />
                    <span>Learning Journey</span>
                    {lessons && lessons.length > 0 && (
                      <Badge variant="secondary" className="ml-2 bg-teal-100 text-teal-700">
                        {selectedLessons.length} of {lessons.length} selected
                      </Badge>
                    )}
                  </CardTitle>
                  <div className="flex items-center space-x-2">
                    {lessons && lessons.length > 0 && (
                      <>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={handleSelectAll}
                          className="border-teal-300 text-teal-700 hover:bg-teal-50"
                        >
                          {selectedLessons.length === lessons.length ? 'Deselect All' : 'Select All'}
                        </Button>
                        {selectedLessons.length > 0 && (
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={handleBulkDelete}
                            disabled={isDeleting}
                            className="bg-red-500 hover:bg-red-600"
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            {isDeleting ? 'Deleting...' : `Delete Selected (${selectedLessons.length})`}
                          </Button>
                        )}
                      </>
                    )}
                    <Button
                      onClick={handleCreateLanguageLesson}
                      className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white shadow-lg border-0 font-semibold px-6"
                    >
                      <Languages className="h-4 w-4 mr-2" />
                      New Language Lesson
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-6">
                {lessons && lessons.length > 0 ? (
                  <div className="space-y-4">
                    {lessons.map((lesson: any, index: number) => (
                      <div
                        key={lesson.id}
                        className={`flex items-center justify-between p-4 rounded-lg border transition-all ${
                          selectedLessons.includes(lesson.id)
                            ? 'bg-gradient-to-r from-teal-100 to-cyan-100 border-teal-300 shadow-md'
                            : 'bg-gradient-to-r from-teal-50 to-cyan-50 border-teal-200 hover:shadow-md'
                        }`}
                      >
                        <div className="flex items-center space-x-4">
                          <Checkbox
                            checked={selectedLessons.includes(lesson.id)}
                            onCheckedChange={() => handleSelectLesson(lesson.id)}
                            className="border-teal-400 data-[state=checked]:bg-teal-500 data-[state=checked]:border-teal-500"
                          />
                          <div className="w-8 h-8 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-full flex items-center justify-center text-sm font-bold">
                            {index + 1}
                          </div>
                          <div>
                            <h3 className="font-medium text-teal-900">{lesson.title}</h3>
                            <p className="text-sm text-teal-600">
                              {lesson.content?.blocks?.length || 0} content blocks
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEditLanguageLesson(lesson)}
                            className="text-teal-600 hover:text-teal-800 hover:bg-teal-100"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteLesson(lesson.id)}
                            className="text-red-500 hover:text-red-700 hover:bg-red-100"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Languages className="h-16 w-16 text-emerald-400 mx-auto mb-4" />
                    <h3 className="text-xl font-bold text-teal-800 mb-2">Ready to Create Your First Language Lesson?</h3>
                    <p className="text-teal-600 mb-6">Start building your immersive language learning journey</p>
                    <Button
                      onClick={handleCreateLanguageLesson}
                      className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white shadow-xl border-0 font-bold px-8 py-3 text-base"
                    >
                      <Languages className="h-5 w-5 mr-2" />
                      Launch Language Studio
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="settings" className="space-y-6">
            <Card className="bg-white/80 backdrop-blur-sm border-cyan-200 shadow-lg">
              <CardHeader className="bg-gradient-to-r from-cyan-500/10 via-green-500/10 to-teal-500/10">
                <CardTitle className="flex items-center space-x-2 text-cyan-800">
                  <Languages className="h-5 w-5" />
                  <span>Language Learning Features</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 bg-gradient-to-br from-green-50 to-teal-50 rounded-lg border border-green-200">
                    <div className="flex items-center space-x-3 mb-2">
                      <Heart className="h-5 w-5 text-green-500" />
                      <span className="font-medium text-green-800">Cultural Focus</span>
                    </div>
                    <p className="text-sm text-green-600">Immersive cultural learning experience</p>
                  </div>
                  <div className="p-4 bg-gradient-to-br from-teal-50 to-cyan-50 rounded-lg border border-teal-200">
                    <div className="flex items-center space-x-3 mb-2">
                      <MessageCircle className="h-5 w-5 text-teal-500" />
                      <span className="font-medium text-teal-800">Conversation</span>
                    </div>
                    <p className="text-sm text-teal-600">Interactive dialogue practice</p>
                  </div>
                  <div className="p-4 bg-gradient-to-br from-cyan-50 to-green-50 rounded-lg border border-cyan-200">
                    <div className="flex items-center space-x-3 mb-2">
                      <Award className="h-5 w-5 text-cyan-500" />
                      <span className="font-medium text-cyan-800">Progress Tracking</span>
                    </div>
                    <p className="text-sm text-cyan-600">Milestone-based advancement</p>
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