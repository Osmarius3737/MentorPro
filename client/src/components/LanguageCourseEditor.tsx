import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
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
  Award
} from 'lucide-react';

interface LanguageCourseEditorProps {
  formData: any;
  setFormData: (data: any) => void;
  onSave: () => void;
  isLoading: boolean;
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

const proficiencyLevels = [
  { value: 'beginner', label: 'Beginner (A1)', description: 'Complete beginner' },
  { value: 'elementary', label: 'Elementary (A2)', description: 'Basic understanding' },
  { value: 'intermediate', label: 'Intermediate (B1)', description: 'Conversational level' },
  { value: 'upper-intermediate', label: 'Upper Intermediate (B2)', description: 'Advanced conversations' },
  { value: 'advanced', label: 'Advanced (C1)', description: 'Near-native fluency' },
  { value: 'proficient', label: 'Proficient (C2)', description: 'Native-like mastery' },
];

const learningMethods = [
  { id: 'comprehensible-input', name: 'Comprehensible Input', description: 'Focus on understanding meaningful content' },
  { id: 'grammar-translation', name: 'Grammar Translation', description: 'Traditional grammar-focused approach' },
  { id: 'communicative', name: 'Communicative', description: 'Emphasis on real-world communication' },
  { id: 'immersion', name: 'Immersion', description: 'Full target language environment' },
  { id: 'tpr', name: 'Total Physical Response', description: 'Learning through physical movement' },
  { id: 'audio-lingual', name: 'Audio-Lingual', description: 'Pattern practice and repetition' },
];

const LanguageCourseEditor = ({ formData, setFormData, onSave, isLoading }: LanguageCourseEditorProps) => {
  const [targetLanguage, setTargetLanguage] = useState(formData.targetLanguage || '');
  const [nativeLanguage, setNativeLanguage] = useState(formData.nativeLanguage || 'en');
  const [proficiencyLevel, setProficiencyLevel] = useState(formData.proficiencyLevel || 'beginner');
  const [learningMethod, setLearningMethod] = useState(formData.learningMethod || 'comprehensible-input');
  const [focusAreas, setFocusAreas] = useState<string[]>(formData.focusAreas || []);
  const [culturalContext, setCulturalContext] = useState(formData.culturalContext || false);
  const [audioSupport, setAudioSupport] = useState(formData.audioSupport || true);
  const [vocabularyThemes, setVocabularyThemes] = useState<string[]>(formData.vocabularyThemes || []);

  const availableFocusAreas = [
    'Speaking', 'Listening', 'Reading', 'Writing', 'Grammar', 'Vocabulary', 
    'Pronunciation', 'Culture', 'Business', 'Travel', 'Academic', 'Conversation'
  ];

  const commonVocabularyThemes = [
    'Daily Life', 'Food & Dining', 'Travel & Transportation', 'Work & Career',
    'Family & Relationships', 'Health & Body', 'Shopping', 'Weather & Seasons',
    'Hobbies & Entertainment', 'Education', 'Technology', 'Nature & Environment'
  ];

  useEffect(() => {
    setFormData({
      ...formData,
      targetLanguage,
      nativeLanguage,
      proficiencyLevel,
      learningMethod,
      focusAreas,
      culturalContext,
      audioSupport,
      vocabularyThemes,
      // Ensure lessonTheme is set to language
      lessonTheme: 'language'
    });
  }, [targetLanguage, nativeLanguage, proficiencyLevel, learningMethod, focusAreas, culturalContext, audioSupport, vocabularyThemes]);

  const handleFocusAreaToggle = (area: string) => {
    setFocusAreas(prev => 
      prev.includes(area) 
        ? prev.filter(a => a !== area)
        : [...prev, area]
    );
  };

  const handleVocabularyThemeToggle = (theme: string) => {
    setVocabularyThemes(prev => 
      prev.includes(theme) 
        ? prev.filter(t => t !== theme)
        : [...prev, theme]
    );
  };

  const getLanguageFlag = (code: string) => {
    const lang = supportedLanguages.find(l => l.code === code);
    return lang ? lang.flag : '🌐';
  };

  const getLanguageName = (code: string) => {
    const lang = supportedLanguages.find(l => l.code === code);
    return lang ? lang.name : 'Unknown';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="border-emerald-200 bg-gradient-to-r from-emerald-50 to-blue-50">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-emerald-100">
              <Languages className="h-6 w-6 text-emerald-600" />
            </div>
            <div>
              <CardTitle className="text-emerald-900">Language Course Configuration</CardTitle>
              <CardDescription className="text-emerald-700">
                Configure your language learning course with specialized settings
              </CardDescription>
            </div>
          </div>
        </CardHeader>
      </Card>

      <Tabs defaultValue="languages" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="languages">Languages</TabsTrigger>
          <TabsTrigger value="methodology">Methodology</TabsTrigger>
          <TabsTrigger value="content">Content</TabsTrigger>
          <TabsTrigger value="features">Features</TabsTrigger>
        </TabsList>

        {/* Languages Tab */}
        <TabsContent value="languages" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="h-5 w-5" />
                Language Settings
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="targetLanguage">Target Language *</Label>
                  <Select value={targetLanguage} onValueChange={setTargetLanguage}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select target language" />
                    </SelectTrigger>
                    <SelectContent>
                      {supportedLanguages.map((lang) => (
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

                <div className="space-y-2">
                  <Label htmlFor="nativeLanguage">Native Language</Label>
                  <Select value={nativeLanguage} onValueChange={setNativeLanguage}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select native language" />
                    </SelectTrigger>
                    <SelectContent>
                      {supportedLanguages.map((lang) => (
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

              {targetLanguage && nativeLanguage && (
                <div className="p-3 bg-emerald-50 rounded-lg border border-emerald-200">
                  <div className="flex items-center gap-2 text-sm text-emerald-700">
                    <span>Course: {getLanguageFlag(nativeLanguage)} {getLanguageName(nativeLanguage)} → {getLanguageFlag(targetLanguage)} {getLanguageName(targetLanguage)}</span>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Methodology Tab */}
        <TabsContent value="methodology" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5" />
                Learning Approach
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Proficiency Level</Label>
                <Select value={proficiencyLevel} onValueChange={setProficiencyLevel}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select proficiency level" />
                  </SelectTrigger>
                  <SelectContent>
                    {proficiencyLevels.map((level) => (
                      <SelectItem key={level.value} value={level.value}>
                        <div className="flex flex-col">
                          <span>{level.label}</span>
                          <span className="text-xs text-muted-foreground">{level.description}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Learning Method</Label>
                <Select value={learningMethod} onValueChange={setLearningMethod}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select learning method" />
                  </SelectTrigger>
                  <SelectContent>
                    {learningMethods.map((method) => (
                      <SelectItem key={method.id} value={method.id}>
                        <div className="flex flex-col">
                          <span>{method.name}</span>
                          <span className="text-xs text-muted-foreground">{method.description}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Content Tab */}
        <TabsContent value="content" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5" />
                Focus Areas
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <Label>Skills to Focus On</Label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {availableFocusAreas.map((area) => (
                    <div
                      key={area}
                      onClick={() => handleFocusAreaToggle(area)}
                      className={`p-3 rounded-lg border cursor-pointer transition-all ${
                        focusAreas.includes(area)
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                          : 'border-border hover:border-emerald-300'
                      }`}
                    >
                      <div className="text-sm font-medium">{area}</div>
                    </div>
                  ))}
                </div>
              </div>

              <Separator />

              <div className="space-y-3">
                <Label>Vocabulary Themes</Label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {commonVocabularyThemes.map((theme) => (
                    <div
                      key={theme}
                      onClick={() => handleVocabularyThemeToggle(theme)}
                      className={`p-3 rounded-lg border cursor-pointer transition-all ${
                        vocabularyThemes.includes(theme)
                          ? 'border-blue-500 bg-blue-50 text-blue-700'
                          : 'border-border hover:border-blue-300'
                      }`}
                    >
                      <div className="text-sm font-medium">{theme}</div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Features Tab */}
        <TabsContent value="features" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Star className="h-5 w-5" />
                Course Features
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label>Audio Support</Label>
                  <p className="text-sm text-muted-foreground">Include pronunciation and listening exercises</p>
                </div>
                <Switch checked={audioSupport} onCheckedChange={setAudioSupport} />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label>Cultural Context</Label>
                  <p className="text-sm text-muted-foreground">Include cultural notes and context</p>
                </div>
                <Switch checked={culturalContext} onCheckedChange={setCulturalContext} />
              </div>
            </CardContent>
          </Card>

          {/* Course Summary */}
          <Card className="border-emerald-200">
            <CardHeader>
              <CardTitle className="text-emerald-900">Course Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Languages className="h-4 w-4 text-emerald-600" />
                    <span className="text-sm font-medium">Language Pair</span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {targetLanguage ? `${getLanguageName(nativeLanguage)} → ${getLanguageName(targetLanguage)}` : 'Not set'}
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Target className="h-4 w-4 text-emerald-600" />
                    <span className="text-sm font-medium">Target Level</span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {proficiencyLevels.find(l => l.value === proficiencyLevel)?.label || 'Beginner'}
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-emerald-600" />
                    <span className="text-sm font-medium">Focus Areas</span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {focusAreas.slice(0, 3).map((area) => (
                      <Badge key={area} variant="secondary" className="text-xs">
                        {area}
                      </Badge>
                    ))}
                    {focusAreas.length > 3 && (
                      <Badge variant="secondary" className="text-xs">
                        +{focusAreas.length - 3} more
                      </Badge>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Award className="h-4 w-4 text-emerald-600" />
                    <span className="text-sm font-medium">Features</span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {audioSupport && <Badge variant="outline" className="text-xs">Audio</Badge>}
                    {culturalContext && <Badge variant="outline" className="text-xs">Culture</Badge>}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button 
          onClick={onSave} 
          disabled={isLoading || !targetLanguage}
          className="bg-emerald-600 hover:bg-emerald-700"
        >
          {isLoading ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              Saving...
            </>
          ) : (
            'Save Language Course'
          )}
        </Button>
      </div>
    </div>
  );
};

export default LanguageCourseEditor;