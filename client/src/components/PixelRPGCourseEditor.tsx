import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Label } from '@/components/ui/label';
import { Save, ArrowLeft, Plus, Edit, Trash2, GripVertical, Crown, Star, Sparkles } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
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
  biome?: string;
}

interface PixelRPGCourseEditorProps {
  course?: Course;
  lessons?: Lesson[];
  categories: any[];
  onSave: (course: Course) => void;
  onCancel: () => void;
  onEditLesson: (lessonId: number) => void;
  onCreateLesson: () => void;
  onDelete?: (courseId: number) => void;
}

const courseThemes = [
  {
    id: 'standard',
    name: 'Standard Learning',
    description: 'Traditional course format',
    icon: '📚',
    color: 'from-blue-600 to-indigo-600'
  },
  {
    id: 'galaxy',
    name: 'Galaxy Adventure',
    description: 'Space-themed learning journey',
    icon: '🌌',
    color: 'from-purple-600 to-pink-600'
  },
  {
    id: 'pixel-rpg',
    name: 'Pixel RPG Quest',
    description: 'Gamified RPG learning experience',
    icon: '⚔️',
    color: 'from-amber-600 to-red-600'
  },
  {
    id: 'dna',
    name: 'DNA Explorer',
    description: 'Molecular-themed discoveries',
    icon: '🧬',
    color: 'from-green-600 to-teal-600'
  }
];

const difficultyLevels = [
  { id: 'beginner', name: 'Novice Adventure', icon: '🛡️', description: 'Perfect for starting heroes' },
  { id: 'intermediate', name: 'Seasoned Quest', icon: '⚔️', description: 'For experienced adventurers' },
  { id: 'advanced', name: 'Legendary Journey', icon: '👑', description: 'Only for master heroes' }
];

export default function PixelRPGCourseEditor({
  course,
  lessons = [],
  categories,
  onSave,
  onCancel,
  onEditLesson,
  onCreateLesson,
  onDelete
}: PixelRPGCourseEditorProps) {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    title: course?.title || '',
    description: course?.description || '',
    categoryId: course?.categoryId?.toString() || '',
    price: course?.price?.toString() || '0',
    estimatedTime: course?.estimatedTime || '',
    thumbnail: course?.thumbnail || '',
    published: course?.published || false,
    lessonTheme: course?.lessonTheme || 'pixel-rpg'
  });
  
  const [courseLessons, setCourseLessons] = useState<Lesson[]>(lessons);
  const [selectedDifficulty, setSelectedDifficulty] = useState('intermediate');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState('details');

  const selectedTheme = courseThemes.find(theme => theme.id === formData.lessonTheme) || courseThemes[2];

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

  const handleDragEnd = (result: any) => {
    if (!result.destination) return;

    const items = Array.from(courseLessons);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    const updatedLessons = items.map((lesson, index) => ({
      ...lesson,
      order: index
    }));

    setCourseLessons(updatedLessons);
  };

  const handleDeleteLesson = async (lessonId: number) => {
    try {
      await apiRequest('DELETE', `/api/lessons/${lessonId}`);
      setCourseLessons(prev => prev.filter(lesson => lesson.id !== lessonId));
      
      toast({
        title: "Quest Completed",
        description: "The lesson has been removed from your adventure.",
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
    
    if (!confirm("Are you sure you want to delete this entire quest? This action cannot be undone.")) {
      return;
    }

    try {
      await apiRequest('DELETE', `/api/courses/${course.id}`);
      
      toast({
        title: "Quest Abandoned",
        description: "The course has been permanently deleted.",
      });
      
      // Invalidate queries to refresh the course list
      queryClient.invalidateQueries({ queryKey: ['/api/courses'] });
      queryClient.invalidateQueries({ queryKey: ['/api/courses/author'] });
      
      if (onDelete) {
        onDelete(course.id);
      } else {
        onCancel(); // Fallback to cancel if no delete handler
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete course. Please try again.",
        variant: "destructive",
      });
    }
  };

  const getBiomeInfo = (biome?: string) => {
    const biomes: Record<string, { name: string; icon: string; color: string }> = {
      forest: { name: 'Forest of Foundations', icon: '🌲', color: 'bg-green-600' },
      caverns: { name: 'Caverns of Challenge', icon: '🕳️', color: 'bg-gray-600' },
      mountains: { name: 'Peaks of Mastery', icon: '⛰️', color: 'bg-blue-600' },
      castle: { name: 'Citadel of Completion', icon: '🏰', color: 'bg-purple-600' },
      skylands: { name: 'Sky Islands of Theory', icon: '☁️', color: 'bg-cyan-600' },
      swamp: { name: 'Swamp of Common Mistakes', icon: '🐸', color: 'bg-yellow-600' }
    };
    
    return biomes[biome || 'forest'] || biomes.forest;
  };

  const handleSave = async () => {
    if (!formData.title.trim() || !formData.description.trim() || !formData.categoryId) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields (title, description, category).",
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
        title: "Quest Saved",
        description: `Your ${formData.lessonTheme === 'pixel-rpg' ? 'RPG adventure' : 'course'} has been saved successfully.`,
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

  const isPixelRPG = formData.lessonTheme === 'pixel-rpg';

  return (
    <div className={`min-h-screen ${
      isPixelRPG 
        ? 'bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900' 
        : 'bg-gradient-to-br from-gray-50 to-blue-50'
    }`}>
      <div className="container mx-auto px-6 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-6xl mx-auto"
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className={`text-3xl font-bold ${
                isPixelRPG ? 'text-amber-400 pixel-font' : 'text-gray-900'
              }`}>
                {course?.id 
                  ? (isPixelRPG ? '⚔️ Edit Adventure' : 'Edit Course')
                  : (isPixelRPG ? '✨ Create New Adventure' : 'Create New Course')
                }
              </h1>
              <p className={`mt-2 ${
                isPixelRPG ? 'text-gray-300 pixel-font' : 'text-gray-600'
              }`}>
                {isPixelRPG 
                  ? 'Design an epic learning quest for brave heroes'
                  : 'Create engaging educational content'
                }
              </p>
            </div>
            <div className="flex gap-3">
              {course?.id && (
                <Button 
                  variant="destructive" 
                  onClick={handleDeleteCourse}
                  className={isPixelRPG ? 'bg-red-700 hover:bg-red-600 border-red-600 text-white pixel-font' : ''}
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete Quest
                </Button>
              )}
              <Button 
                variant="outline" 
                onClick={onCancel} 
                className={isPixelRPG ? 'border-gray-600 text-gray-300 pixel-font' : ''}
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Cancel
              </Button>
            </div>
          </div>

          {/* Theme Selection */}
          <Card className={`mb-6 ${
            isPixelRPG ? 'bg-black/60 border-amber-500/30 backdrop-blur-sm' : ''
          }`}>
            <CardHeader>
              <CardTitle className={isPixelRPG ? 'text-amber-400 pixel-font' : ''}>
                🎨 Choose Theme
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {courseThemes.map((theme) => (
                  <motion.div
                    key={theme.id}
                    className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                      formData.lessonTheme === theme.id
                        ? (isPixelRPG ? 'border-amber-400 bg-amber-900/20' : 'border-blue-500 bg-blue-50')
                        : (isPixelRPG ? 'border-gray-600 bg-gray-800/50 hover:border-gray-500' : 'border-gray-200 bg-white hover:border-gray-300')
                    }`}
                    onClick={() => handleSelectChange('lessonTheme', theme.id)}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <div className="text-center">
                      <div className={`text-3xl mb-2 p-3 rounded-full bg-gradient-to-r ${theme.color} inline-block`}>
                        {theme.icon}
                      </div>
                      <h3 className={`font-bold ${isPixelRPG ? 'text-white pixel-font' : 'text-gray-900'}`}>
                        {theme.name}
                      </h3>
                      <p className={`text-xs mt-1 ${isPixelRPG ? 'text-gray-400 pixel-font' : 'text-gray-600'}`}>
                        {theme.description}
                      </p>
                    </div>
                    {formData.lessonTheme === theme.id && (
                      <div className={`mt-2 text-center text-xs ${
                        isPixelRPG ? 'text-amber-400 pixel-font' : 'text-blue-600'
                      }`}>
                        ✓ Selected
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Main Editor */}
          <Card className={isPixelRPG ? 'bg-black/60 border-amber-500/30 backdrop-blur-sm' : ''}>
            <CardContent className="p-6">
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className={`grid w-full grid-cols-4 ${
                  isPixelRPG ? 'bg-gray-800/50 border border-gray-700' : ''
                }`}>
                  <TabsTrigger 
                    value="details" 
                    className={isPixelRPG ? 'data-[state=active]:bg-amber-600 pixel-font' : ''}
                  >
                    {isPixelRPG ? '📜' : '📋'} Details
                  </TabsTrigger>
                  <TabsTrigger 
                    value="lessons" 
                    className={isPixelRPG ? 'data-[state=active]:bg-amber-600 pixel-font' : ''}
                  >
                    {isPixelRPG ? '⚔️' : '📚'} {isPixelRPG ? 'Quests' : 'Lessons'}
                  </TabsTrigger>
                  <TabsTrigger 
                    value="ai-generator" 
                    className={isPixelRPG ? 'data-[state=active]:bg-amber-600 pixel-font' : ''}
                  >
                    {isPixelRPG ? '🧙‍♂️' : '🤖'} AI {isPixelRPG ? 'Wizard' : 'Helper'}
                  </TabsTrigger>
                  <TabsTrigger 
                    value="settings" 
                    className={isPixelRPG ? 'data-[state=active]:bg-amber-600 pixel-font' : ''}
                  >
                    {isPixelRPG ? '⚙️' : '🔧'} Settings
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="details" className="mt-6 space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div>
                        <Label className={isPixelRPG ? 'text-gray-300 pixel-font' : ''}>
                          {isPixelRPG ? 'Adventure Title' : 'Course Title'} *
                        </Label>
                        <Input
                          name="title"
                          value={formData.title}
                          onChange={handleInputChange}
                          placeholder={isPixelRPG ? 'Enter an epic adventure title...' : 'Enter course title...'}
                          className={isPixelRPG ? 'bg-gray-800/50 border-amber-500/30 text-gray-100 pixel-font' : ''}
                        />
                      </div>

                      <div>
                        <Label className={isPixelRPG ? 'text-gray-300 pixel-font' : ''}>
                          Category *
                        </Label>
                        <Select value={formData.categoryId} onValueChange={(value) => handleSelectChange('categoryId', value)}>
                          <SelectTrigger className={isPixelRPG ? 'bg-gray-800/50 border-amber-500/30 text-gray-100' : ''}>
                            <SelectValue placeholder="Select a category" />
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
                          <Label className={isPixelRPG ? 'text-gray-300 pixel-font' : ''}>
                            {isPixelRPG ? 'Gold Cost' : 'Price'}
                          </Label>
                          <Input
                            type="number"
                            name="price"
                            value={formData.price}
                            onChange={handleInputChange}
                            placeholder="0"
                            className={isPixelRPG ? 'bg-gray-800/50 border-amber-500/30 text-gray-100 pixel-font' : ''}
                          />
                        </div>
                        <div>
                          <Label className={isPixelRPG ? 'text-gray-300 pixel-font' : ''}>
                            {isPixelRPG ? 'Quest Duration' : 'Estimated Time'}
                          </Label>
                          <Input
                            name="estimatedTime"
                            value={formData.estimatedTime}
                            onChange={handleInputChange}
                            placeholder={isPixelRPG ? '2 hours' : '2 hours'}
                            className={isPixelRPG ? 'bg-gray-800/50 border-amber-500/30 text-gray-100 pixel-font' : ''}
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <Label className={isPixelRPG ? 'text-gray-300 pixel-font' : ''}>
                        {isPixelRPG ? 'Adventure Description' : 'Description'} *
                      </Label>
                      <Textarea
                        name="description"
                        value={formData.description}
                        onChange={handleInputChange}
                        placeholder={isPixelRPG ? 'Describe the epic journey awaiting brave heroes...' : 'Describe your course...'}
                        rows={8}
                        className={isPixelRPG ? 'bg-gray-800/50 border-amber-500/30 text-gray-100 pixel-font' : ''}
                      />
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="lessons" className="mt-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className={`text-lg font-bold ${isPixelRPG ? 'text-amber-400 pixel-font' : 'text-gray-900'}`}>
                        {isPixelRPG ? 'Adventure Quests' : 'Course Lessons'} ({courseLessons.length})
                      </h3>
                      <Button 
                        onClick={onCreateLesson}
                        className={isPixelRPG ? 'bg-amber-600 hover:bg-amber-700 pixel-font' : ''}
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        {isPixelRPG ? 'Create Quest' : 'Add Lesson'}
                      </Button>
                    </div>

                    <DragDropContext onDragEnd={handleDragEnd}>
                      <Droppable droppableId="lessons">
                        {(provided) => (
                          <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-3">
                            {courseLessons.map((lesson, index) => {
                              const biomeInfo = getBiomeInfo(lesson.biome);
                              
                              return (
                                <Draggable key={lesson.id} draggableId={lesson.id.toString()} index={index}>
                                  {(provided) => (
                                    <Card
                                      ref={provided.innerRef}
                                      {...provided.draggableProps}
                                      className={`${
                                        isPixelRPG ? 'bg-gray-800/50 border-gray-600 hover:border-amber-500/50' : 'hover:shadow-md'
                                      } transition-all`}
                                    >
                                      <CardContent className="p-4">
                                        <div className="flex items-center justify-between">
                                          <div className="flex items-center gap-4">
                                            <div {...provided.dragHandleProps}>
                                              <GripVertical className={`w-5 h-5 ${isPixelRPG ? 'text-gray-400' : 'text-gray-500'}`} />
                                            </div>
                                            
                                            <div className="flex items-center gap-3">
                                              <Badge className={`${biomeInfo.color} text-white pixel-font`}>
                                                {biomeInfo.icon} {biomeInfo.name}
                                              </Badge>
                                              <div>
                                                <h4 className={`font-medium ${isPixelRPG ? 'text-white pixel-font' : 'text-gray-900'}`}>
                                                  {lesson.title}
                                                </h4>
                                                <p className={`text-sm ${isPixelRPG ? 'text-gray-400 pixel-font' : 'text-gray-600'}`}>
                                                  {isPixelRPG ? 'Quest' : 'Lesson'} {index + 1}
                                                </p>
                                              </div>
                                            </div>
                                          </div>
                                          
                                          <div className="flex items-center gap-2">
                                            <Button 
                                              size="sm" 
                                              onClick={() => onEditLesson(lesson.id)}
                                              className={isPixelRPG ? 'bg-blue-600 hover:bg-blue-700 pixel-font' : ''}
                                            >
                                              <Edit className="w-4 h-4 mr-1" />
                                              Edit
                                            </Button>
                                            <Button 
                                              size="sm" 
                                              variant="outline"
                                              onClick={() => handleDeleteLesson(lesson.id)}
                                              className={isPixelRPG ? 'border-red-500 text-red-400 hover:bg-red-900/20' : 'text-red-600 border-red-200 hover:bg-red-50'}
                                            >
                                              <Trash2 className="w-4 h-4" />
                                            </Button>
                                          </div>
                                        </div>
                                      </CardContent>
                                    </Card>
                                  )}
                                </Draggable>
                              );
                            })}
                            {provided.placeholder}
                          </div>
                        )}
                      </Droppable>
                    </DragDropContext>

                    {courseLessons.length === 0 && (
                      <div className={`text-center py-12 border-2 border-dashed rounded-lg ${
                        isPixelRPG ? 'border-gray-600' : 'border-gray-300'
                      }`}>
                        <p className={`mb-4 ${isPixelRPG ? 'text-gray-400 pixel-font' : 'text-gray-600'}`}>
                          {isPixelRPG ? 'No quests in this adventure yet' : 'No lessons added yet'}
                        </p>
                        <Button 
                          onClick={onCreateLesson}
                          className={isPixelRPG ? 'bg-amber-600 hover:bg-amber-700 pixel-font' : ''}
                        >
                          <Plus className="w-4 h-4 mr-2" />
                          {isPixelRPG ? 'Create Your First Quest' : 'Add Your First Lesson'}
                        </Button>
                      </div>
                    )}
                  </div>
                </TabsContent>

                <TabsContent value="ai-generator" className="mt-6">
                  <AIContentGenerator
                    theme="pixel-rpg"
                    context={{
                      courseTitle: formData.title,
                      selectedStructure: 'forest'
                    }}
                    onContentGenerated={(content) => {
                      console.log('Generated content:', content);
                      toast({
                        title: isPixelRPG ? "Quest Wizard Ready" : "AI Helper Ready",
                        description: isPixelRPG ? "Your magical quest content is ready to use." : "Your AI-generated content is ready to use.",
                      });
                    }}
                  />
                </TabsContent>

                <TabsContent value="settings" className="mt-6">
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <Label className={isPixelRPG ? 'text-gray-300 pixel-font' : ''}>
                          {isPixelRPG ? 'Publish Adventure' : 'Publish Course'}
                        </Label>
                        <p className={`text-sm mt-1 ${isPixelRPG ? 'text-gray-400 pixel-font' : 'text-gray-600'}`}>
                          {isPixelRPG ? 'Make this adventure available to all heroes' : 'Make this course available to students'}
                        </p>
                      </div>
                      <Switch
                        checked={formData.published}
                        onCheckedChange={(checked) => handleSwitchChange('published', checked)}
                      />
                    </div>

                    {isPixelRPG && (
                      <div>
                        <Label className="text-gray-300 pixel-font">Adventure Difficulty</Label>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-3">
                          {difficultyLevels.map((level) => (
                            <motion.div
                              key={level.id}
                              className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                                selectedDifficulty === level.id
                                  ? 'border-amber-400 bg-amber-900/20'
                                  : 'border-gray-600 bg-gray-800/50 hover:border-gray-500'
                              }`}
                              onClick={() => setSelectedDifficulty(level.id)}
                              whileHover={{ scale: 1.02 }}
                            >
                              <div className="text-center">
                                <div className="text-2xl mb-2">{level.icon}</div>
                                <h4 className="text-white pixel-font font-bold">{level.name}</h4>
                                <p className="text-gray-400 text-xs pixel-font mt-1">{level.description}</p>
                              </div>
                            </motion.div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>

          {/* Save Button */}
          <div className="mt-8 flex justify-end">
            <Button
              onClick={handleSave}
              disabled={isSubmitting}
              className={`px-8 py-3 ${
                isPixelRPG ? 'bg-amber-600 hover:bg-amber-700 text-white pixel-font' : ''
              }`}
            >
              {isSubmitting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
                  {isPixelRPG ? 'Saving Adventure...' : 'Saving Course...'}
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  {isPixelRPG ? 'Save Adventure' : 'Save Course'}
                </>
              )}
            </Button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}