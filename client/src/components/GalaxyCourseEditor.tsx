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
import { Save, ArrowLeft, Plus, Edit, Trash2, GripVertical, Rocket, Star, Sparkles } from 'lucide-react';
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
  starSystem?: string;
}

interface GalaxyCourseEditorProps {
  course?: Course;
  lessons?: Lesson[];
  categories: any[];
  onSave: (course: Course) => void;
  onCancel: () => void;
  onEditLesson: (lessonId: number) => void;
  onCreateLesson: () => void;
}

const starSystems = [
  {
    id: 'sol',
    name: 'Sol System',
    description: 'Our home solar system - perfect for beginners',
    icon: '☀️',
    color: 'from-yellow-500 to-orange-600',
    planets: ['Mercury', 'Venus', 'Earth', 'Mars']
  },
  {
    id: 'alpha-centauri',
    name: 'Alpha Centauri',
    description: 'Nearest star system with advanced concepts',
    icon: '⭐',
    color: 'from-blue-400 to-cyan-600',
    planets: ['Proxima b', 'Alpha Centauri Ab', 'Alpha Centauri Bb']
  },
  {
    id: 'kepler',
    name: 'Kepler System',
    description: 'Exoplanet discoveries and complex topics',
    icon: '🌌',
    color: 'from-purple-500 to-indigo-600',
    planets: ['Kepler-442b', 'Kepler-452b', 'Kepler-62f']
  },
  {
    id: 'trappist',
    name: 'TRAPPIST-1',
    description: 'Seven worlds of mastery and expertise',
    icon: '🌠',
    color: 'from-red-500 to-pink-600',
    planets: ['TRAPPIST-1b', 'TRAPPIST-1c', 'TRAPPIST-1d', 'TRAPPIST-1e']
  },
  {
    id: 'andromeda',
    name: 'Andromeda Sector',
    description: 'Distant galaxy challenges',
    icon: '🌌',
    color: 'from-emerald-500 to-teal-600',
    planets: ['NGC 224-A', 'NGC 224-B', 'NGC 224-C']
  },
  {
    id: 'nebula',
    name: 'Orion Nebula',
    description: 'Stellar formation and final assessments',
    icon: '🌟',
    color: 'from-violet-500 to-purple-600',
    planets: ['Nebula Core', 'Stellar Nursery', 'Protostar Zone']
  }
];

const missionTypes = [
  { id: 'exploration', name: 'Exploration Mission', icon: '🚀', description: 'Discovery-based learning' },
  { id: 'research', name: 'Research Mission', icon: '🔬', description: 'Deep analysis and study' },
  { id: 'discovery', name: 'Discovery Mission', icon: '🌟', description: 'New concept introduction' },
  { id: 'emergency', name: 'Emergency Mission', icon: '⚡', description: 'Critical skill challenges' }
];

export default function GalaxyCourseEditor({
  course,
  lessons = [],
  categories,
  onSave,
  onCancel,
  onEditLesson,
  onCreateLesson
}: GalaxyCourseEditorProps) {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    title: course?.title || '',
    description: course?.description || '',
    categoryId: course?.categoryId?.toString() || '',
    price: course?.price?.toString() || '0',
    estimatedTime: course?.estimatedTime || '',
    thumbnail: course?.thumbnail || '',
    published: course?.published || false,
    lessonTheme: course?.lessonTheme || 'galaxy'
  });
  
  const [courseLessons, setCourseLessons] = useState<Lesson[]>(lessons);
  const [selectedMissionType, setSelectedMissionType] = useState('exploration');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState('details');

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
        title: "Mission Completed",
        description: "The lesson has been removed from your space journey.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete lesson. Please try again.",
        variant: "destructive",
      });
    }
  };

  const getStarSystemInfo = (starSystem?: string) => {
    const systems: Record<string, { name: string; icon: string; color: string }> = {
      sol: { name: 'Sol System', icon: '☀️', color: 'bg-yellow-500' },
      'alpha-centauri': { name: 'Alpha Centauri', icon: '⭐', color: 'bg-blue-500' },
      kepler: { name: 'Kepler System', icon: '🌌', color: 'bg-purple-500' },
      trappist: { name: 'TRAPPIST-1', icon: '🌠', color: 'bg-red-500' },
      andromeda: { name: 'Andromeda Sector', icon: '🌌', color: 'bg-emerald-500' },
      nebula: { name: 'Orion Nebula', icon: '🌟', color: 'bg-violet-500' }
    };
    
    return systems[starSystem || 'sol'] || systems.sol;
  };

  const handleSave = async () => {
    if (!formData.title.trim() || !formData.description.trim() || !formData.categoryId) {
      toast({
        title: "Mission Parameters Missing",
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
        title: "Mission Saved",
        description: "Your galactic journey has been saved successfully.",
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
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900">
      <div className="container mx-auto px-6 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-6xl mx-auto"
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-cyan-400 space-font">
                {course?.id ? '🚀 Edit Space Mission' : '✨ Create New Galactic Journey'}
              </h1>
              <p className="text-purple-200 space-font mt-2">
                Design an epic space exploration for curious astronauts
              </p>
            </div>
            <Button 
              variant="outline" 
              onClick={onCancel} 
              className="border-purple-400 text-purple-200 space-font hover:bg-purple-800/20"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Cancel
            </Button>
          </div>

          {/* Star System Selection */}
          <Card className="mb-6 bg-black/40 border-cyan-500/30 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-cyan-400 space-font">🌌 Choose Star System</CardTitle>
              <p className="text-purple-200 text-sm">Select the cosmic region for your lessons</p>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {starSystems.slice(0, 6).map((system) => (
                  <motion.div
                    key={system.id}
                    className="p-4 rounded-lg border border-purple-500/30 bg-gradient-to-r from-purple-900/20 to-blue-900/20 hover:border-cyan-400/50 transition-all cursor-pointer"
                    whileHover={{ scale: 1.02 }}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{system.icon}</span>
                      <div>
                        <h3 className="text-cyan-300 space-font font-bold text-sm">{system.name}</h3>
                        <p className="text-purple-200 text-xs">{system.description}</p>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Main Editor */}
          <Card className="bg-black/40 border-cyan-500/30 backdrop-blur-sm">
            <CardContent className="p-6">
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="grid w-full grid-cols-4 bg-purple-900/50 border border-purple-700">
                  <TabsTrigger value="details" className="data-[state=active]:bg-cyan-600 space-font">
                    📊 Mission Brief
                  </TabsTrigger>
                  <TabsTrigger value="lessons" className="data-[state=active]:bg-cyan-600 space-font">
                    🚀 Exploration Logs
                  </TabsTrigger>
                  <TabsTrigger value="ai-generator" className="data-[state=active]:bg-cyan-600 space-font">
                    🤖 AI Navigator
                  </TabsTrigger>
                  <TabsTrigger value="settings" className="data-[state=active]:bg-cyan-600 space-font">
                    ⚙️ Ship Systems
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="details" className="mt-6 space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div>
                        <Label className="text-purple-200 space-font">Mission Title *</Label>
                        <Input
                          name="title"
                          value={formData.title}
                          onChange={handleInputChange}
                          placeholder="Enter your space mission title..."
                          className="bg-purple-900/30 border-cyan-500/30 text-purple-100 space-font"
                        />
                      </div>

                      <div>
                        <Label className="text-purple-200 space-font">Sector *</Label>
                        <Select value={formData.categoryId} onValueChange={(value) => handleSelectChange('categoryId', value)}>
                          <SelectTrigger className="bg-purple-900/30 border-cyan-500/30 text-purple-100">
                            <SelectValue placeholder="Select a sector" />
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
                          <Label className="text-purple-200 space-font">Credits Cost</Label>
                          <Input
                            type="number"
                            name="price"
                            value={formData.price}
                            onChange={handleInputChange}
                            placeholder="0"
                            className="bg-purple-900/30 border-cyan-500/30 text-purple-100 space-font"
                          />
                        </div>
                        <div>
                          <Label className="text-purple-200 space-font">Mission Duration</Label>
                          <Input
                            name="estimatedTime"
                            value={formData.estimatedTime}
                            onChange={handleInputChange}
                            placeholder="2 light-hours"
                            className="bg-purple-900/30 border-cyan-500/30 text-purple-100 space-font"
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <Label className="text-purple-200 space-font">Mission Briefing *</Label>
                      <Textarea
                        name="description"
                        value={formData.description}
                        onChange={handleInputChange}
                        placeholder="Describe the cosmic journey awaiting brave space explorers..."
                        rows={8}
                        className="bg-purple-900/30 border-cyan-500/30 text-purple-100 space-font"
                      />
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="lessons" className="mt-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-bold text-cyan-400 space-font">
                        Exploration Logs ({courseLessons.length})
                      </h3>
                      <Button 
                        onClick={onCreateLesson}
                        className="bg-cyan-600 hover:bg-cyan-700 space-font"
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Create Mission
                      </Button>
                    </div>

                    <DragDropContext onDragEnd={handleDragEnd}>
                      <Droppable droppableId="lessons">
                        {(provided) => (
                          <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-3">
                            {courseLessons.map((lesson, index) => {
                              const systemInfo = getStarSystemInfo(lesson.starSystem);
                              
                              return (
                                <Draggable key={lesson.id} draggableId={lesson.id.toString()} index={index}>
                                  {(provided) => (
                                    <Card
                                      ref={provided.innerRef}
                                      {...provided.draggableProps}
                                      className="bg-purple-900/30 border-purple-600 hover:border-cyan-500/50 transition-all"
                                    >
                                      <CardContent className="p-4">
                                        <div className="flex items-center justify-between">
                                          <div className="flex items-center gap-4">
                                            <div {...provided.dragHandleProps}>
                                              <GripVertical className="w-5 h-5 text-purple-400" />
                                            </div>
                                            
                                            <div className="flex items-center gap-3">
                                              <Badge className={`${systemInfo.color} text-white space-font`}>
                                                {systemInfo.icon} {systemInfo.name}
                                              </Badge>
                                              <div>
                                                <h4 className="font-medium text-cyan-300 space-font">
                                                  {lesson.title}
                                                </h4>
                                                <p className="text-sm text-purple-300 space-font">
                                                  Mission {index + 1}
                                                </p>
                                              </div>
                                            </div>
                                          </div>
                                          
                                          <div className="flex items-center gap-2">
                                            <Button 
                                              size="sm" 
                                              onClick={() => onEditLesson(lesson.id)}
                                              className="bg-blue-600 hover:bg-blue-700 space-font"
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
                      <div className="text-center py-12 border-2 border-dashed border-purple-600 rounded-lg">
                        <p className="text-purple-300 space-font mb-4">No missions in this journey yet</p>
                        <Button 
                          onClick={onCreateLesson}
                          className="bg-cyan-600 hover:bg-cyan-700 space-font"
                        >
                          <Plus className="w-4 h-4 mr-2" />
                          Create Your First Mission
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
                        title: "AI Navigator Ready",
                        description: "Your AI-generated mission content is ready to use.",
                      });
                    }}
                  />
                </TabsContent>

                <TabsContent value="settings" className="mt-6">
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <Label className="text-purple-200 space-font">Launch Mission</Label>
                        <p className="text-sm mt-1 text-purple-300 space-font">
                          Make this space journey available to all explorers
                        </p>
                      </div>
                      <Switch
                        checked={formData.published}
                        onCheckedChange={(checked) => handleSwitchChange('published', checked)}
                      />
                    </div>

                    <div>
                      <Label className="text-purple-200 space-font">Mission Type</Label>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3">
                        {missionTypes.map((type) => (
                          <motion.div
                            key={type.id}
                            className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                              selectedMissionType === type.id
                                ? 'border-cyan-400 bg-cyan-900/20'
                                : 'border-purple-600 bg-purple-900/20 hover:border-purple-500'
                            }`}
                            onClick={() => setSelectedMissionType(type.id)}
                            whileHover={{ scale: 1.02 }}
                          >
                            <div className="text-center">
                              <div className="text-2xl mb-2">{type.icon}</div>
                              <h4 className="text-cyan-300 space-font font-bold">{type.name}</h4>
                              <p className="text-purple-300 text-xs space-font mt-1">{type.description}</p>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </div>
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
              className="px-8 py-3 bg-cyan-600 hover:bg-cyan-700 text-white space-font"
            >
              {isSubmitting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
                  Launching Mission...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Save Mission
                </>
              )}
            </Button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}