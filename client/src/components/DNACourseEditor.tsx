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
import { Save, ArrowLeft, Plus, Edit, Trash2, GripVertical, Microscope, Dna, Sparkles } from 'lucide-react';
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
  geneSequence?: string;
}

interface DNACourseEditorProps {
  course?: Course;
  lessons?: Lesson[];
  categories: any[];
  onSave: (course: Course) => void;
  onCancel: () => void;
  onEditLesson: (lessonId: number) => void;
  onCreateLesson: () => void;
}

const geneSequences = [
  {
    id: 'helix-alpha',
    name: 'Alpha Helix',
    description: 'Basic protein structure fundamentals',
    icon: '🧬',
    color: 'from-emerald-500 to-teal-600',
    bases: ['Adenine', 'Thymine', 'Guanine', 'Cytosine']
  },
  {
    id: 'beta-sheet',
    name: 'Beta Sheet',
    description: 'Secondary structure complexities',
    icon: '🔬',
    color: 'from-blue-500 to-cyan-600',
    bases: ['Beta-strand', 'Loop regions', 'Hydrogen bonds']
  },
  {
    id: 'enzyme-complex',
    name: 'Enzyme Complex',
    description: 'Catalytic mechanisms and reactions',
    icon: '⚗️',
    color: 'from-purple-500 to-indigo-600',
    bases: ['Active site', 'Cofactors', 'Substrate binding']
  },
  {
    id: 'genome-wide',
    name: 'Genome Assembly',
    description: 'Large-scale genomic analysis',
    icon: '🧬',
    color: 'from-red-500 to-pink-600',
    bases: ['Chromosomes', 'Telomeres', 'Centromeres']
  },
  {
    id: 'molecular-machine',
    name: 'Molecular Machine',
    description: 'Complex cellular mechanisms',
    icon: '⚙️',
    color: 'from-orange-500 to-yellow-600',
    bases: ['Motor proteins', 'Ribosomes', 'Ion channels']
  },
  {
    id: 'transcription-hub',
    name: 'Transcription Hub',
    description: 'Gene expression and regulation',
    icon: '📜',
    color: 'from-violet-500 to-purple-600',
    bases: ['Promoters', 'Enhancers', 'Transcription factors']
  }
];

const researchTypes = [
  { id: 'basic', name: 'Basic Research', icon: '🔬', description: 'Fundamental discovery learning' },
  { id: 'applied', name: 'Applied Research', icon: '🧪', description: 'Practical application studies' },
  { id: 'clinical', name: 'Clinical Study', icon: '🏥', description: 'Medical and therapeutic focus' },
  { id: 'computational', name: 'Computational Biology', icon: '💻', description: 'Data analysis and modeling' }
];

export default function DNACourseEditor({
  course,
  lessons = [],
  categories,
  onSave,
  onCancel,
  onEditLesson,
  onCreateLesson
}: DNACourseEditorProps) {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    title: course?.title || '',
    description: course?.description || '',
    categoryId: course?.categoryId?.toString() || '',
    price: course?.price?.toString() || '0',
    estimatedTime: course?.estimatedTime || '',
    thumbnail: course?.thumbnail || '',
    published: course?.published || false,
    lessonTheme: course?.lessonTheme || 'dna'
  });
  
  const [courseLessons, setCourseLessons] = useState<Lesson[]>(lessons);
  const [selectedResearchType, setSelectedResearchType] = useState('basic');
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
        title: "Experiment Completed",
        description: "The lesson has been removed from your research journal.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete lesson. Please try again.",
        variant: "destructive",
      });
    }
  };

  const getGeneSequenceInfo = (geneSequence?: string) => {
    const sequences: Record<string, { name: string; icon: string; color: string }> = {
      'helix-alpha': { name: 'Alpha Helix', icon: '🧬', color: 'bg-emerald-500' },
      'beta-sheet': { name: 'Beta Sheet', icon: '🔬', color: 'bg-blue-500' },
      'enzyme-complex': { name: 'Enzyme Complex', icon: '⚗️', color: 'bg-purple-500' },
      'genome-wide': { name: 'Genome Assembly', icon: '🧬', color: 'bg-red-500' },
      'molecular-machine': { name: 'Molecular Machine', icon: '⚙️', color: 'bg-orange-500' },
      'transcription-hub': { name: 'Transcription Hub', icon: '📜', color: 'bg-violet-500' }
    };
    
    return sequences[geneSequence || 'helix-alpha'] || sequences['helix-alpha'];
  };

  const handleSave = async () => {
    if (!formData.title.trim() || !formData.description.trim() || !formData.categoryId) {
      toast({
        title: "Research Parameters Missing",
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
        title: "Research Saved",
        description: "Your molecular discovery journey has been saved successfully.",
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
    <div className="min-h-screen bg-gradient-to-br from-emerald-900 via-teal-900 to-cyan-900">
      <div className="container mx-auto px-6 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-6xl mx-auto"
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-emerald-400 bio-font">
                {course?.id ? '🔬 Edit Research Project' : '✨ Create New Molecular Discovery'}
              </h1>
              <p className="text-teal-200 bio-font mt-2">
                Design an epic molecular exploration for curious researchers
              </p>
            </div>
            <Button 
              variant="outline" 
              onClick={onCancel} 
              className="border-teal-400 text-teal-200 bio-font hover:bg-teal-800/20"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Cancel
            </Button>
          </div>

          {/* Gene Sequence Selection */}
          <Card className="mb-6 bg-black/40 border-emerald-500/30 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-emerald-400 bio-font">🧬 Choose Research Focus</CardTitle>
              <p className="text-teal-200 text-sm">Select the molecular structure for your lessons</p>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {geneSequences.slice(0, 6).map((sequence) => (
                  <motion.div
                    key={sequence.id}
                    className="p-4 rounded-lg border border-teal-500/30 bg-gradient-to-r from-teal-900/20 to-emerald-900/20 hover:border-emerald-400/50 transition-all cursor-pointer"
                    whileHover={{ scale: 1.02 }}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{sequence.icon}</span>
                      <div>
                        <h3 className="text-emerald-300 bio-font font-bold text-sm">{sequence.name}</h3>
                        <p className="text-teal-200 text-xs">{sequence.description}</p>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Main Editor */}
          <Card className="bg-black/40 border-emerald-500/30 backdrop-blur-sm">
            <CardContent className="p-6">
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="grid w-full grid-cols-4 bg-teal-900/50 border border-teal-700">
                  <TabsTrigger value="details" className="data-[state=active]:bg-emerald-600 bio-font">
                    📊 Research Brief
                  </TabsTrigger>
                  <TabsTrigger value="lessons" className="data-[state=active]:bg-emerald-600 bio-font">
                    🔬 Lab Experiments
                  </TabsTrigger>
                  <TabsTrigger value="ai-generator" className="data-[state=active]:bg-emerald-600 bio-font">
                    🧬 AI Lab Assistant
                  </TabsTrigger>
                  <TabsTrigger value="settings" className="data-[state=active]:bg-emerald-600 bio-font">
                    ⚙️ Lab Equipment
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="details" className="mt-6 space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div>
                        <Label className="text-teal-200 bio-font">Research Title *</Label>
                        <Input
                          name="title"
                          value={formData.title}
                          onChange={handleInputChange}
                          placeholder="Enter your research project title..."
                          className="bg-teal-900/30 border-emerald-500/30 text-teal-100 bio-font"
                        />
                      </div>

                      <div>
                        <Label className="text-teal-200 bio-font">Research Field *</Label>
                        <Select value={formData.categoryId} onValueChange={(value) => handleSelectChange('categoryId', value)}>
                          <SelectTrigger className="bg-teal-900/30 border-emerald-500/30 text-teal-100">
                            <SelectValue placeholder="Select a field" />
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
                          <Label className="text-teal-200 bio-font">Grant Funding</Label>
                          <Input
                            type="number"
                            name="price"
                            value={formData.price}
                            onChange={handleInputChange}
                            placeholder="0"
                            className="bg-teal-900/30 border-emerald-500/30 text-teal-100 bio-font"
                          />
                        </div>
                        <div>
                          <Label className="text-teal-200 bio-font">Research Duration</Label>
                          <Input
                            name="estimatedTime"
                            value={formData.estimatedTime}
                            onChange={handleInputChange}
                            placeholder="2 lab sessions"
                            className="bg-teal-900/30 border-emerald-500/30 text-teal-100 bio-font"
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <Label className="text-teal-200 bio-font">Research Abstract *</Label>
                      <Textarea
                        name="description"
                        value={formData.description}
                        onChange={handleInputChange}
                        placeholder="Describe the molecular discovery journey awaiting curious researchers..."
                        rows={8}
                        className="bg-teal-900/30 border-emerald-500/30 text-teal-100 bio-font"
                      />
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="lessons" className="mt-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-bold text-emerald-400 bio-font">
                        Lab Experiments ({courseLessons.length})
                      </h3>
                      <Button 
                        onClick={onCreateLesson}
                        className="bg-emerald-600 hover:bg-emerald-700 bio-font"
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Create Experiment
                      </Button>
                    </div>

                    <DragDropContext onDragEnd={handleDragEnd}>
                      <Droppable droppableId="lessons">
                        {(provided) => (
                          <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-3">
                            {courseLessons.map((lesson, index) => {
                              const sequenceInfo = getGeneSequenceInfo(lesson.geneSequence);
                              
                              return (
                                <Draggable key={lesson.id} draggableId={lesson.id.toString()} index={index}>
                                  {(provided) => (
                                    <Card
                                      ref={provided.innerRef}
                                      {...provided.draggableProps}
                                      className="bg-teal-900/30 border-teal-600 hover:border-emerald-500/50 transition-all"
                                    >
                                      <CardContent className="p-4">
                                        <div className="flex items-center justify-between">
                                          <div className="flex items-center gap-4">
                                            <div {...provided.dragHandleProps}>
                                              <GripVertical className="w-5 h-5 text-teal-400" />
                                            </div>
                                            
                                            <div className="flex items-center gap-3">
                                              <Badge className={`${sequenceInfo.color} text-white bio-font`}>
                                                {sequenceInfo.icon} {sequenceInfo.name}
                                              </Badge>
                                              <div>
                                                <h4 className="font-medium text-emerald-300 bio-font">
                                                  {lesson.title}
                                                </h4>
                                                <p className="text-sm text-teal-300 bio-font">
                                                  Experiment {index + 1}
                                                </p>
                                              </div>
                                            </div>
                                          </div>
                                          
                                          <div className="flex items-center gap-2">
                                            <Button 
                                              size="sm" 
                                              onClick={() => onEditLesson(lesson.id)}
                                              className="bg-blue-600 hover:bg-blue-700 bio-font"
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
                      <div className="text-center py-12 border-2 border-dashed border-teal-600 rounded-lg">
                        <p className="text-teal-300 bio-font mb-4">No experiments in this research yet</p>
                        <Button 
                          onClick={onCreateLesson}
                          className="bg-emerald-600 hover:bg-emerald-700 bio-font"
                        >
                          <Plus className="w-4 h-4 mr-2" />
                          Create Your First Experiment
                        </Button>
                      </div>
                    )}
                  </div>
                </TabsContent>

                <TabsContent value="ai-generator" className="mt-6">
                  <AIContentGenerator
                    theme="dna"
                    context={{
                      courseTitle: formData.title,
                      selectedStructure: selectedGeneSequence
                    }}
                    onContentGenerated={(content) => {
                      // Handle the generated content - could auto-create a lesson or provide suggestions
                      console.log('Generated content:', content);
                      toast({
                        title: "Lab Assistant Ready",
                        description: "Your AI-generated experiment content is ready to use.",
                      });
                    }}
                  />
                </TabsContent>

                <TabsContent value="settings" className="mt-6">
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <Label className="text-teal-200 bio-font">Publish Research</Label>
                        <p className="text-sm mt-1 text-teal-300 bio-font">
                          Make this research available to all scientists
                        </p>
                      </div>
                      <Switch
                        checked={formData.published}
                        onCheckedChange={(checked) => handleSwitchChange('published', checked)}
                      />
                    </div>

                    <div>
                      <Label className="text-teal-200 bio-font">Research Type</Label>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3">
                        {researchTypes.map((type) => (
                          <motion.div
                            key={type.id}
                            className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                              selectedResearchType === type.id
                                ? 'border-emerald-400 bg-emerald-900/20'
                                : 'border-teal-600 bg-teal-900/20 hover:border-teal-500'
                            }`}
                            onClick={() => setSelectedResearchType(type.id)}
                            whileHover={{ scale: 1.02 }}
                          >
                            <div className="text-center">
                              <div className="text-2xl mb-2">{type.icon}</div>
                              <h4 className="text-emerald-300 bio-font font-bold">{type.name}</h4>
                              <p className="text-teal-300 text-xs bio-font mt-1">{type.description}</p>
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
              className="px-8 py-3 bg-emerald-600 hover:bg-emerald-700 text-white bio-font"
            >
              {isSubmitting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
                  Publishing Research...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Save Research
                </>
              )}
            </Button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}