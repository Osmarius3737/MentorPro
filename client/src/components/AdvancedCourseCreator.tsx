import React, { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { 
  ArrowLeft, Save, Sparkles, Brain, Book, Globe, Users, 
  Clock, Target, Palette, Tags, Plus, X, Lightbulb,
  Zap, Settings, Eye
} from 'lucide-react';

interface AdvancedCourseCreatorProps {
  onSave: (data: any) => Promise<void>;
  onCancel: () => void;
}

interface CourseData {
  title: string;
  description: string;
  category: string;
  estimatedDuration: string;
  difficulty: string;
  language: string;
  hashtags: string[];
  theme: string;
  isPublic: boolean;
  price: number;
}

const COURSE_THEMES = [
  { id: 'standard', name: 'Standard', icon: '📚', description: 'Clean, professional design' },
  { id: 'galaxy', name: 'Galaxy Explorer', icon: '🌌', description: 'Space-themed learning journey' },
  { id: 'dna', name: 'DNA Lab', icon: '🧬', description: 'Molecular biology experience' },
  { id: 'pixel-rpg', name: 'Pixel RPG', icon: '🎮', description: 'Gamified adventure learning' },
  { id: 'language', name: 'Language Learning', icon: '🗣️', description: 'Interactive language immersion' }
];

const COURSE_CATEGORIES = [
  'Technology', 'Science', 'Business', 'Arts', 'Language Learning',
  'Mathematics', 'Health & Medicine', 'History', 'Personal Development'
];

const DIFFICULTY_LEVELS = [
  { id: 'beginner', name: 'Beginner', description: 'New to the topic' },
  { id: 'intermediate', name: 'Intermediate', description: 'Some experience' },
  { id: 'advanced', name: 'Advanced', description: 'Expert level' },
  { id: 'mixed', name: 'Mixed Levels', description: 'Progressive difficulty' }
];

const LANGUAGES = [
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Spanish' },
  { code: 'fr', name: 'French' },
  { code: 'de', name: 'German' },
  { code: 'it', name: 'Italian' },
  { code: 'pl', name: 'Polish' },
  { code: 'pt', name: 'Portuguese' },
  { code: 'ru', name: 'Russian' },
  { code: 'zh', name: 'Chinese' },
  { code: 'ja', name: 'Japanese' }
];

const TARGET_LANGUAGES = [
  { code: 'en', name: 'English', flag: '🇺🇸' },
  { code: 'es', name: 'Spanish', flag: '🇪🇸' },
  { code: 'fr', name: 'French', flag: '🇫🇷' },
  { code: 'de', name: 'German', flag: '🇩🇪' },
  { code: 'it', name: 'Italian', flag: '🇮🇹' },
  { code: 'pl', name: 'Polish', flag: '🇵🇱' },
  { code: 'pt', name: 'Portuguese', flag: '🇵🇹' },
  { code: 'ru', name: 'Russian', flag: '🇷🇺' },
  { code: 'zh', name: 'Chinese', flag: '🇨🇳' },
  { code: 'ja', name: 'Japanese', flag: '🇯🇵' },
  { code: 'ko', name: 'Korean', flag: '🇰🇷' },
  { code: 'ar', name: 'Arabic', flag: '🇸🇦' },
  { code: 'hi', name: 'Hindi', flag: '🇮🇳' },
  { code: 'fa', name: 'Persian', flag: '🇮🇷' }
];

const LANGUAGE_FOCUS_AREAS = [
  'Vocabulary Building',
  'Grammar Fundamentals',
  'Conversation Practice',
  'Reading Comprehension',
  'Writing Skills',
  'Pronunciation',
  'Business Language',
  'Travel Phrases',
  'Cultural Context'
];

export default function AdvancedCourseCreator({ onSave, onCancel }: AdvancedCourseCreatorProps) {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentHashtag, setCurrentHashtag] = useState('');
  const [showAIAssistant, setShowAIAssistant] = useState(false);

  const [courseData, setCourseData] = useState<CourseData>({
    title: '',
    description: '',
    category: '',
    estimatedDuration: '60',
    difficulty: 'beginner',
    language: 'en',
    hashtags: [],
    theme: 'standard',
    isPublic: true,
    price: 0
  });

  const [languageSettings, setLanguageSettings] = useState({
    targetLanguage: '',
    nativeLanguage: 'en',
    proficiencyLevel: 'beginner',
    focusAreas: [] as string[]
  });

  const handleInputChange = (field: keyof CourseData, value: any) => {
    setCourseData(prev => ({ ...prev, [field]: value }));
  };

  const addHashtag = () => {
    if (currentHashtag.trim() && !courseData.hashtags.includes(currentHashtag.trim())) {
      handleInputChange('hashtags', [...courseData.hashtags, currentHashtag.trim()]);
      setCurrentHashtag('');
    }
  };

  const removeHashtag = (hashtag: string) => {
    handleInputChange('hashtags', courseData.hashtags.filter(h => h !== hashtag));
  };

  const handleSave = async () => {
    if (!courseData.title.trim() || !courseData.description.trim()) {
      toast({
        title: "Error",
        description: "Please fill in title and description",
        variant: "destructive"
      });
      return;
    }

    // Validate language learning specific fields
    if (courseData.theme === 'language') {
      if (!languageSettings.targetLanguage) {
        toast({
          title: "Error",
          description: "Please select a target language for your language course",
          variant: "destructive"
        });
        return;
      }
    }

    setIsSubmitting(true);
    try {
      const courseDataToSave = {
        ...courseData,
        ...(courseData.theme === 'language' && { languageSettings })
      };
      
      await onSave(courseDataToSave);
      toast({
        title: "Success",
        description: "Course created successfully!",
      });
    } catch (error) {
      console.error('Failed to save course:', error);
      toast({
        title: "Error",
        description: "Failed to create course. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const generateAIDescription = async () => {
    if (!courseData.title.trim()) {
      toast({
        title: "Info",
        description: "Please enter a course title first",
        variant: "default"
      });
      return;
    }

    try {
      // This would call the AI service to generate a description
      const aiDescription = `An engaging ${courseData.difficulty} level course about ${courseData.title}. This comprehensive program covers essential concepts and practical applications, designed for learners who want to master the fundamentals and advance their knowledge in this field.`;
      
      handleInputChange('description', aiDescription);
      
      toast({
        title: "AI Generated",
        description: "Course description has been generated!",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate description",
        variant: "destructive"
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button variant="ghost" onClick={onCancel}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Create New Course</h1>
                <p className="text-gray-500">Design an engaging learning experience</p>
              </div>
            </div>
            <div className="flex space-x-2">
              <Button 
                variant={showAIAssistant ? "default" : "outline"}
                onClick={() => setShowAIAssistant(!showAIAssistant)}
              >
                <Brain className="h-4 w-4 mr-2" />
                AI Assistant
              </Button>
              <Button variant="outline">
                <Eye className="h-4 w-4 mr-2" />
                Preview
              </Button>
              <Button onClick={handleSave} disabled={isSubmitting}>
                <Save className="h-4 w-4 mr-2" />
                {isSubmitting ? 'Creating...' : 'Create Course'}
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-12 gap-6">
          {/* Main Content */}
          <div className={`${showAIAssistant ? 'col-span-8' : 'col-span-12'} space-y-6`}>
            {/* Basic Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Book className="h-5 w-5" />
                  Course Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="md:col-span-2">
                    <Label htmlFor="title">Course Title *</Label>
                    <Input
                      id="title"
                      value={courseData.title}
                      onChange={(e) => handleInputChange('title', e.target.value)}
                      placeholder="Enter an engaging course title..."
                      className="mt-1"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <div className="flex items-center justify-between mb-2">
                      <Label htmlFor="description">Course Description *</Label>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={generateAIDescription}
                        disabled={!courseData.title.trim()}
                      >
                        <Sparkles className="h-4 w-4 mr-1" />
                        AI Generate
                      </Button>
                    </div>
                    <Textarea
                      id="description"
                      value={courseData.description}
                      onChange={(e) => handleInputChange('description', e.target.value)}
                      placeholder="Describe what students will learn and achieve..."
                      rows={4}
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <Label>Category</Label>
                    <Select value={courseData.category} onValueChange={(value) => handleInputChange('category', value)}>
                      <SelectTrigger className="mt-1">
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {COURSE_CATEGORIES.map(category => (
                          <SelectItem key={category} value={category.toLowerCase()}>
                            {category}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>Language</Label>
                    <Select value={courseData.language} onValueChange={(value) => handleInputChange('language', value)}>
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {LANGUAGES.map(language => (
                          <SelectItem key={language.code} value={language.code}>
                            {language.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>Difficulty Level</Label>
                    <Select value={courseData.difficulty} onValueChange={(value) => handleInputChange('difficulty', value)}>
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {DIFFICULTY_LEVELS.map(level => (
                          <SelectItem key={level.id} value={level.id}>
                            <div>
                              <div className="font-medium">{level.name}</div>
                              <div className="text-xs text-gray-500">{level.description}</div>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>Estimated Duration</Label>
                    <Select value={courseData.estimatedDuration} onValueChange={(value) => handleInputChange('estimatedDuration', value)}>
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="30">30 minutes</SelectItem>
                        <SelectItem value="60">1 hour</SelectItem>
                        <SelectItem value="120">2 hours</SelectItem>
                        <SelectItem value="180">3 hours</SelectItem>
                        <SelectItem value="300">5 hours</SelectItem>
                        <SelectItem value="600">10+ hours</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Theme Selection */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Palette className="h-5 w-5" />
                  Choose Theme
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
                  {COURSE_THEMES.map(theme => (
                    <button
                      key={theme.id}
                      onClick={() => handleInputChange('theme', theme.id)}
                      className={`p-6 rounded-xl border-2 text-center transition-all hover:shadow-lg ${
                        courseData.theme === theme.id
                          ? 'border-blue-500 bg-blue-50 text-blue-900 shadow-lg ring-2 ring-blue-200'
                          : 'border-gray-200 hover:border-gray-300 text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      <div className="text-3xl mb-3">{theme.icon}</div>
                      <div className="font-semibold text-sm mb-2">{theme.name}</div>
                      <div className="text-xs text-gray-600 leading-relaxed">{theme.description}</div>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Language Learning Specific Options */}
            {courseData.theme === 'language' && (
              <Card className="border-2 border-green-200 bg-green-50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-green-800">
                    <Globe className="h-5 w-5" />
                    Language Learning Settings
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <Label>Target Language (What students will learn)</Label>
                      <Select 
                        value={languageSettings.targetLanguage} 
                        onValueChange={(value) => setLanguageSettings(prev => ({ ...prev, targetLanguage: value }))}
                      >
                        <SelectTrigger className="mt-1">
                          <SelectValue placeholder="Select target language" />
                        </SelectTrigger>
                        <SelectContent>
                          {TARGET_LANGUAGES.map(lang => (
                            <SelectItem key={lang.code} value={lang.code}>
                              <div className="flex items-center gap-2">
                                <span>{lang.flag}</span>
                                <span>{lang.name}</span>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label>Student's Native Language</Label>
                      <Select 
                        value={languageSettings.nativeLanguage} 
                        onValueChange={(value) => setLanguageSettings(prev => ({ ...prev, nativeLanguage: value }))}
                      >
                        <SelectTrigger className="mt-1">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {TARGET_LANGUAGES.map(lang => (
                            <SelectItem key={lang.code} value={lang.code}>
                              <div className="flex items-center gap-2">
                                <span>{lang.flag}</span>
                                <span>{lang.name}</span>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label>Proficiency Level</Label>
                      <Select 
                        value={languageSettings.proficiencyLevel} 
                        onValueChange={(value) => setLanguageSettings(prev => ({ ...prev, proficiencyLevel: value }))}
                      >
                        <SelectTrigger className="mt-1">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="absolute-beginner">Absolute Beginner</SelectItem>
                          <SelectItem value="beginner">Beginner (A1)</SelectItem>
                          <SelectItem value="elementary">Elementary (A2)</SelectItem>
                          <SelectItem value="intermediate">Intermediate (B1)</SelectItem>
                          <SelectItem value="upper-intermediate">Upper Intermediate (B2)</SelectItem>
                          <SelectItem value="advanced">Advanced (C1)</SelectItem>
                          <SelectItem value="proficient">Proficient (C2)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label>Course Duration</Label>
                      <Select value={courseData.estimatedDuration} onValueChange={(value) => handleInputChange('estimatedDuration', value)}>
                        <SelectTrigger className="mt-1">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="15">15 minutes (Quick lesson)</SelectItem>
                          <SelectItem value="30">30 minutes (Short course)</SelectItem>
                          <SelectItem value="60">1 hour (Standard course)</SelectItem>
                          <SelectItem value="120">2 hours (Intensive)</SelectItem>
                          <SelectItem value="300">5 hours (Comprehensive)</SelectItem>
                          <SelectItem value="600">10+ hours (Complete program)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div>
                    <Label>Focus Areas (Select multiple)</Label>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-3">
                      {LANGUAGE_FOCUS_AREAS.map(area => (
                        <label key={area} className="flex items-center space-x-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={languageSettings.focusAreas.includes(area)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setLanguageSettings(prev => ({ 
                                  ...prev, 
                                  focusAreas: [...prev.focusAreas, area] 
                                }));
                              } else {
                                setLanguageSettings(prev => ({ 
                                  ...prev, 
                                  focusAreas: prev.focusAreas.filter(f => f !== area) 
                                }));
                              }
                            }}
                            className="rounded border-gray-300"
                          />
                          <span className="text-sm">{area}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Hashtags */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Tags className="h-5 w-5" />
                  Hashtags
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex gap-2 mb-4">
                  <Input
                    value={currentHashtag}
                    onChange={(e) => setCurrentHashtag(e.target.value)}
                    placeholder="Add hashtag..."
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addHashtag())}
                  />
                  <Button onClick={addHashtag} disabled={!currentHashtag.trim()}>
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {courseData.hashtags.map(hashtag => (
                    <Badge key={hashtag} variant="secondary" className="flex items-center gap-1">
                      #{hashtag}
                      <button onClick={() => removeHashtag(hashtag)}>
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* AI Assistant Sidebar */}
          {showAIAssistant && (
            <div className="col-span-4">
              <Card className="border border-purple-200 bg-gradient-to-br from-purple-50 to-indigo-50">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Brain className="h-5 w-5 text-purple-600" />
                      Course AI Assistant
                    </CardTitle>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowAIAssistant(false)}
                      className="h-8 w-8 p-0"
                    >
                      ×
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* AI Suggestions */}
                  <div className="space-y-2">
                    <h4 className="font-medium text-sm text-gray-700">Smart Suggestions</h4>
                    <div className="space-y-2">
                      {courseData.theme === 'language' ? (
                        <>
                          <div className="p-3 bg-white rounded-lg border text-sm">
                            <Globe className="h-4 w-4 text-green-500 inline mr-2" />
                            Include cultural context for authentic learning
                          </div>
                          <div className="p-3 bg-white rounded-lg border text-sm">
                            <Users className="h-4 w-4 text-blue-500 inline mr-2" />
                            Add conversation practice scenarios
                          </div>
                          <div className="p-3 bg-white rounded-lg border text-sm">
                            <Target className="h-4 w-4 text-purple-500 inline mr-2" />
                            Set clear proficiency goals (A1, A2, B1, etc.)
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="p-3 bg-white rounded-lg border text-sm">
                            <Lightbulb className="h-4 w-4 text-yellow-500 inline mr-2" />
                            Add specific learning outcomes to your description
                          </div>
                          <div className="p-3 bg-white rounded-lg border text-sm">
                            <Target className="h-4 w-4 text-blue-500 inline mr-2" />
                            Consider adding prerequisites for better targeting
                          </div>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Quick Actions */}
                  <div className="space-y-2">
                    <h4 className="font-medium text-sm text-gray-700">Quick Actions</h4>
                    <div className="grid grid-cols-1 gap-2">
                      <Button variant="outline" size="sm" className="justify-start" onClick={generateAIDescription}>
                        <Zap className="h-4 w-4 mr-2" />
                        Generate Description
                      </Button>
                      <Button variant="outline" size="sm" className="justify-start">
                        <Tags className="h-4 w-4 mr-2" />
                        Suggest Hashtags
                      </Button>
                      <Button variant="outline" size="sm" className="justify-start">
                        <Globe className="h-4 w-4 mr-2" />
                        Check Market Demand
                      </Button>
                    </div>
                  </div>

                  {/* Course Stats Preview */}
                  <div className="space-y-2">
                    <h4 className="font-medium text-sm text-gray-700">Course Preview</h4>
                    <div className="p-3 bg-white rounded-lg border text-sm space-y-2">
                      <div className="flex justify-between">
                        <span>Theme:</span>
                        <span className="font-medium capitalize">{courseData.theme}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Difficulty:</span>
                        <span className="font-medium capitalize">{courseData.difficulty}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Duration:</span>
                        <span className="font-medium">{courseData.estimatedDuration} min</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Hashtags:</span>
                        <span className="font-medium">{courseData.hashtags.length}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}