import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { 
  Languages, 
  BookOpen, 
  Volume2, 
  Target, 
  Star,
  Plus,
  X,
  Globe,
  Users,
  Clock,
  Award,
  MessageCircle,
  Headphones,
  PenTool,
  Eye,
  Mic,
  Book,
  Coffee,
  Heart,
  Sparkles,
  Zap,
  Brain,
  Map,
  Compass
} from 'lucide-react';

interface LanguageThemeLessonEditorProps {
  lessonId?: number;
  courseId: number;
  onSave?: (lesson: any) => void;
  onCancel?: () => void;
  initialData?: any;
}

interface LanguageConfig {
  code: string;
  name: string;
  flag: string;
  rtl?: boolean;
}

const supportedLanguages: LanguageConfig[] = [
  { code: 'en', name: 'English', flag: '🇺🇸' },
  { code: 'es', name: 'Spanish', flag: '🇪🇸' },
  { code: 'fr', name: 'French', flag: '🇫🇷' },
  { code: 'de', name: 'German', flag: '🇩🇪' },
  { code: 'it', name: 'Italian', flag: '🇮🇹' },
  { code: 'pt', name: 'Portuguese', flag: '🇵🇹' },
  { code: 'ja', name: 'Japanese', flag: '🇯🇵' },
  { code: 'ko', name: 'Korean', flag: '🇰🇷' },
  { code: 'zh', name: 'Chinese', flag: '🇨🇳' },
  { code: 'ar', name: 'Arabic', flag: '🇸🇦', rtl: true },
  { code: 'ru', name: 'Russian', flag: '🇷🇺' },
  { code: 'hi', name: 'Hindi', flag: '🇮🇳' },
  { code: 'fa', name: 'Persian', flag: '🇮🇷', rtl: true },
];

const languageLearningActivities = [
  {
    id: 'comprehensible-input',
    title: 'Comprehensible Input Text',
    description: 'Rich text with vocabulary highlighting and context clues',
    icon: BookOpen,
    color: 'bg-emerald-50 border-emerald-200 text-emerald-800',
    difficulty: 'beginner'
  },
  {
    id: 'vocabulary-spotlight',
    title: 'Vocabulary Spotlight',
    description: 'Interactive vocabulary cards with pronunciation and usage',
    icon: Star,
    color: 'bg-amber-50 border-amber-200 text-amber-800',
    difficulty: 'beginner'
  },
  {
    id: 'listening-comprehension',
    title: 'Listening Garden',
    description: 'Audio-based activities with native speaker recordings',
    icon: Headphones,
    color: 'bg-purple-50 border-purple-200 text-purple-800',
    difficulty: 'intermediate'
  },
  {
    id: 'conversation-practice',
    title: 'Conversation Bridge',
    description: 'Guided dialogue practice with cultural context',
    icon: MessageCircle,
    color: 'bg-blue-50 border-blue-200 text-blue-800',
    difficulty: 'intermediate'
  },
  {
    id: 'cultural-insight',
    title: 'Cultural Window',
    description: 'Cultural context and insights related to the language',
    icon: Globe,
    color: 'bg-rose-50 border-rose-200 text-rose-800',
    difficulty: 'all-levels'
  },
  {
    id: 'grammar-discovery',
    title: 'Grammar Garden',
    description: 'Inductive grammar learning through patterns',
    icon: Brain,
    color: 'bg-cyan-50 border-cyan-200 text-cyan-800',
    difficulty: 'intermediate'
  },
  {
    id: 'pronunciation-practice',
    title: 'Pronunciation Path',
    description: 'Sound patterns and pronunciation exercises',
    icon: Volume2,
    color: 'bg-orange-50 border-orange-200 text-orange-800',
    difficulty: 'beginner'
  },
  {
    id: 'story-building',
    title: 'Story Weaver',
    description: 'Collaborative storytelling in the target language',
    icon: Book,
    color: 'bg-indigo-50 border-indigo-200 text-indigo-800',
    difficulty: 'advanced'
  },
  
  // Analogical Learning Structures
  {
    id: 'bridge-metaphor',
    title: 'Language Bridge',
    description: 'Connect native and target language through metaphorical bridges',
    icon: Compass,
    color: 'bg-violet-50 border-violet-200 text-violet-800',
    difficulty: 'intermediate'
  },
  {
    id: 'family-tree',
    title: 'Language Family Tree',
    description: 'Explore word relationships through family metaphors',
    icon: Heart,
    color: 'bg-pink-50 border-pink-200 text-pink-800',
    difficulty: 'beginner'
  },
  {
    id: 'journey-map',
    title: 'Learning Journey Map',
    description: 'Navigate language concepts as geographical exploration',
    icon: Map,
    color: 'bg-orange-50 border-orange-200 text-orange-800',
    difficulty: 'all-levels'
  },
  {
    id: 'ecosystem-web',
    title: 'Language Ecosystem',
    description: 'Understand language as interconnected living systems',
    icon: Coffee,
    color: 'bg-teal-50 border-teal-200 text-teal-800',
    difficulty: 'advanced'
  }
];

export default function LanguageThemeLessonEditor({ 
  lessonId, 
  courseId, 
  onSave, 
  onCancel, 
  initialData 
}: LanguageThemeLessonEditorProps) {
  const { toast } = useToast();
  const [lessonData, setLessonData] = useState({
    title: initialData?.title || '',
    description: initialData?.description || '',
    targetLanguage: initialData?.targetLanguage || 'spanish',
    nativeLanguage: initialData?.nativeLanguage || 'english',
    proficiencyLevel: initialData?.proficiencyLevel || 'beginner',
    focusSkills: initialData?.focusSkills || [],
    culturalContext: initialData?.culturalContext || '',
    content: initialData?.content || { blocks: [] }
  });

  const [selectedActivity, setSelectedActivity] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeTab, setActiveTab] = useState('content');

  const focusSkillsOptions = [
    { id: 'listening', label: 'Listening', icon: Headphones },
    { id: 'speaking', label: 'Speaking', icon: Mic },
    { id: 'reading', label: 'Reading', icon: Eye },
    { id: 'writing', label: 'Writing', icon: PenTool },
    { id: 'vocabulary', label: 'Vocabulary', icon: Star },
    { id: 'grammar', label: 'Grammar', icon: Brain },
    { id: 'culture', label: 'Culture', icon: Globe },
    { id: 'pronunciation', label: 'Pronunciation', icon: Volume2 }
  ];

  const handleSave = async () => {
    if (!lessonData.title.trim()) {
      toast({
        title: "Missing Information",
        description: "Please add a lesson title",
        variant: "destructive"
      });
      return;
    }

    try {
      const lessonToSave = {
        ...lessonData,
        courseId,
        id: lessonId
      };

      if (onSave) {
        onSave(lessonToSave);
      }

      toast({
        title: "Success!",
        description: "Your language lesson has been saved",
        className: "bg-emerald-50 border-emerald-200"
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save lesson. Please try again.",
        variant: "destructive"
      });
    }
  };

  const addContentBlock = (activityType: string) => {
    const newBlock = {
      id: Date.now(),
      type: activityType,
      content: '',
      settings: {}
    };

    setLessonData(prev => ({
      ...prev,
      content: {
        ...prev.content,
        blocks: [...prev.content.blocks, newBlock]
      }
    }));

    setSelectedActivity(null);
  };

  const toggleFocusSkill = (skillId: string) => {
    setLessonData(prev => ({
      ...prev,
      focusSkills: prev.focusSkills.includes(skillId)
        ? prev.focusSkills.filter(s => s !== skillId)
        : [...prev.focusSkills, skillId]
    }));
  };

  const filteredActivities = selectedActivity 
    ? languageLearningActivities.filter(a => a.id === selectedActivity)
    : languageLearningActivities;

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
      {/* Language Learning Header */}
      <div className="bg-white border-b border-emerald-200 shadow-sm">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-full flex items-center justify-center">
                  <Languages className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-semibold text-gray-900">Language Lesson Studio</h1>
                  <p className="text-sm text-emerald-600">Create immersive language learning experiences</p>
                </div>
              </div>
              
              {/* Language Flags */}
              <div className="flex items-center gap-2 px-3 py-1 bg-emerald-50 rounded-full border border-emerald-200">
                <span className="text-lg">
                  {supportedLanguages.find(l => l.code === lessonData.nativeLanguage)?.flag}
                </span>
                <span className="text-emerald-600">→</span>
                <span className="text-lg">
                  {supportedLanguages.find(l => l.code === lessonData.targetLanguage)?.flag}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Button variant="outline" onClick={onCancel} className="border-emerald-200 text-emerald-700 hover:bg-emerald-50">
                Cancel
              </Button>
              <Button onClick={handleSave} className="bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700">
                Save Lesson
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 bg-white border border-emerald-200 rounded-lg p-1">
            <TabsTrigger value="setup" className="flex items-center gap-2 data-[state=active]:bg-emerald-50 data-[state=active]:text-emerald-700">
              <Compass className="h-4 w-4" />
              Lesson Setup
            </TabsTrigger>
            <TabsTrigger value="content" className="flex items-center gap-2 data-[state=active]:bg-emerald-50 data-[state=active]:text-emerald-700">
              <Map className="h-4 w-4" />
              Content Builder
            </TabsTrigger>
            <TabsTrigger value="preview" className="flex items-center gap-2 data-[state=active]:bg-emerald-50 data-[state=active]:text-emerald-700">
              <Eye className="h-4 w-4" />
              Preview
            </TabsTrigger>
          </TabsList>

          {/* Lesson Setup Tab */}
          <TabsContent value="setup" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Basic Information */}
              <Card className="border-emerald-200 shadow-sm">
                <CardHeader className="bg-gradient-to-r from-emerald-50 to-teal-50 border-b border-emerald-100">
                  <CardTitle className="flex items-center gap-2 text-emerald-800">
                    <BookOpen className="h-5 w-5" />
                    Lesson Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6 space-y-4">
                  <div>
                    <Label className="text-emerald-700 font-medium">Lesson Title</Label>
                    <Input
                      value={lessonData.title}
                      onChange={(e) => setLessonData(prev => ({ ...prev, title: e.target.value }))}
                      placeholder="e.g., 'At the Market: Shopping Conversations'"
                      className="mt-1 border-emerald-200 focus:border-emerald-400"
                    />
                  </div>
                  
                  <div>
                    <Label className="text-emerald-700 font-medium">Description</Label>
                    <Textarea
                      value={lessonData.description}
                      onChange={(e) => setLessonData(prev => ({ ...prev, description: e.target.value }))}
                      placeholder="Brief description of what students will learn..."
                      className="mt-1 border-emerald-200 focus:border-emerald-400"
                      rows={3}
                    />
                  </div>

                  <div>
                    <Label className="text-emerald-700 font-medium">Cultural Context</Label>
                    <Textarea
                      value={lessonData.culturalContext}
                      onChange={(e) => setLessonData(prev => ({ ...prev, culturalContext: e.target.value }))}
                      placeholder="Cultural background and context for this lesson..."
                      className="mt-1 border-emerald-200 focus:border-emerald-400"
                      rows={2}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Language Settings */}
              <Card className="border-emerald-200 shadow-sm">
                <CardHeader className="bg-gradient-to-r from-emerald-50 to-teal-50 border-b border-emerald-100">
                  <CardTitle className="flex items-center gap-2 text-emerald-800">
                    <Globe className="h-5 w-5" />
                    Language Settings
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6 space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label className="text-emerald-700 font-medium">Target Language</Label>
                      <Select value={lessonData.targetLanguage} onValueChange={(value) => setLessonData(prev => ({ ...prev, targetLanguage: value }))}>
                        <SelectTrigger className="mt-1 border-emerald-200">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {supportedLanguages.map(lang => (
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
                      <Label className="text-emerald-700 font-medium">Native Language</Label>
                      <Select value={lessonData.nativeLanguage} onValueChange={(value) => setLessonData(prev => ({ ...prev, nativeLanguage: value }))}>
                        <SelectTrigger className="mt-1 border-emerald-200">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {supportedLanguages.map(lang => (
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
                  </div>

                  <div>
                    <Label className="text-emerald-700 font-medium">Proficiency Level</Label>
                    <Select value={lessonData.proficiencyLevel} onValueChange={(value) => setLessonData(prev => ({ ...prev, proficiencyLevel: value }))}>
                      <SelectTrigger className="mt-1 border-emerald-200">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="beginner">Beginner (A1)</SelectItem>
                        <SelectItem value="elementary">Elementary (A2)</SelectItem>
                        <SelectItem value="intermediate">Intermediate (B1)</SelectItem>
                        <SelectItem value="upper-intermediate">Upper Intermediate (B2)</SelectItem>
                        <SelectItem value="advanced">Advanced (C1)</SelectItem>
                        <SelectItem value="proficient">Proficient (C2)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Focus Skills */}
            <Card className="border-emerald-200 shadow-sm">
              <CardHeader className="bg-gradient-to-r from-emerald-50 to-teal-50 border-b border-emerald-100">
                <CardTitle className="flex items-center gap-2 text-emerald-800">
                  <Target className="h-5 w-5" />
                  Skills Focus
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {focusSkillsOptions.map(skill => {
                    const Icon = skill.icon;
                    const isSelected = lessonData.focusSkills.includes(skill.id);
                    
                    return (
                      <button
                        key={skill.id}
                        onClick={() => toggleFocusSkill(skill.id)}
                        className={`p-3 rounded-lg border-2 transition-all flex flex-col items-center gap-2 ${
                          isSelected 
                            ? 'border-emerald-400 bg-emerald-50 text-emerald-700' 
                            : 'border-gray-200 hover:border-emerald-200 text-gray-600'
                        }`}
                      >
                        <Icon className="h-5 w-5" />
                        <span className="text-sm font-medium">{skill.label}</span>
                      </button>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Content Builder Tab */}
          <TabsContent value="content" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Activity Library */}
              <div className="lg:col-span-1">
                <Card className="border-emerald-200 shadow-sm sticky top-4">
                  <CardHeader className="bg-gradient-to-r from-emerald-50 to-teal-50 border-b border-emerald-100">
                    <CardTitle className="flex items-center gap-2 text-emerald-800">
                      <Sparkles className="h-5 w-5" />
                      Language Activities
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-4">
                    <div className="space-y-4">
                      {/* Traditional Language Activities */}
                      <div>
                        <h5 className="text-sm font-semibold text-emerald-700 mb-2">Reading & Input</h5>
                        <div className="space-y-2">
                          {languageLearningActivities.filter(a => ['comprehensible-input', 'vocabulary-spotlight'].includes(a.id)).map(activity => {
                            const Icon = activity.icon;
                            return (
                              <button
                                key={activity.id}
                                onClick={() => addContentBlock(activity.id)}
                                className={`w-full p-3 rounded-lg border text-left transition-all hover:shadow-md ${activity.color}`}
                              >
                                <div className="flex items-start gap-3">
                                  <Icon className="h-5 w-5 mt-0.5" />
                                  <div>
                                    <h4 className="font-medium text-sm">{activity.title}</h4>
                                    <p className="text-xs opacity-80 mt-1">{activity.description}</p>
                                  </div>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <Separator />
                      
                      {/* Audio & Speaking */}
                      <div>
                        <h5 className="text-sm font-semibold text-purple-700 mb-2">Audio & Speaking</h5>
                        <div className="space-y-2">
                          {languageLearningActivities.filter(a => ['listening-comprehension', 'conversation-practice', 'pronunciation-practice'].includes(a.id)).map(activity => {
                            const Icon = activity.icon;
                            return (
                              <button
                                key={activity.id}
                                onClick={() => addContentBlock(activity.id)}
                                className={`w-full p-3 rounded-lg border text-left transition-all hover:shadow-md ${activity.color}`}
                              >
                                <div className="flex items-start gap-3">
                                  <Icon className="h-5 w-5 mt-0.5" />
                                  <div>
                                    <h4 className="font-medium text-sm">{activity.title}</h4>
                                    <p className="text-xs opacity-80 mt-1">{activity.description}</p>
                                  </div>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <Separator />
                      
                      {/* Analogical Learning */}
                      <div>
                        <h5 className="text-sm font-semibold text-violet-700 mb-2">🔗 Analogical Learning</h5>
                        <div className="space-y-2">
                          {languageLearningActivities.filter(a => ['bridge-metaphor', 'family-tree', 'journey-map', 'ecosystem-web'].includes(a.id)).map(activity => {
                            const Icon = activity.icon;
                            return (
                              <button
                                key={activity.id}
                                onClick={() => addContentBlock(activity.id)}
                                className={`w-full p-3 rounded-lg border text-left transition-all hover:shadow-md ${activity.color}`}
                              >
                                <div className="flex items-start gap-3">
                                  <Icon className="h-5 w-5 mt-0.5" />
                                  <div>
                                    <h4 className="font-medium text-sm">{activity.title}</h4>
                                    <p className="text-xs opacity-80 mt-1">{activity.description}</p>
                                  </div>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <Separator />
                      
                      {/* Advanced Activities */}
                      <div>
                        <h5 className="text-sm font-semibold text-indigo-700 mb-2">Advanced</h5>
                        <div className="space-y-2">
                          {languageLearningActivities.filter(a => ['grammar-discovery', 'story-building', 'cultural-insight'].includes(a.id)).map(activity => {
                            const Icon = activity.icon;
                            return (
                              <button
                                key={activity.id}
                                onClick={() => addContentBlock(activity.id)}
                                className={`w-full p-3 rounded-lg border text-left transition-all hover:shadow-md ${activity.color}`}
                              >
                                <div className="flex items-start gap-3">
                                  <Icon className="h-5 w-5 mt-0.5" />
                                  <div>
                                    <h4 className="font-medium text-sm">{activity.title}</h4>
                                    <p className="text-xs opacity-80 mt-1">{activity.description}</p>
                                  </div>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Content Area */}
              <div className="lg:col-span-2">
                <Card className="border-emerald-200 shadow-sm">
                  <CardHeader className="bg-gradient-to-r from-emerald-50 to-teal-50 border-b border-emerald-100">
                    <CardTitle className="flex items-center gap-2 text-emerald-800">
                      <Map className="h-5 w-5" />
                      Lesson Content
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-6">
                    {lessonData.content.blocks.length === 0 ? (
                      <div className="text-center py-12">
                        <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                          <Plus className="h-8 w-8 text-emerald-600" />
                        </div>
                        <h3 className="text-lg font-medium text-gray-900 mb-2">Start Building Your Lesson</h3>
                        <p className="text-gray-600 mb-4">Choose activities from the library to create an engaging language learning experience</p>
                        <div className="flex flex-wrap gap-2 justify-center">
                          {languageLearningActivities.slice(0, 3).map(activity => (
                            <Button
                              key={activity.id}
                              variant="outline"
                              size="sm"
                              onClick={() => addContentBlock(activity.id)}
                              className="border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                            >
                              <activity.icon className="h-4 w-4 mr-1" />
                              {activity.title}
                            </Button>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {lessonData.content.blocks.map((block, index) => {
                          const activity = languageLearningActivities.find(a => a.id === block.type);
                          if (!activity) return null;
                          
                          const Icon = activity.icon;
                          
                          return (
                            <Card key={block.id} className={`border-2 ${activity.color.replace('bg-', 'border-').replace('-50 border-', '-200 bg-').replace(' text-', ' border-')}`}>
                              <CardHeader className="pb-3">
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center gap-2">
                                    <Icon className="h-5 w-5" />
                                    <h4 className="font-medium">{activity.title}</h4>
                                  </div>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => {
                                      setLessonData(prev => ({
                                        ...prev,
                                        content: {
                                          ...prev.content,
                                          blocks: prev.content.blocks.filter(b => b.id !== block.id)
                                        }
                                      }));
                                    }}
                                  >
                                    <X className="h-4 w-4" />
                                  </Button>
                                </div>
                              </CardHeader>
                              <CardContent>
                                <Textarea
                                  placeholder={`Add ${activity.title.toLowerCase()} content here...`}
                                  value={block.content}
                                  onChange={(e) => {
                                    setLessonData(prev => ({
                                      ...prev,
                                      content: {
                                        ...prev.content,
                                        blocks: prev.content.blocks.map(b => 
                                          b.id === block.id ? { ...b, content: e.target.value } : b
                                        )
                                      }
                                    }));
                                  }}
                                  className="border-current/20 focus:border-current/40"
                                  rows={4}
                                />
                              </CardContent>
                            </Card>
                          );
                        })}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* Preview Tab */}
          <TabsContent value="preview" className="space-y-6">
            <Card className="border-emerald-200 shadow-sm">
              <CardHeader className="bg-gradient-to-r from-emerald-50 to-teal-50 border-b border-emerald-100">
                <CardTitle className="flex items-center gap-2 text-emerald-800">
                  <Eye className="h-5 w-5" />
                  Lesson Preview
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="bg-white rounded-lg border border-emerald-200 p-6">
                  <div className="mb-6">
                    <div className="flex items-center gap-3 mb-3">
                      <h2 className="text-2xl font-bold text-gray-900">{lessonData.title || 'Untitled Lesson'}</h2>
                      <div className="flex items-center gap-2">
                        <span className="text-lg">
                          {supportedLanguages.find(l => l.code === lessonData.nativeLanguage)?.flag}
                        </span>
                        <span className="text-emerald-600">→</span>
                        <span className="text-lg">
                          {supportedLanguages.find(l => l.code === lessonData.targetLanguage)?.flag}
                        </span>
                      </div>
                    </div>
                    
                    {lessonData.description && (
                      <p className="text-gray-600 mb-4">{lessonData.description}</p>
                    )}
                    
                    <div className="flex flex-wrap gap-2 mb-4">
                      <Badge variant="secondary">
                        {lessonData.proficiencyLevel}
                      </Badge>
                      {lessonData.focusSkills.map(skill => (
                        <Badge key={skill} variant="outline" className="border-emerald-200 text-emerald-700">
                          {focusSkillsOptions.find(s => s.id === skill)?.label}
                        </Badge>
                      ))}
                    </div>
                    
                    {lessonData.culturalContext && (
                      <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 mb-6">
                        <h4 className="font-medium text-emerald-800 mb-2 flex items-center gap-2">
                          <Globe className="h-4 w-4" />
                          Cultural Context
                        </h4>
                        <p className="text-emerald-700 text-sm">{lessonData.culturalContext}</p>
                      </div>
                    )}
                  </div>

                  <div className="space-y-6">
                    {lessonData.content.blocks.map((block, index) => {
                      const activity = languageLearningActivities.find(a => a.id === block.type);
                      if (!activity) return null;
                      
                      const Icon = activity.icon;
                      
                      return (
                        <div key={block.id} className={`rounded-lg border-2 p-6 ${activity.color}`}>
                          <div className="flex items-center gap-2 mb-4">
                            <Icon className="h-5 w-5" />
                            <h3 className="font-semibold">{activity.title}</h3>
                          </div>
                          <div className="prose prose-sm max-w-none">
                            {block.content || <em className="text-gray-500">Content will appear here...</em>}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}