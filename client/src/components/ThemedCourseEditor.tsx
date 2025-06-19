import React, { useState, useEffect } from 'react';
import { useParams, useLocation } from 'wouter';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Course, Lesson, User, Category, CourseTheme, ThemeSettings, DNAThemeSettings, GalaxyThemeSettings, LanguageThemeSettings, RPGThemeSettings } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { Label } from '@/components/ui/label';
import { 
  Save, 
  Plus, 
  Trash, 
  FileEdit, 
  Book, 
  Settings, 
  Eye,
  Dna,
  Globe,
  Languages,
  Sword,
  BookOpen,
  Lock,
  Unlock,
  AlertTriangle
} from 'lucide-react';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';

// Form data interface
interface CourseFormData {
  title: string;
  description: string;
  categoryId: number;
  price: string;
  estimatedTime: string;
  hashtags: string[];
  published: boolean;
  theme: CourseTheme;
  themeSettings: ThemeSettings;
}

// Theme-specific editor components
const DNAEditor: React.FC<{ course: Course; onUpdate: (updates: Partial<Course>) => void; settings: DNAThemeSettings; onSettingsUpdate: (settings: DNAThemeSettings) => void }> = ({ course, onUpdate, settings, onSettingsUpdate }) => (
  <Card className="border-purple-200 bg-gradient-to-br from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20">
    <CardHeader>
      <div className="flex items-center gap-2">
        <Dna className="h-5 w-5 text-purple-600" />
        <CardTitle className="text-purple-700 dark:text-purple-300">DNA Science Mode</CardTitle>
      </div>
      <CardDescription>Configure scientific learning structure</CardDescription>
    </CardHeader>
    <CardContent className="space-y-4">
      <div className="flex items-center justify-between">
        <Label htmlFor="branching">Enable Lesson Branching</Label>
        <Switch
          id="branching"
          checked={settings.enableBranching}
          onCheckedChange={(checked) => onSettingsUpdate({ ...settings, enableBranching: checked })}
        />
      </div>
      <div className="flex items-center justify-between">
        <Label htmlFor="scientific">Scientific Quiz Mode</Label>
        <Switch
          id="scientific"
          checked={settings.scientificMode}
          onCheckedChange={(checked) => onSettingsUpdate({ ...settings, scientificMode: checked })}
        />
      </div>
      <div className="flex items-center justify-between">
        <Label htmlFor="diagrams">Diagram Support</Label>
        <Switch
          id="diagrams"
          checked={settings.diagramSupport}
          onCheckedChange={(checked) => onSettingsUpdate({ ...settings, diagramSupport: checked })}
        />
      </div>
    </CardContent>
  </Card>
);

const GalaxyEditor: React.FC<{ course: Course; onUpdate: (updates: Partial<Course>) => void; settings: GalaxyThemeSettings; onSettingsUpdate: (settings: GalaxyThemeSettings) => void }> = ({ course, onUpdate, settings, onSettingsUpdate }) => (
  <Card className="border-indigo-200 bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20">
    <CardHeader>
      <div className="flex items-center gap-2">
        <Globe className="h-5 w-5 text-indigo-600" />
        <CardTitle className="text-indigo-700 dark:text-indigo-300">Galaxy Exploration Mode</CardTitle>
      </div>
      <CardDescription>Configure open exploration learning</CardDescription>
    </CardHeader>
    <CardContent className="space-y-4">
      <div className="flex items-center justify-between">
        <Label htmlFor="nonlinear">Non-Linear Navigation</Label>
        <Switch
          id="nonlinear"
          checked={settings.enableNonLinear}
          onCheckedChange={(checked) => onSettingsUpdate({ ...settings, enableNonLinear: checked })}
        />
      </div>
      <div className="flex items-center justify-between">
        <Label htmlFor="hidden">Hidden Planets (Bonus Content)</Label>
        <Switch
          id="hidden"
          checked={settings.hiddenPlanets}
          onCheckedChange={(checked) => onSettingsUpdate({ ...settings, hiddenPlanets: checked })}
        />
      </div>
      <div className="flex items-center justify-between">
        <Label htmlFor="exploration">Exploration Mode</Label>
        <Switch
          id="exploration"
          checked={settings.explorationMode}
          onCheckedChange={(checked) => onSettingsUpdate({ ...settings, explorationMode: checked })}
        />
      </div>
    </CardContent>
  </Card>
);

const LanguageEditor: React.FC<{ course: Course; onUpdate: (updates: Partial<Course>) => void; settings: LanguageThemeSettings; onSettingsUpdate: (settings: LanguageThemeSettings) => void }> = ({ course, onUpdate, settings, onSettingsUpdate }) => (
  <Card className="border-green-200 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20">
    <CardHeader>
      <div className="flex items-center gap-2">
        <Languages className="h-5 w-5 text-green-600" />
        <CardTitle className="text-green-700 dark:text-green-300">Language Learning Mode</CardTitle>
      </div>
      <CardDescription>Configure language acquisition settings</CardDescription>
    </CardHeader>
    <CardContent className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="source">Source Language</Label>
          <Select value={settings.sourceLanguage} onValueChange={(value) => onSettingsUpdate({ ...settings, sourceLanguage: value })}>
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
          <Select value={settings.targetLanguage} onValueChange={(value) => onSettingsUpdate({ ...settings, targetLanguage: value })}>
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
          checked={settings.audioSupport}
          onCheckedChange={(checked) => onSettingsUpdate({ ...settings, audioSupport: checked })}
        />
      </div>
      <div className="flex items-center justify-between">
        <Label htmlFor="streak">Daily Streak Tracking</Label>
        <Switch
          id="streak"
          checked={settings.dailyStreakEnabled}
          onCheckedChange={(checked) => onSettingsUpdate({ ...settings, dailyStreakEnabled: checked })}
        />
      </div>
    </CardContent>
  </Card>
);

const RPGEditor: React.FC<{ course: Course; onUpdate: (updates: Partial<Course>) => void; settings: RPGThemeSettings; onSettingsUpdate: (settings: RPGThemeSettings) => void }> = ({ course, onUpdate, settings, onSettingsUpdate }) => (
  <Card className="border-red-200 bg-gradient-to-br from-red-50 to-orange-50 dark:from-red-900/20 dark:to-orange-900/20">
    <CardHeader>
      <div className="flex items-center gap-2">
        <Sword className="h-5 w-5 text-red-600" />
        <CardTitle className="text-red-700 dark:text-red-300">RPG Adventure Mode</CardTitle>
        <Badge variant="secondary" className="ml-auto">Locked After Creation</Badge>
      </div>
      <CardDescription>Configure gamified learning adventure</CardDescription>
    </CardHeader>
    <CardContent className="space-y-4">
      <div>
        <Label htmlFor="character">Character Name</Label>
        <Input
          id="character"
          value={settings.characterName}
          onChange={(e) => onSettingsUpdate({ ...settings, characterName: e.target.value })}
          placeholder="Hero's name"
        />
      </div>
      <div>
        <Label htmlFor="level">Starting Level</Label>
        <Select value={settings.startingLevel.toString()} onValueChange={(value) => onSettingsUpdate({ ...settings, startingLevel: parseInt(value) })}>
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
        <Select value={settings.difficulty} onValueChange={(value: 'easy' | 'normal' | 'hard') => onSettingsUpdate({ ...settings, difficulty: value })}>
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
          checked={settings.enableCutscenes}
          onCheckedChange={(checked) => onSettingsUpdate({ ...settings, enableCutscenes: checked })}
        />
      </div>
      <div className="flex items-center justify-between">
        <Label htmlFor="story">Story Mode</Label>
        <Switch
          id="story"
          checked={settings.storyMode}
          onCheckedChange={(checked) => onSettingsUpdate({ ...settings, storyMode: checked })}
        />
      </div>
    </CardContent>
  </Card>
);

const ThemeSelector: React.FC<{ selectedTheme: CourseTheme; onThemeChange: (theme: CourseTheme) => void; isRPGLocked: boolean }> = ({ selectedTheme, onThemeChange, isRPGLocked }) => {
  const themeOptions = [
    { value: 'standard', label: 'Standard', icon: BookOpen, description: 'Traditional course structure' },
    { value: 'dna', label: 'DNA Science', icon: Dna, description: 'Scientific learning with branching' },
    { value: 'galaxy', label: 'Galaxy Exploration', icon: Globe, description: 'Open exploration learning' },
    { value: 'language', label: 'Language Learning', icon: Languages, description: 'Structured language acquisition' },
    { value: 'rpg', label: 'RPG Adventure', icon: Sword, description: 'Gamified story-based learning' }
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <h3 className="text-lg font-semibold">Course Theme</h3>
        {isRPGLocked && selectedTheme === 'rpg' && (
          <Badge variant="destructive" className="flex items-center gap-1">
            <Lock className="h-3 w-3" />
            Locked
          </Badge>
        )}
      </div>
      
      {isRPGLocked && selectedTheme === 'rpg' && (
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            This course uses RPG mode. The theme cannot be changed once set.
          </AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {themeOptions.map((theme) => {
          const IconComponent = theme.icon;
          const isSelected = selectedTheme === theme.value;
          const isDisabled = isRPGLocked && selectedTheme === 'rpg' && theme.value !== 'rpg';
          
          return (
            <Card 
              key={theme.value}
              className={`cursor-pointer transition-all duration-200 ${
                isSelected ? 'ring-2 ring-primary border-primary' : 'hover:shadow-md'
              } ${isDisabled ? 'opacity-50 cursor-not-allowed' : ''}`}
              onClick={() => !isDisabled && onThemeChange(theme.value as CourseTheme)}
            >
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <IconComponent className={`h-5 w-5 ${isSelected ? 'text-primary' : 'text-gray-500'}`} />
                  <div className="flex-1">
                    <h4 className="font-medium text-sm">{theme.label}</h4>
                    <p className="text-xs text-gray-600 dark:text-gray-400">{theme.description}</p>
                  </div>
                  {isSelected && <Badge variant="default" className="text-xs">Selected</Badge>}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export const ThemedCourseEditor: React.FC = () => {
  const { courseId } = useParams();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [formData, setFormData] = useState<CourseFormData>({
    title: '',
    description: '',
    categoryId: 1,
    price: '0',
    estimatedTime: '',
    hashtags: [],
    published: false,
    theme: 'standard',
    themeSettings: {} as ThemeSettings
  });

  const isCreating = !courseId || courseId === 'new';
  const isRPGLocked = !isCreating && formData.theme === 'rpg';

  // Initialize default theme settings
  const getDefaultThemeSettings = (theme: CourseTheme): ThemeSettings => {
    switch (theme) {
      case 'dna':
        return { enableBranching: false, scientificMode: true, diagramSupport: true } as DNAThemeSettings;
      case 'galaxy':
        return { enableNonLinear: true, hiddenPlanets: false, explorationMode: true } as GalaxyThemeSettings;
      case 'language':
        return { sourceLanguage: 'en', targetLanguage: 'es', audioSupport: true, dailyStreakEnabled: true } as LanguageThemeSettings;
      case 'rpg':
        return { characterName: 'Hero', startingLevel: 1, enableCutscenes: true, storyMode: true, difficulty: 'normal' } as RPGThemeSettings;
      default:
        return {} as ThemeSettings;
    }
  };

  const handleThemeChange = (newTheme: CourseTheme) => {
    if (isRPGLocked && formData.theme === 'rpg') return;
    
    setFormData(prev => ({
      ...prev,
      theme: newTheme,
      themeSettings: getDefaultThemeSettings(newTheme)
    }));
  };

  const handleThemeSettingsUpdate = (settings: ThemeSettings) => {
    setFormData(prev => ({
      ...prev,
      themeSettings: settings
    }));
  };

  const renderThemeEditor = () => {
    // Create a partial course object for theme editors
    const courseData = {
      id: 0,
      authorId: 0,
      rating: 0,
      enrollmentCount: 0,
      createdAt: '',
      updatedAt: '',
      ...formData,
      price: parseInt(formData.price) || 0
    } as Course;
    
    const handleUpdate = (updates: Partial<Course>) => {
      setFormData(prev => ({
        ...prev,
        title: updates.title || prev.title,
        description: updates.description || prev.description,
        categoryId: updates.categoryId || prev.categoryId,
        price: updates.price ? updates.price.toString() : prev.price,
        estimatedTime: updates.estimatedTime || prev.estimatedTime,
        hashtags: updates.tags || prev.hashtags,
        published: updates.published !== undefined ? updates.published : prev.published,
        theme: updates.theme || prev.theme,
        themeSettings: updates.themeSettings || prev.themeSettings
      }));
    };
    
    switch (formData.theme) {
      case 'dna':
        return (
          <DNAEditor
            course={courseData}
            onUpdate={handleUpdate}
            settings={formData.themeSettings as DNAThemeSettings}
            onSettingsUpdate={handleThemeSettingsUpdate}
          />
        );
      case 'galaxy':
        return (
          <GalaxyEditor
            course={courseData}
            onUpdate={handleUpdate}
            settings={formData.themeSettings as GalaxyThemeSettings}
            onSettingsUpdate={handleThemeSettingsUpdate}
          />
        );
      case 'language':
        return (
          <LanguageEditor
            course={courseData}
            onUpdate={handleUpdate}
            settings={formData.themeSettings as LanguageThemeSettings}
            onSettingsUpdate={handleThemeSettingsUpdate}
          />
        );
      case 'rpg':
        return (
          <RPGEditor
            course={courseData}
            onUpdate={handleUpdate}
            settings={formData.themeSettings as RPGThemeSettings}
            onSettingsUpdate={handleThemeSettingsUpdate}
          />
        );
      default:
        return (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5" />
                Standard Course
              </CardTitle>
              <CardDescription>Traditional course structure with linear progression</CardDescription>
            </CardHeader>
          </Card>
        );
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">
            {isCreating ? 'Create New Course' : 'Edit Course'}
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Design your course with theme-based learning experiences
          </p>
        </div>
      </div>

      <Tabs defaultValue="basic" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="basic">Basic Info</TabsTrigger>
          <TabsTrigger value="theme">Theme & Style</TabsTrigger>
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
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="theme" className="space-y-6">
          <ThemeSelector
            selectedTheme={formData.theme}
            onThemeChange={handleThemeChange}
            isRPGLocked={isRPGLocked}
          />
          {renderThemeEditor()}
        </TabsContent>

        <TabsContent value="lessons" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Course Lessons</CardTitle>
              <CardDescription>Manage your course content</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8 text-gray-500">
                <Book className="h-12 w-12 mx-auto mb-4" />
                <p>Lesson management will be available after saving the course</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Publication Settings</CardTitle>
              <CardDescription>Configure visibility and access</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="published">Publish Course</Label>
                  <p className="text-sm text-gray-500">Make course visible to students</p>
                </div>
                <Switch
                  id="published"
                  checked={formData.published}
                  onCheckedChange={(checked) => setFormData(prev => ({ ...prev, published: checked }))}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <div className="flex justify-end gap-4">
        <Button variant="outline" onClick={() => navigate('/courses')}>
          Cancel
        </Button>
        <Button className="flex items-center gap-2">
          <Save className="h-4 w-4" />
          Save Course
        </Button>
      </div>
    </div>
  );
};

export default ThemedCourseEditor;