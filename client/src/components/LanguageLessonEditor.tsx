import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { 
  ArrowLeft, 
  Save, 
  Eye, 
  Settings,
  Languages,
  Sparkles,
  Play,
  BookOpen,
  MessageCircle,
  Headphones,
  Video,
  FileText,
  Mic,
  Image,
  Gamepad2,
  Target,
  Users,
  Volume2,
  Palette,
  Plus,
  Shuffle,
  Zap,
  Globe
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface LanguageLessonEditorProps {
  courseId: number;
  lessonId?: number;
  lesson?: any;
  onSave: (lessonData: any) => void;
  onCancel: () => void;
}

interface ContentBlock {
  id: string;
  type: string;
  title: string;
  content: any;
  theme?: string;
}

const THEMES = [
  { id: 'japanese', name: 'Japanese Culture', color: 'from-red-500 to-pink-500', avatar: '🏯', music: 'traditional' },
  { id: 'french', name: 'French Elegance', color: 'from-blue-500 to-purple-500', avatar: '🥐', music: 'classical' },
  { id: 'spanish', name: 'Spanish Fiesta', color: 'from-orange-500 to-red-500', avatar: '💃', music: 'flamenco' },
  { id: 'german', name: 'German Precision', color: 'from-gray-600 to-blue-600', avatar: '🏰', music: 'orchestral' },
  { id: 'italian', name: 'Italian Romance', color: 'from-green-500 to-red-500', avatar: '🍝', music: 'opera' },
  { id: 'chinese', name: 'Chinese Harmony', color: 'from-red-600 to-yellow-500', avatar: '🐉', music: 'traditional' },
  { id: 'persian', name: 'Persian Poetry', color: 'from-teal-500 to-cyan-500', avatar: '📜', music: 'traditional' },
];

const AI_PRESETS = [
  { id: 'mini-story', name: 'Mini Story', icon: '📖', description: 'Short comprehensible narrative' },
  { id: 'dialogue', name: 'Dialogue', icon: '💬', description: 'Conversational exchange' },
  { id: 'podcast', name: 'Podcast', icon: '🎧', description: 'Audio listening content' },
  { id: 'video-ci', name: 'Video CI', icon: '🎥', description: 'Video with subtitles' },
];

const CONTENT_BLOCKS = {
  input: [
    { type: 'video-ci', title: 'Video CI', icon: Video, description: 'Video with comprehensible subtitles' },
    { type: 'story-reader', title: 'Story Reader', icon: BookOpen, description: 'Interactive story with vocabulary' },
    { type: 'podcast-ci', title: 'Podcast CI', icon: Headphones, description: 'Audio content with transcript' },
    { type: 'picture-talk', title: 'Picture Talk', icon: Image, description: 'Image-based conversation starter' },
  ],
  practice: [
    { type: 'quiz', title: 'Quiz', icon: Target, description: 'Interactive comprehension quiz' },
    { type: 'flashcards', title: 'Flashcards', icon: Zap, description: 'Spaced repetition cards' },
    { type: 'shadowing', title: 'Shadowing', icon: Mic, description: 'Audio mimicking exercise' },
    { type: 'dictation', title: 'Dictation', icon: FileText, description: 'Listen and write exercise' },
  ],
  culture: [
    { type: 'trivia', title: 'Cultural Trivia', icon: Globe, description: 'Culture-based questions' },
    { type: 'roleplay', title: 'Role-play NPCs', icon: Users, description: 'Interactive character dialogues' },
    { type: 'hotspots', title: 'Image Hotspots', icon: Image, description: 'Interactive cultural images' },
  ],
  game: [
    { type: 'boss-fight', title: 'Boss Fight', icon: Gamepad2, description: 'Gamified challenge' },
    { type: 'xp-quest', title: 'XP Quest', icon: Target, description: 'Achievement-based task' },
    { type: 'cutscene', title: 'Cut-scene', icon: Play, description: 'Narrative story segment' },
  ],
};

const CEFR_LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

const LanguageLessonEditor: React.FC<LanguageLessonEditorProps> = ({
  courseId,
  lessonId,
  lesson,
  onSave,
  onCancel
}) => {
  const { toast } = useToast();
  
  // Core lesson state
  const [lessonData, setLessonData] = useState({
    title: lesson?.title || '',
    description: lesson?.description || '',
    blocks: lesson?.blocks || [],
  });

  // Theme and settings state
  const [activeTheme, setActiveTheme] = useState('persian');
  const [cefrLevel, setCefrLevel] = useState('B1');
  const [wordLimit, setWordLimit] = useState([100]);
  const [audioSpeed, setAudioSpeed] = useState([1.0]);
  const [autoSuggestions, setAutoSuggestions] = useState(true);

  // AI Generator state
  const [selectedPreset, setSelectedPreset] = useState('');
  const [aiTopic, setAiTopic] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  // Editor state
  const [viewMode, setViewMode] = useState<'build' | 'preview'>('build');
  const [activeTab, setActiveTab] = useState('input');

  const selectedTheme = THEMES.find(t => t.id === activeTheme) || THEMES[0];

  const handleGenerateContent = async () => {
    if (!selectedPreset || !aiTopic) {
      toast({
        title: "Missing Information",
        description: "Please select a preset and enter a topic",
        variant: "destructive",
      });
      return;
    }

    setIsGenerating(true);
    
    try {
      const response = await fetch('/api/ai/generate-lesson-content', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          preset: selectedPreset,
          topic: aiTopic,
          cefrLevel,
          wordLimit: wordLimit[0],
          theme: activeTheme,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate content');
      }

      const generatedContent = await response.json();
      
      const newBlock: ContentBlock = {
        id: `block-${Date.now()}`,
        type: selectedPreset,
        title: generatedContent.title || aiTopic,
        content: generatedContent,
        theme: activeTheme,
      };

      setLessonData(prev => ({
        ...prev,
        blocks: [...prev.blocks, newBlock]
      }));

      toast({
        title: "Content Generated",
        description: `${selectedPreset} content created successfully!`,
      });

      // Clear form
      setSelectedPreset('');
      setAiTopic('');

    } catch (error) {
      console.error('Error generating content:', error);
      toast({
        title: "Generation Failed",
        description: "Failed to generate content. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleAddBlock = (blockType: string) => {
    const newBlock: ContentBlock = {
      id: `block-${Date.now()}`,
      type: blockType,
      title: `New ${blockType}`,
      content: {},
      theme: activeTheme,
    };

    setLessonData(prev => ({
      ...prev,
      blocks: [...prev.blocks, newBlock]
    }));
  };

  const handleSaveLesson = () => {
    const completeLesson = {
      ...lessonData,
      courseId,
      theme: activeTheme,
      settings: {
        cefrLevel,
        wordLimit: wordLimit[0],
        audioSpeed: audioSpeed[0],
        autoSuggestions,
      },
    };

    onSave(completeLesson);
  };

  const handleSurpriseMe = () => {
    const topics = [
      'Traditional festivals and celebrations',
      'Daily life in the city',
      'Family dinner conversations',
      'Shopping at local markets',
      'Historical landmarks',
      'Modern technology usage',
      'Weather and seasons',
      'Food and cooking traditions'
    ];
    
    const randomTopic = topics[Math.floor(Math.random() * topics.length)];
    const randomPreset = AI_PRESETS[Math.floor(Math.random() * AI_PRESETS.length)];
    
    setAiTopic(randomTopic);
    setSelectedPreset(randomPreset.id);
    
    toast({
      title: "Surprise Topic Generated!",
      description: `${randomPreset.name}: ${randomTopic}`,
    });
  };

  return (
    <div className={`min-h-screen bg-gradient-to-br ${selectedTheme.color} p-4`}>
      {/* Header */}
      <div className="bg-white/90 backdrop-blur-md rounded-lg shadow-lg mb-4 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button variant="ghost" onClick={onCancel} className="text-white">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
            <div className="flex items-center space-x-3">
              <Languages className="h-6 w-6 text-white" />
              <div>
                <h1 className="text-xl font-bold text-white">Analogical Language Studio</h1>
                <p className="text-white/80 text-sm">Immersive Content Creation</p>
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <Button
              variant={viewMode === 'build' ? 'default' : 'ghost'}
              onClick={() => setViewMode('build')}
              className="text-white"
            >
              <Settings className="h-4 w-4 mr-2" />
              Build
            </Button>
            <Button
              variant={viewMode === 'preview' ? 'default' : 'ghost'}
              onClick={() => setViewMode('preview')}
              className="text-white"
            >
              <Eye className="h-4 w-4 mr-2" />
              Preview
            </Button>
            <Button onClick={handleSaveLesson} className="bg-white text-gray-800 hover:bg-white/90">
              <Save className="h-4 w-4 mr-2" />
              Save Lesson
            </Button>
          </div>
        </div>
      </div>

      {/* Main 3-Column Layout */}
      <div className="grid grid-cols-[300px_1fr_300px] gap-4 h-[calc(100vh-120px)]">
        
        {/* Left Column - Theme & Settings Panel */}
        <Card className="bg-white/90 backdrop-blur-md shadow-lg overflow-hidden">
          <CardHeader className="bg-white/50">
            <CardTitle className="flex items-center space-x-2">
              <Palette className="h-5 w-5" />
              <span>Theme & Settings</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 space-y-6 overflow-y-auto">
            
            {/* Theme Picker */}
            <div>
              <Label className="text-sm font-medium mb-3 block">Visual Theme</Label>
              <div className="grid grid-cols-2 gap-2">
                {THEMES.map((theme) => (
                  <Button
                    key={theme.id}
                    variant={activeTheme === theme.id ? 'default' : 'outline'}
                    onClick={() => setActiveTheme(theme.id)}
                    className="h-auto p-2 flex flex-col items-center space-y-1"
                  >
                    <span className="text-lg">{theme.avatar}</span>
                    <span className="text-xs">{theme.name}</span>
                  </Button>
                ))}
              </div>
            </div>

            {/* CI Settings */}
            <div className="space-y-4">
              <Label className="text-sm font-medium">Comprehensible Input Settings</Label>
              
              <div>
                <Label className="text-xs text-gray-600 mb-2 block">CEFR Level</Label>
                <Select value={cefrLevel} onValueChange={setCefrLevel}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CEFR_LEVELS.map(level => (
                      <SelectItem key={level} value={level}>{level}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-xs text-gray-600 mb-2 block">Word Limit: {wordLimit[0]}</Label>
                <Slider
                  value={wordLimit}
                  onValueChange={setWordLimit}
                  max={500}
                  min={20}
                  step={10}
                />
              </div>

              <div>
                <Label className="text-xs text-gray-600 mb-2 block">Audio Speed: {audioSpeed[0]}x</Label>
                <Slider
                  value={audioSpeed}
                  onValueChange={setAudioSpeed}
                  max={2.0}
                  min={0.5}
                  step={0.1}
                />
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  checked={autoSuggestions}
                  onCheckedChange={setAutoSuggestions}
                />
                <Label className="text-xs">Auto-suggestions</Label>
              </div>
            </div>

            {/* AI Generator Presets */}
            <div className="space-y-3">
              <Label className="text-sm font-medium">AI Generator</Label>
              
              <Select value={selectedPreset} onValueChange={setSelectedPreset}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose preset..." />
                </SelectTrigger>
                <SelectContent>
                  {AI_PRESETS.map(preset => (
                    <SelectItem key={preset.id} value={preset.id}>
                      {preset.icon} {preset.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Textarea
                placeholder="Enter topic or theme..."
                value={aiTopic}
                onChange={(e) => setAiTopic(e.target.value)}
                rows={3}
              />

              <div className="flex gap-2">
                <Button
                  onClick={handleGenerateContent}
                  disabled={isGenerating}
                  className="flex-1"
                >
                  <Sparkles className="h-4 w-4 mr-2" />
                  {isGenerating ? 'Generating...' : 'Generate'}
                </Button>
                <Button
                  variant="outline"
                  onClick={handleSurpriseMe}
                  className="flex-shrink-0"
                >
                  <Shuffle className="h-4 w-4" />
                </Button>
              </div>
            </div>

          </CardContent>
        </Card>

        {/* Center Column - Lesson Canvas */}
        <Card className="bg-white/90 backdrop-blur-md shadow-lg overflow-hidden">
          <CardHeader className="bg-white/50">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center space-x-2">
                <BookOpen className="h-5 w-5" />
                <span>Lesson Canvas</span>
              </CardTitle>
              <Badge variant="secondary">{lessonData.blocks.length} blocks</Badge>
            </div>
          </CardHeader>
          <CardContent className="p-4 overflow-y-auto">
            
            {/* Lesson Metadata */}
            <div className="space-y-3 mb-6">
              <div>
                <Label className="text-sm font-medium">Lesson Title</Label>
                <Input
                  value={lessonData.title}
                  onChange={(e) => setLessonData(prev => ({...prev, title: e.target.value}))}
                  placeholder="Enter lesson title..."
                  className="mt-1"
                />
              </div>
              <div>
                <Label className="text-sm font-medium">Description</Label>
                <Textarea
                  value={lessonData.description}
                  onChange={(e) => setLessonData(prev => ({...prev, description: e.target.value}))}
                  placeholder="Describe this lesson..."
                  rows={2}
                  className="mt-1"
                />
              </div>
            </div>

            {/* Content Blocks */}
            {viewMode === 'build' ? (
              <div className="space-y-3">
                {lessonData.blocks.length === 0 ? (
                  <div className="text-center py-12 text-gray-500">
                    <BookOpen className="h-12 w-12 mx-auto mb-3 opacity-50" />
                    <p className="text-lg font-medium mb-2">No content blocks yet</p>
                    <p className="text-sm">Use the AI generator or drag blocks from the library</p>
                  </div>
                ) : (
                  lessonData.blocks.map((block: ContentBlock, index: number) => (
                    <Card key={block.id} className="border-2 border-dashed border-gray-200 hover:border-gray-300 transition-colors">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <div className={`p-2 rounded-lg bg-gradient-to-r ${selectedTheme.color} text-white`}>
                              <BookOpen className="h-4 w-4" />
                            </div>
                            <div>
                              <h4 className="font-medium">{block.title}</h4>
                              <p className="text-xs text-gray-500">{block.type}</p>
                            </div>
                          </div>
                          <Badge variant="outline">{index + 1}</Badge>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            ) : (
              <div className={`p-6 rounded-lg bg-gradient-to-br ${selectedTheme.color} text-white`}>
                <h3 className="text-xl font-bold mb-4">Preview Mode</h3>
                <p className="mb-4">Theme: {selectedTheme.name} {selectedTheme.avatar}</p>
                <div className="space-y-4">
                  {lessonData.blocks.map((block: ContentBlock, index: number) => (
                    <div key={block.id} className="bg-white/20 backdrop-blur-md rounded-lg p-4">
                      <h4 className="font-semibold">{block.title}</h4>
                      <p className="text-sm opacity-90">{block.type}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </CardContent>
        </Card>

        {/* Right Column - Content Library v2 */}
        <Card className="bg-white/90 backdrop-blur-md shadow-lg overflow-hidden">
          <CardHeader className="bg-white/50">
            <CardTitle className="flex items-center space-x-2">
              <Plus className="h-5 w-5" />
              <span>Content Library</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-2 overflow-y-auto">
            
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-2 mb-4">
                <TabsTrigger value="input" className="text-xs">Input</TabsTrigger>
                <TabsTrigger value="practice" className="text-xs">Practice</TabsTrigger>
              </TabsList>
              <TabsList className="grid w-full grid-cols-2 mb-4">
                <TabsTrigger value="culture" className="text-xs">Culture</TabsTrigger>
                <TabsTrigger value="game" className="text-xs">Game</TabsTrigger>
              </TabsList>

              {Object.entries(CONTENT_BLOCKS).map(([category, blocks]) => (
                <TabsContent key={category} value={category} className="space-y-2">
                  {blocks.map((block) => (
                    <Button
                      key={block.type}
                      variant="outline"
                      onClick={() => handleAddBlock(block.type)}
                      className="w-full justify-start h-auto p-3 flex flex-col items-start space-y-1"
                    >
                      <div className="flex items-center space-x-2 w-full">
                        <block.icon className="h-4 w-4" />
                        <span className="font-medium text-sm">{block.title}</span>
                      </div>
                      <p className="text-xs text-gray-500 text-left">{block.description}</p>
                    </Button>
                  ))}
                </TabsContent>
              ))}
            </Tabs>

          </CardContent>
        </Card>

      </div>
    </div>
  );
};

export default LanguageLessonEditor;