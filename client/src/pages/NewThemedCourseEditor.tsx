import React, { useState, useEffect } from 'react';
import { useLocation, useRoute } from 'wouter';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useToast } from '@/hooks/use-toast';
import { 
  Save, 
  Plus, 
  Trash, 
  FileEdit, 
  Book, 
  Settings, 
  Eye,
  GripVertical,
  Loader2,
  Dna,
  Globe,
  Languages,
  Sword,
  Palette,
  CheckCircle2,
  Lock,
  AlertTriangle
} from 'lucide-react';
import { Course, Lesson, User, Category, CourseTheme, ThemeSettings, DNAThemeSettings, GalaxyThemeSettings, LanguageThemeSettings, RPGThemeSettings } from '@/types';
import { apiRequest } from '@/lib/queryClient';

// Visual theme types matching the existing interface
export type LessonThemeType = 'standard' | 'galaxy' | 'pixelrpg' | 'dna' | 'modern' | 'language';

interface LessonThemeOption {
  id: LessonThemeType;
  name: string;
  description: string;
  previewColor: string;
  secondaryColor?: string;
  icon?: React.ReactNode;
}

interface LessonItemProps {
  lesson: Lesson;
  index: number;
  onDelete: (lessonId: number) => void;
  onEdit: (lessonId: number) => void;
}

interface NewLessonFormProps {
  onAddLesson: (title: string) => void;
  onCancel: () => void;
}

interface CourseFormData {
  title: string;
  description: string;
  categoryId: number;
  price: string;
  estimatedTime: string;
  hashtags: string[];
  published: boolean;
  lessonTheme: LessonThemeType;
  themeSettings: ThemeSettings;
}

const themeOptions: LessonThemeOption[] = [
  {
    id: 'standard',
    name: 'Standard',
    description: 'Classic layout with clean design',
    previewColor: 'bg-blue-500',
  },
  {
    id: 'galaxy',
    name: 'Galaxy',
    description: 'Space-themed with stars and gradients',
    previewColor: 'bg-indigo-700',
    secondaryColor: 'bg-purple-500'
  },
  {
    id: 'pixelrpg',
    name: 'Pixel RPG',
    description: 'Retro gaming inspired visuals',
    previewColor: 'bg-green-600',
    secondaryColor: 'bg-yellow-500'
  },
  {
    id: 'dna',
    name: 'DNA',
    description: 'Science and biology theme',
    previewColor: 'bg-cyan-600',
    secondaryColor: 'bg-teal-400'
  },
  {
    id: 'modern',
    name: 'Modern',
    description: 'Contemporary design with bold colors',
    previewColor: 'bg-red-500',
    secondaryColor: 'bg-orange-400'
  },
  {
    id: 'language',
    name: 'Language Course',
    description: 'Optimized for language learning with vocabulary focus',
    previewColor: 'bg-green-500',
    secondaryColor: 'bg-blue-400'
  }
];

const LessonItem: React.FC<LessonItemProps> = ({ lesson, index, onDelete, onEdit }) => {
  if (!lesson || !lesson.id) {
    return null;
  }

  return (
    <Draggable draggableId={lesson.id.toString()} index={index}>
      {(provided) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          className="bg-white dark:bg-gray-800 border dark:border-gray-700 rounded-lg mb-3 p-4 flex items-center shadow-sm hover:shadow-md transition-all duration-200"
        >
          <div {...provided.dragHandleProps} className="mr-3 text-gray-400 cursor-move">
            <GripVertical className="h-5 w-5" />
          </div>
          <div className="flex-1">
            <span className="font-medium">{lesson.title || 'Untitled Lesson'}</span>
          </div>
          <div className="flex space-x-2">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => onEdit(lesson.id)}
              className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
            >
              <FileEdit className="h-4 w-4" />
            </Button>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => onDelete(lesson.id)}
              className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300"
            >
              <Trash className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </Draggable>
  );
};

const NewLessonForm: React.FC<NewLessonFormProps> = ({ onAddLesson, onCancel }) => {
  const [title, setTitle] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim()) {
      onAddLesson(title.trim());
      setTitle('');
    }
  };

  return (
    <div className="border rounded-lg p-4 mb-4 bg-white dark:bg-gray-800">
      <form onSubmit={handleSubmit}>
        <div className="space-y-4">
          <div>
            <Label htmlFor="lesson-title">Lesson Title</Label>
            <Input
              id="lesson-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter lesson title"
              autoFocus
            />
          </div>
          <div className="flex space-x-2">
            <Button type="submit" disabled={!title.trim()}>
              Add Lesson
            </Button>
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
};

const LessonVisualThemeSelector: React.FC<{ selectedTheme: LessonThemeType; onChange: (theme: LessonThemeType) => void; isEditing?: boolean; isRPGLocked?: boolean }> = ({ selectedTheme, onChange, isEditing = false, isRPGLocked = false }) => {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Palette className="h-5 w-5 text-gray-600 dark:text-gray-400" />
        <h3 className="text-lg font-semibold">Lesson Visual Theme</h3>
      </div>
      <p className="text-sm text-gray-600 dark:text-gray-400">
        Choose a visual theme for your lessons. This will determine how lesson content is displayed to students.
      </p>
      
      <RadioGroup 
        value={selectedTheme} 
        onValueChange={(value) => onChange(value as LessonThemeType)}
        className="grid grid-cols-2 md:grid-cols-3 gap-4"
      >
        {themeOptions.map((theme) => {
          const isRPGTheme = theme.id === 'pixelrpg';
          const isDisabled = isEditing && isRPGTheme;
          
          return (
            <div key={theme.id} className="relative">
              <RadioGroupItem
                value={theme.id}
                id={theme.id}
                className="peer sr-only"
                disabled={isDisabled}
              />
              <Label
                htmlFor={theme.id}
                className={`flex flex-col items-center space-y-3 rounded-lg border-2 p-4 transition-all ${
                  isDisabled 
                    ? 'border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 opacity-50 cursor-not-allowed' 
                    : 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5 cursor-pointer'
                }`}
              >
              {/* Visual Preview */}
              <div className="relative w-full h-20 rounded-lg overflow-hidden">
                <div className={`w-full h-full ${theme.previewColor} relative`}>
                  {theme.secondaryColor && (
                    <>
                      <div className={`absolute top-2 left-2 w-8 h-3 ${theme.secondaryColor} rounded`}></div>
                      <div className={`absolute bottom-2 right-2 w-12 h-2 ${theme.secondaryColor} rounded`}></div>
                    </>
                  )}
                  <div className="absolute top-2 left-2 w-16 h-1 bg-white/70 rounded"></div>
                  <div className="absolute top-4 left-2 w-12 h-1 bg-white/50 rounded"></div>
                </div>
              </div>
              
              {/* Theme Info */}
              <div className="text-center">
                <div className="font-medium text-sm">{theme.name}</div>
                <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  {theme.description}
                </div>
              </div>
              
              {/* Selected Indicator */}
              {selectedTheme === theme.id && (
                <div className="absolute top-2 right-2">
                  <CheckCircle2 className="h-5 w-5 text-primary bg-white dark:bg-gray-800 rounded-full" />
                </div>
              )}
              
              {/* Lock Indicator for RPG when editing */}
              {isDisabled && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/20 rounded-lg">
                  <div className="bg-white dark:bg-gray-800 rounded-full p-2">
                    <Lock className="h-4 w-4 text-gray-600 dark:text-gray-400" />
                  </div>
                </div>
              )}
            </Label>
          </div>
          )
        })}
      </RadioGroup>
    </div>
  );
};

const ThemeSpecificSettings: React.FC<{ theme: LessonThemeType; settings: ThemeSettings; onSettingsUpdate: (settings: ThemeSettings) => void }> = ({ theme, settings, onSettingsUpdate }) => {
  if (theme === 'standard' || theme === 'modern') {
    return null;
  }

  const renderSettings = () => {
    switch (theme) {
      case 'dna':
        const dnaSettings = settings as DNAThemeSettings || { enableBranching: false, scientificMode: true, diagramSupport: true };
        return (
          <Card className="border-cyan-200 bg-gradient-to-br from-cyan-50 to-teal-50 dark:from-cyan-900/20 dark:to-teal-900/20">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Dna className="h-5 w-5 text-cyan-600" />
                <CardTitle className="text-cyan-700 dark:text-cyan-300">DNA Science Settings</CardTitle>
              </div>
              <CardDescription>Configure scientific learning features</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="branching">Enable Lesson Branching</Label>
                <Switch
                  id="branching"
                  checked={dnaSettings.enableBranching}
                  onCheckedChange={(checked) => onSettingsUpdate({ ...dnaSettings, enableBranching: checked })}
                />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="scientific">Scientific Quiz Mode</Label>
                <Switch
                  id="scientific"
                  checked={dnaSettings.scientificMode}
                  onCheckedChange={(checked) => onSettingsUpdate({ ...dnaSettings, scientificMode: checked })}
                />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="diagrams">Diagram Support</Label>
                <Switch
                  id="diagrams"
                  checked={dnaSettings.diagramSupport}
                  onCheckedChange={(checked) => onSettingsUpdate({ ...dnaSettings, diagramSupport: checked })}
                />
              </div>
            </CardContent>
          </Card>
        );

      case 'galaxy':
        const galaxySettings = settings as GalaxyThemeSettings || { enableNonLinear: true, hiddenPlanets: false, explorationMode: true };
        return (
          <Card className="border-indigo-200 bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Globe className="h-5 w-5 text-indigo-600" />
                <CardTitle className="text-indigo-700 dark:text-indigo-300">Galaxy Exploration Settings</CardTitle>
              </div>
              <CardDescription>Configure space exploration features</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="nonlinear">Non-Linear Navigation</Label>
                <Switch
                  id="nonlinear"
                  checked={galaxySettings.enableNonLinear}
                  onCheckedChange={(checked) => onSettingsUpdate({ ...galaxySettings, enableNonLinear: checked })}
                />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="hidden">Hidden Planets (Bonus Content)</Label>
                <Switch
                  id="hidden"
                  checked={galaxySettings.hiddenPlanets}
                  onCheckedChange={(checked) => onSettingsUpdate({ ...galaxySettings, hiddenPlanets: checked })}
                />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="exploration">Exploration Mode</Label>
                <Switch
                  id="exploration"
                  checked={galaxySettings.explorationMode}
                  onCheckedChange={(checked) => onSettingsUpdate({ ...galaxySettings, explorationMode: checked })}
                />
              </div>
            </CardContent>
          </Card>
        );

      case 'language':
        const languageSettings = settings as LanguageThemeSettings || { sourceLanguage: 'en', targetLanguage: 'es', audioSupport: true, dailyStreakEnabled: true };
        return (
          <Card className="border-green-200 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Languages className="h-5 w-5 text-green-600" />
                <CardTitle className="text-green-700 dark:text-green-300">Language Learning Settings</CardTitle>
              </div>
              <CardDescription>Configure language acquisition features</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="source">Source Language</Label>
                  <Select value={languageSettings.sourceLanguage} onValueChange={(value) => onSettingsUpdate({ ...languageSettings, sourceLanguage: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select source language" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="en">English</SelectItem>
                      <SelectItem value="es">Spanish</SelectItem>
                      <SelectItem value="fr">French</SelectItem>
                      <SelectItem value="de">German</SelectItem>
                      <SelectItem value="pl">Polish</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="target">Target Language</Label>
                  <Select value={languageSettings.targetLanguage} onValueChange={(value) => onSettingsUpdate({ ...languageSettings, targetLanguage: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select target language" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="en">English</SelectItem>
                      <SelectItem value="es">Spanish</SelectItem>
                      <SelectItem value="fr">French</SelectItem>
                      <SelectItem value="de">German</SelectItem>
                      <SelectItem value="pl">Polish</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="audio">Audio Support</Label>
                <Switch
                  id="audio"
                  checked={languageSettings.audioSupport}
                  onCheckedChange={(checked) => onSettingsUpdate({ ...languageSettings, audioSupport: checked })}
                />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="streak">Daily Streak Tracking</Label>
                <Switch
                  id="streak"
                  checked={languageSettings.dailyStreakEnabled}
                  onCheckedChange={(checked) => onSettingsUpdate({ ...languageSettings, dailyStreakEnabled: checked })}
                />
              </div>
            </CardContent>
          </Card>
        );

      case 'pixelrpg':
        const rpgSettings = settings as RPGThemeSettings || { characterName: 'Hero', startingLevel: 1, enableCutscenes: true, storyMode: true, difficulty: 'normal' };
        return (
          <Card className="border-green-200 bg-gradient-to-br from-green-50 to-yellow-50 dark:from-green-900/20 dark:to-yellow-900/20">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Sword className="h-5 w-5 text-green-600" />
                <CardTitle className="text-green-700 dark:text-green-300">Pixel RPG Settings</CardTitle>
                <Badge variant="secondary" className="ml-auto">Locked After Creation</Badge>
              </div>
              <CardDescription>Configure retro gaming adventure features</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="character">Character Name</Label>
                <Input
                  id="character"
                  value={rpgSettings.characterName}
                  onChange={(e) => onSettingsUpdate({ ...rpgSettings, characterName: e.target.value })}
                  placeholder="Hero's name"
                />
              </div>
              <div>
                <Label htmlFor="level">Starting Level</Label>
                <Select value={rpgSettings.startingLevel.toString()} onValueChange={(value) => onSettingsUpdate({ ...rpgSettings, startingLevel: parseInt(value) })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">Level 1 (Beginner)</SelectItem>
                    <SelectItem value="5">Level 5 (Intermediate)</SelectItem>
                    <SelectItem value="10">Level 10 (Advanced)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="difficulty">Difficulty</Label>
                <Select value={rpgSettings.difficulty} onValueChange={(value: 'easy' | 'normal' | 'hard') => onSettingsUpdate({ ...rpgSettings, difficulty: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="easy">Easy</SelectItem>
                    <SelectItem value="normal">Normal</SelectItem>
                    <SelectItem value="hard">Hard</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="cutscenes">Enable Cutscenes</Label>
                <Switch
                  id="cutscenes"
                  checked={rpgSettings.enableCutscenes}
                  onCheckedChange={(checked) => onSettingsUpdate({ ...rpgSettings, enableCutscenes: checked })}
                />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="story">Story Mode</Label>
                <Switch
                  id="story"
                  checked={rpgSettings.storyMode}
                  onCheckedChange={(checked) => onSettingsUpdate({ ...rpgSettings, storyMode: checked })}
                />
              </div>
            </CardContent>
          </Card>
        );

      default:
        return null;
    }
  };

  return (
    <div className="mb-6">
      {renderSettings()}
    </div>
  );
};

export const NewThemedCourseEditor: React.FC = () => {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // Use useRoute to properly extract course ID from URL
  const [match, params] = useRoute('/courses/:id/themed-edit');
  const courseId = match ? params.id : null;

  // Define getDefaultThemeSettings function first
  const getDefaultThemeSettings = (theme: LessonThemeType): ThemeSettings => {
    switch (theme) {
      case 'dna':
        return { enableBranching: false, scientificMode: true, diagramSupport: true } as DNAThemeSettings;
      case 'galaxy':
        return { enableNonLinear: true, hiddenPlanets: false, explorationMode: true } as GalaxyThemeSettings;
      case 'language':
        return { sourceLanguage: 'en', targetLanguage: 'es', audioSupport: true, dailyStreakEnabled: true } as LanguageThemeSettings;
      case 'pixelrpg':
        return { characterName: 'Hero', startingLevel: 1, enableCutscenes: true, storyMode: true, difficulty: 'normal' } as RPGThemeSettings;
      default:
        return {} as ThemeSettings;
    }
  };
  
  const [formData, setFormData] = useState<CourseFormData>({
    title: '',
    description: '',
    categoryId: 1,
    price: '0',
    estimatedTime: '',
    hashtags: [],
    published: false,
    lessonTheme: 'standard',
    themeSettings: getDefaultThemeSettings('standard')
  });

  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [showAddLesson, setShowAddLesson] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [hashtagInput, setHashtagInput] = useState('');

  const isCreating = !courseId || courseId === 'new';
  const isRPGLocked = !isCreating && formData.lessonTheme === 'pixelrpg';

  // Debug logging
  console.log('NewThemedCourseEditor - courseId:', courseId, 'isCreating:', isCreating);
  console.log('Current formData:', formData);

  // Load existing course data when editing
  const { data: existingCourse, isLoading: courseLoading } = useQuery<any>({
    queryKey: [`/api/courses/${courseId}`],
    enabled: !isCreating && !!courseId,
  });

  const { data: existingLessons, isLoading: lessonsLoading } = useQuery<any[]>({
    queryKey: [`/api/courses/${courseId}/lessons`],
    enabled: !isCreating && !!courseId,
  });

  // Update form data when existing course data is loaded
  useEffect(() => {
    console.log('Course data loading effect triggered:', { 
      existingCourse, 
      isCreating, 
      courseId,
      courseLoading 
    });
    
    if (existingCourse && !isCreating && !courseLoading) {
      console.log('Loading existing course data:', existingCourse);
      const courseData = existingCourse as any;
      const newFormData = {
        title: courseData.title || '',
        description: courseData.description || '',
        categoryId: courseData.categoryId || 1,
        price: courseData.price?.toString() || '0',
        estimatedTime: courseData.estimatedTime || '',
        hashtags: courseData.hashtags || [],
        published: courseData.published || false,
        lessonTheme: courseData.lessonTheme || 'standard',
        themeSettings: courseData.themeSettings || getDefaultThemeSettings(courseData.lessonTheme || 'standard')
      };
      console.log('Setting form data to:', newFormData);
      setFormData(newFormData);
    }
  }, [existingCourse, isCreating, courseLoading]);

  // Update lessons when existing lessons data is loaded
  useEffect(() => {
    if (existingLessons && !isCreating) {
      setLessons((existingLessons as any) || []);
    }
  }, [existingLessons, isCreating]);



  const handleThemeChange = (newTheme: LessonThemeType) => {
    if (isRPGLocked && formData.lessonTheme === 'pixelrpg') return;
    
    setFormData(prev => ({
      ...prev,
      lessonTheme: newTheme,
      themeSettings: getDefaultThemeSettings(newTheme)
    }));
  };

  const handleThemeSettingsUpdate = (settings: ThemeSettings) => {
    setFormData(prev => ({
      ...prev,
      themeSettings: settings
    }));
  };

  const handleAddHashtag = () => {
    if (hashtagInput.trim() && !formData.hashtags.includes(hashtagInput.trim())) {
      setFormData(prev => ({
        ...prev,
        hashtags: [...prev.hashtags, hashtagInput.trim()]
      }));
      setHashtagInput('');
    }
  };

  const handleRemoveHashtag = (hashtag: string) => {
    setFormData(prev => ({
      ...prev,
      hashtags: prev.hashtags.filter(h => h !== hashtag)
    }));
  };

  const handleAddLesson = async (title: string) => {
    try {
      const newLesson = {
        title,
        courseId: parseInt(courseId!),
        orderIndex: lessons.length,
        content: '',
        type: 'text'
      };

      const response = await apiRequest('POST', '/api/lessons', newLesson);
      if (response.ok) {
        const createdLesson = await response.json();
        setLessons(prev => [...prev, createdLesson]);
        setShowAddLesson(false);
        toast({
          title: "Lesson added",
          description: `"${title}" has been added to your course.`,
        });
      } else {
        throw new Error('Failed to create lesson');
      }
    } catch (error) {
      console.error('Error creating lesson:', error);
      toast({
        title: "Error",
        description: "Failed to add lesson. Please try again.",
        variant: "destructive"
      });
    }
  };

  const handleDeleteLesson = async (lessonId: number) => {
    try {
      const response = await apiRequest('DELETE', `/api/lessons/${lessonId}`);
      if (response.ok) {
        setLessons(prev => prev.filter(lesson => lesson.id !== lessonId));
        toast({
          title: "Lesson deleted",
          description: "The lesson has been removed from your course.",
        });
      } else {
        throw new Error('Failed to delete lesson');
      }
    } catch (error) {
      console.error('Error deleting lesson:', error);
      toast({
        title: "Error",
        description: "Failed to delete lesson. Please try again.",
        variant: "destructive"
      });
    }
  };

  const handleEditLesson = (lessonId: number) => {
    navigate(`/lessons/${lessonId}/edit`);
  };

  const handleSaveCourse = async () => {
    setIsSaving(true);
    try {
      const courseData = {
        title: formData.title,
        description: formData.description,
        categoryId: formData.categoryId,
        estimatedTime: formData.estimatedTime,
        hashtags: formData.hashtags,
        published: formData.published,
        lessonTheme: formData.lessonTheme,
        themeSettings: formData.themeSettings
      };

      let response;
      if (isCreating) {
        response = await fetch('/api/courses', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(courseData)
        });
      } else {
        response = await fetch(`/api/courses/${courseId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(courseData)
        });
      }

      if (!response.ok) {
        throw new Error('Failed to save course');
      }

      const savedCourse = await response.json();
      
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: ['/api/courses'] });
      queryClient.invalidateQueries({ queryKey: ['/api/courses', courseId] });
      
      toast({
        title: isCreating ? "Course created" : "Course updated",
        description: isCreating 
          ? "Your new course has been created successfully."
          : "Your course has been updated successfully.",
      });

      if (isCreating) {
        navigate(`/courses/${savedCourse.id}/themed-edit`);
      }
    } catch (error) {
      toast({
        title: "Error",
        description: `Failed to ${isCreating ? 'create' : 'update'} course. Please try again.`,
        variant: "destructive"
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDragEnd = (result: any) => {
    if (!result.destination) return;
    
    const items = Array.from(lessons);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);
    
    setLessons(items);
  };

  // Show loading state while fetching existing course data
  if (!isCreating && (courseLoading || lessonsLoading)) {
    return (
      <div className="max-w-4xl mx-auto p-6 space-y-8">
        <div className="flex items-center justify-center py-12">
          <div className="flex items-center space-x-2">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <span className="text-lg text-gray-600">Loading course data...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">
            {isCreating ? 'Create New Course' : 'Edit Course'}
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            {isCreating 
              ? 'Design your course with themed learning experiences'
              : 'Update your course settings and content'
            }
          </p>
        </div>
      </div>

      <Tabs defaultValue="basic" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="basic">Basic Info</TabsTrigger>
          <TabsTrigger value="theme">Visual Theme</TabsTrigger>
          <TabsTrigger value="lessons">Lessons</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="basic" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Course Information</CardTitle>
              <CardDescription>Basic details about your course</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="title">Course Title</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="Enter course title"
                />
              </div>
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Describe your course"
                  rows={4}
                />
              </div>
              <div>
                <Label htmlFor="estimatedTime">Estimated Time</Label>
                <Input
                  id="estimatedTime"
                  value={formData.estimatedTime}
                  onChange={(e) => setFormData(prev => ({ ...prev, estimatedTime: e.target.value }))}
                  placeholder="e.g., 2 hours"
                />
              </div>
              <div>
                <Label htmlFor="hashtags">Hashtags</Label>
                <div className="flex gap-2 mb-2">
                  <Input
                    id="hashtags"
                    value={hashtagInput}
                    onChange={(e) => setHashtagInput(e.target.value)}
                    placeholder="Add hashtag"
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddHashtag())}
                  />
                  <Button type="button" onClick={handleAddHashtag}>
                    Add
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {formData.hashtags.map((hashtag) => (
                    <Badge key={hashtag} variant="secondary" className="cursor-pointer" onClick={() => handleRemoveHashtag(hashtag)}>
                      #{hashtag} ×
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="theme" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Visual Theme Selection</CardTitle>
              <CardDescription>Choose how your course will be visually presented to students</CardDescription>
            </CardHeader>
            <CardContent>
              <LessonVisualThemeSelector
                selectedTheme={formData.lessonTheme}
                onChange={handleThemeChange}
                isEditing={!isCreating}
                isRPGLocked={isRPGLocked}
              />
            </CardContent>
          </Card>

          {/* Theme-specific settings */}
          <ThemeSpecificSettings
            theme={formData.lessonTheme}
            settings={formData.themeSettings}
            onSettingsUpdate={handleThemeSettingsUpdate}
          />

          {/* RPG Lock Warning */}
          {isRPGLocked && (
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                This course uses Pixel RPG theme. The visual theme cannot be changed once the course is created.
              </AlertDescription>
            </Alert>
          )}
        </TabsContent>

        <TabsContent value="lessons" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Course Lessons</CardTitle>
              <CardDescription>
                {lessons.length === 0 
                  ? "Your course doesn't have any lessons yet. Add your first lesson to get started."
                  : "Drag and drop to reorder your lessons. Click on edit to modify lesson content."}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {showAddLesson ? (
                <NewLessonForm 
                  onAddLesson={handleAddLesson}
                  onCancel={() => setShowAddLesson(false)}
                />
              ) : (
                <Button 
                  onClick={() => setShowAddLesson(true)}
                  className="mb-4"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Lesson
                </Button>
              )}

              {lessons.length === 0 && !showAddLesson ? (
                <div className="border dark:border-gray-700 rounded-lg p-8 text-center bg-gray-50 dark:bg-gray-800">
                  <Book className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium mb-2">No Lessons Yet</h3>
                  <p className="text-gray-500 dark:text-gray-400 mb-4">
                    Start building your course by adding your first lesson.
                  </p>
                  <Button onClick={() => setShowAddLesson(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Create First Lesson
                  </Button>
                </div>
              ) : (
                <DragDropContext onDragEnd={handleDragEnd}>
                  <Droppable droppableId="lessons">
                    {(provided) => (
                      <div
                        {...provided.droppableProps}
                        ref={provided.innerRef}
                        className="space-y-2"
                      >
                        {lessons.filter(lesson => lesson && lesson.id).map((lesson, index) => (
                          <LessonItem
                            key={lesson.id}
                            lesson={lesson}
                            index={index}
                            onDelete={handleDeleteLesson}
                            onEdit={handleEditLesson}
                          />
                        ))}
                        {provided.placeholder}
                      </div>
                    )}
                  </Droppable>
                </DragDropContext>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Publication Settings</CardTitle>
              <CardDescription>Configure visibility and publication status</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-8">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="published" className="text-base">Publish Course</Label>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Make your course visible to students
                    </p>
                  </div>
                  <Switch
                    id="published"
                    checked={formData.published}
                    onCheckedChange={(checked) => setFormData(prev => ({ ...prev, published: checked }))}
                  />
                </div>

                <Separator />

                <div>
                  <h3 className="text-lg font-medium mb-4">Publication Requirements</h3>
                  <div className="space-y-2">
                    <div className="flex items-start">
                      <div className={`flex-shrink-0 h-5 w-5 rounded-full ${
                        formData.title ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-600'
                      } mr-3 mt-0.5`}></div>
                      <p className="text-sm">Course has a title</p>
                    </div>
                    <div className="flex items-start">
                      <div className={`flex-shrink-0 h-5 w-5 rounded-full ${
                        formData.description ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-600'
                      } mr-3 mt-0.5`}></div>
                      <p className="text-sm">Course has a description</p>
                    </div>
                    <div className="flex items-start">
                      <div className={`flex-shrink-0 h-5 w-5 rounded-full ${
                        formData.hashtags.length > 0 ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-600'
                      } mr-3 mt-0.5`}></div>
                      <p className="text-sm">Course has hashtags</p>
                    </div>
                    <div className="flex items-start">
                      <div className={`flex-shrink-0 h-5 w-5 rounded-full ${
                        lessons.length > 0 ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-600'
                      } mr-3 mt-0.5`}></div>
                      <p className="text-sm">Course has at least one lesson</p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <div className="flex justify-end gap-4">
        <Button
          variant="outline"
          onClick={() => navigate(isCreating ? '/courses' : `/courses/${courseId}`)}
        >
          Cancel
        </Button>
        <Button
          onClick={handleSaveCourse}
          disabled={
            !formData.title || 
            !formData.description || 
            formData.hashtags.length === 0 || 
            isSaving
          }
          className="min-w-[140px]"
        >
          {isSaving ? (
            <>
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="mr-2 h-5 w-5" />
              Save Course
            </>
          )}
        </Button>
      </div>
    </div>
  );
};

export default NewThemedCourseEditor;