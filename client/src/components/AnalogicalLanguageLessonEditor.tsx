import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { 
  BookOpen, 
  Brain, 
  MessageCircle, 
  Users, 
  Globe, 
  TreePine,
  Mountain,
  Building2,
  MapPin,
  Lightbulb,
  Target,
  Compass,
  Save,
  Plus,
  X,
  ChevronDown,
  ChevronRight
} from 'lucide-react';

// Analogical Learning Structures for Language Learning
const ANALOGICAL_STRUCTURES = {
  'journey-metaphor': {
    title: 'Language as a Journey',
    icon: Compass,
    description: 'Learn language through travel and exploration metaphors',
    blocks: [
      { type: 'departure-point', title: 'Starting Point', description: 'Where are you beginning from?' },
      { type: 'travel-route', title: 'Travel Route', description: 'What path will you take?' },
      { type: 'landmarks', title: 'Language Landmarks', description: 'Key grammar and vocabulary stops' },
      { type: 'cultural-stops', title: 'Cultural Stops', description: 'Cultural context and insights' },
      { type: 'destination', title: 'Destination', description: 'Your learning goal' }
    ]
  },
  'building-metaphor': {
    title: 'Language as Architecture',
    icon: Building2,
    description: 'Construct language skills like building a house',
    blocks: [
      { type: 'foundation', title: 'Foundation', description: 'Basic sounds and letters' },
      { type: 'framework', title: 'Framework', description: 'Grammar structure' },
      { type: 'walls', title: 'Walls', description: 'Vocabulary building' },
      { type: 'windows', title: 'Windows', description: 'Cultural understanding' },
      { type: 'roof', title: 'Roof', description: 'Fluency and expression' }
    ]
  },
  'ecosystem-metaphor': {
    title: 'Language as Living Ecosystem',
    icon: TreePine,
    description: 'Language learning through natural growth analogies',
    blocks: [
      { type: 'seeds', title: 'Seeds', description: 'Basic words and sounds' },
      { type: 'soil', title: 'Soil', description: 'Cultural context' },
      { type: 'roots', title: 'Roots', description: 'Grammar foundation' },
      { type: 'growth', title: 'Growth', description: 'Expanding vocabulary' },
      { type: 'flowering', title: 'Flowering', description: 'Confident communication' }
    ]
  },
  'conversation-garden': {
    title: 'Conversation Garden',
    icon: MessageCircle,
    description: 'Cultivate conversations like tending a garden',
    blocks: [
      { type: 'greeting-gate', title: 'Greeting Gate', description: 'How to start conversations' },
      { type: 'question-flowers', title: 'Question Flowers', description: 'Asking and answering' },
      { type: 'story-trees', title: 'Story Trees', description: 'Sharing experiences' },
      { type: 'opinion-bushes', title: 'Opinion Bushes', description: 'Expressing thoughts' },
      { type: 'farewell-path', title: 'Farewell Path', description: 'Ending conversations gracefully' }
    ]
  }
};

// Language-specific content types with analogical approaches
const ANALOGICAL_CONTENT_TYPES = {
  'dialogue-bridge': {
    title: 'Dialogue Bridge',
    icon: MessageCircle,
    description: 'Connect cultures through conversation practice',
    color: 'bg-blue-50 border-blue-200',
    analogy: 'Like building bridges between cultures'
  },
  'grammar-garden': {
    title: 'Grammar Garden',
    icon: TreePine,
    description: 'Grow grammar understanding naturally',
    color: 'bg-green-50 border-green-200',
    analogy: 'Grammar rules grow like plants in a garden'
  },
  'vocabulary-village': {
    title: 'Vocabulary Village',
    icon: Building2,
    description: 'Build a community of words',
    color: 'bg-purple-50 border-purple-200',
    analogy: 'Words live together like neighbors in a village'
  },
  'pronunciation-path': {
    title: 'Pronunciation Path',
    icon: Mountain,
    description: 'Navigate the sounds of language',
    color: 'bg-orange-50 border-orange-200',
    analogy: 'Each sound is a step on your pronunciation journey'
  },
  'cultural-compass': {
    title: 'Cultural Compass',
    icon: Compass,
    description: 'Navigate cultural understanding',
    color: 'bg-indigo-50 border-indigo-200',
    analogy: 'Culture guides you like a compass in communication'
  },
  'listening-lighthouse': {
    title: 'Listening Lighthouse',
    icon: Lightbulb,
    description: 'Illuminate understanding through listening',
    color: 'bg-yellow-50 border-yellow-200',
    analogy: 'Listening skills light up comprehension'
  }
};

interface AnalogicalBlock {
  id: string;
  type: string;
  title: string;
  content: {
    analogy?: string;
    nativeLanguageContext?: string;
    targetLanguageContent?: string;
    culturalInsight?: string;
    practiceActivity?: string;
    visualMetaphor?: string;
  };
  metadata: {
    difficulty: 'beginner' | 'intermediate' | 'advanced';
    targetLanguage: string;
    nativeLanguage: string;
    focusArea: string;
  };
}

interface AnalogicalLanguageLessonEditorProps {
  courseId?: number;
  lessonId?: number;
  lesson?: any;
  onSave: (lessonData: any) => Promise<void>;
  onCancel: () => void;
}

export default function AnalogicalLanguageLessonEditor({
  courseId,
  lessonId,
  lesson,
  onSave,
  onCancel
}: AnalogicalLanguageLessonEditorProps) {
  const { toast } = useToast();
  
  // Lesson state
  const [title, setTitle] = useState(lesson?.title || '');
  const [description, setDescription] = useState(lesson?.description || '');
  const [selectedStructure, setSelectedStructure] = useState<string>('journey-metaphor');
  const [targetLanguage, setTargetLanguage] = useState('');
  const [nativeLanguage, setNativeLanguage] = useState('');
  const [proficiencyLevel, setProficiencyLevel] = useState<'beginner' | 'intermediate' | 'advanced'>('beginner');
  const [focusArea, setFocusArea] = useState('');
  
  // Blocks state
  const [blocks, setBlocks] = useState<AnalogicalBlock[]>([]);
  const [selectedBlockType, setSelectedBlockType] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // UI state
  const [activeTab, setActiveTab] = useState('structure');
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['basic-info']));

  useEffect(() => {
    if (lesson) {
      setTitle(lesson.title || '');
      setDescription(lesson.description || '');
      if (lesson.content?.blocks) {
        setBlocks(lesson.content.blocks);
      }
    }
  }, [lesson]);

  const addAnalogicalBlock = (blockType: string) => {
    const contentType = ANALOGICAL_CONTENT_TYPES[blockType as keyof typeof ANALOGICAL_CONTENT_TYPES];
    if (!contentType) return;

    const newBlock: AnalogicalBlock = {
      id: Date.now().toString(),
      type: blockType,
      title: contentType.title,
      content: {
        analogy: contentType.analogy,
        nativeLanguageContext: '',
        targetLanguageContent: '',
        culturalInsight: '',
        practiceActivity: '',
        visualMetaphor: ''
      },
      metadata: {
        difficulty: proficiencyLevel,
        targetLanguage,
        nativeLanguage,
        focusArea
      }
    };

    setBlocks([...blocks, newBlock]);
    setSelectedBlockType('');
  };

  const updateBlock = (blockId: string, updates: Partial<AnalogicalBlock>) => {
    setBlocks(blocks.map(block => 
      block.id === blockId 
        ? { ...block, ...updates }
        : block
    ));
  };

  const removeBlock = (blockId: string) => {
    setBlocks(blocks.filter(block => block.id !== blockId));
  };

  const handleSave = async () => {
    if (!title.trim()) {
      toast({
        title: "Error",
        description: "Please enter a lesson title",
        variant: "destructive"
      });
      return;
    }

    if (!targetLanguage || !nativeLanguage) {
      toast({
        title: "Error", 
        description: "Please select both target and native languages",
        variant: "destructive"
      });
      return;
    }

    setIsSubmitting(true);
    try {
      await onSave({
        title,
        description,
        courseId,
        blocks,
        metadata: {
          type: 'analogical-language',
          structure: selectedStructure,
          targetLanguage,
          nativeLanguage,
          proficiencyLevel,
          focusArea
        }
      });
      toast({
        title: "Success",
        description: "Analogical language lesson saved successfully!"
      });
    } catch (error) {
      console.error('Save error:', error);
      toast({
        title: "Error",
        description: "Failed to save lesson",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleSection = (sectionId: string) => {
    const newExpanded = new Set(expandedSections);
    if (newExpanded.has(sectionId)) {
      newExpanded.delete(sectionId);
    } else {
      newExpanded.add(sectionId);
    }
    setExpandedSections(newExpanded);
  };

  const renderAnalogicalBlock = (block: AnalogicalBlock) => {
    const contentType = ANALOGICAL_CONTENT_TYPES[block.type as keyof typeof ANALOGICAL_CONTENT_TYPES];
    if (!contentType) return null;

    const Icon = contentType.icon;

    return (
      <Card key={block.id} className={`mb-4 ${contentType.color}`}>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Icon className="h-5 w-5" />
              <CardTitle className="text-lg">{block.title}</CardTitle>
              <Badge variant="outline" className="text-xs">
                {block.metadata.difficulty}
              </Badge>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => removeBlock(block.id)}
              className="text-red-500 hover:text-red-700"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
          <CardDescription className="text-sm italic">
            {contentType.analogy}
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">
              Native Language Context ({block.metadata.nativeLanguage})
            </label>
            <Textarea
              placeholder="Explain the concept in the learner's native language..."
              value={block.content.nativeLanguageContext || ''}
              onChange={(e) => updateBlock(block.id, {
                content: { ...block.content, nativeLanguageContext: e.target.value }
              })}
            />
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">
              Target Language Content ({block.metadata.targetLanguage})
            </label>
            <Textarea
              placeholder="Present the content in the target language..."
              value={block.content.targetLanguageContent || ''}
              onChange={(e) => updateBlock(block.id, {
                content: { ...block.content, targetLanguageContent: e.target.value }
              })}
            />
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">
              Cultural Insight
            </label>
            <Textarea
              placeholder="Share cultural context and insights..."
              value={block.content.culturalInsight || ''}
              onChange={(e) => updateBlock(block.id, {
                content: { ...block.content, culturalInsight: e.target.value }
              })}
            />
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">
              Practice Activity
            </label>
            <Textarea
              placeholder="Design an analogical practice activity..."
              value={block.content.practiceActivity || ''}
              onChange={(e) => updateBlock(block.id, {
                content: { ...block.content, practiceActivity: e.target.value }
              })}
            />
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">
              Visual Metaphor Description
            </label>
            <Input
              placeholder="Describe the visual metaphor to help learners remember..."
              value={block.content.visualMetaphor || ''}
              onChange={(e) => updateBlock(block.id, {
                content: { ...block.content, visualMetaphor: e.target.value }
              })}
            />
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-orange-50 to-amber-50">
      {/* Cultural Themed Header */}
      <div className="bg-gradient-to-r from-purple-600 via-pink-600 to-rose-600 text-white">
        <div className="container mx-auto px-6 py-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
                <Brain className="h-8 w-8" />
              </div>
              <div>
                <h1 className="text-3xl font-bold mb-2">Analogical Language Studio</h1>
                <p className="text-purple-100 flex items-center gap-2">
                  <Lightbulb className="w-4 h-4" />
                  Create immersive lessons through powerful metaphors and cultural analogies
                </p>
                <div className="flex items-center gap-4 mt-3 text-purple-200 text-sm">
                  <span className="flex items-center gap-1">
                    <MessageCircle className="w-3 h-3" />
                    Interactive Learning
                  </span>
                  <span className="flex items-center gap-1">
                    <Users className="w-3 h-3" />
                    Cultural Context
                  </span>
                  <span className="flex items-center gap-1">
                    <Target className="w-3 h-3" />
                    Metaphor-Based
                  </span>
                </div>
              </div>
            </div>
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={onCancel}
                className="bg-white/20 border-white/30 text-white hover:bg-white/30 px-6"
              >
                Cancel
              </Button>
              <Button
                onClick={handleSave}
                disabled={isSubmitting}
                className="bg-white text-purple-600 hover:bg-purple-50 px-6 font-semibold shadow-lg"
              >
                <Save className="h-4 w-4 mr-2" />
                {isSubmitting ? 'Saving...' : 'Save Lesson'}
              </Button>
            </div>
          </div>
        </div>
      </div>
      
      <div className="container mx-auto px-6 py-8">
        <div className="max-w-6xl mx-auto bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="p-6">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="structure">Lesson Structure</TabsTrigger>
              <TabsTrigger value="content">Analogical Content</TabsTrigger>
              <TabsTrigger value="preview">Preview & Review</TabsTrigger>
            </TabsList>

            {/* Lesson Structure Tab */}
            <TabsContent value="structure" className="space-y-6 mt-6">
              {/* Basic Information */}
              <Card>
                <CardHeader
                  className="cursor-pointer"
                  onClick={() => toggleSection('basic-info')}
                >
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      <BookOpen className="h-5 w-5" />
                      Basic Information
                    </CardTitle>
                    {expandedSections.has('basic-info') ? 
                      <ChevronDown className="h-4 w-4" /> : 
                      <ChevronRight className="h-4 w-4" />
                    }
                  </div>
                </CardHeader>
                
                {expandedSections.has('basic-info') && (
                  <CardContent className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-gray-700 block mb-1">
                        Lesson Title
                      </label>
                      <Input
                        placeholder="e.g., Journey Through Spanish Greetings"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                      />
                    </div>

                    <div>
                      <label className="text-sm font-medium text-gray-700 block mb-1">
                        Description
                      </label>
                      <Textarea
                        placeholder="Describe the lesson's analogical approach..."
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium text-gray-700 block mb-1">
                          Target Language
                        </label>
                        <Select value={targetLanguage} onValueChange={setTargetLanguage}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select target language" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="spanish">Spanish</SelectItem>
                            <SelectItem value="french">French</SelectItem>
                            <SelectItem value="german">German</SelectItem>
                            <SelectItem value="italian">Italian</SelectItem>
                            <SelectItem value="portuguese">Portuguese</SelectItem>
                            <SelectItem value="chinese">Chinese</SelectItem>
                            <SelectItem value="japanese">Japanese</SelectItem>
                            <SelectItem value="korean">Korean</SelectItem>
                            <SelectItem value="arabic">Arabic</SelectItem>
                            <SelectItem value="russian">Russian</SelectItem>
                            <SelectItem value="persian">Persian</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <label className="text-sm font-medium text-gray-700 block mb-1">
                          Native Language
                        </label>
                        <Select value={nativeLanguage} onValueChange={setNativeLanguage}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select native language" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="english">English</SelectItem>
                            <SelectItem value="polish">Polish</SelectItem>
                            <SelectItem value="spanish">Spanish</SelectItem>
                            <SelectItem value="french">French</SelectItem>
                            <SelectItem value="german">German</SelectItem>
                            <SelectItem value="italian">Italian</SelectItem>
                            <SelectItem value="portuguese">Portuguese</SelectItem>
                            <SelectItem value="chinese">Chinese</SelectItem>
                            <SelectItem value="japanese">Japanese</SelectItem>
                            <SelectItem value="persian">Persian</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium text-gray-700 block mb-1">
                          Proficiency Level
                        </label>
                        <Select value={proficiencyLevel} onValueChange={(value: any) => setProficiencyLevel(value)}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="beginner">Beginner</SelectItem>
                            <SelectItem value="intermediate">Intermediate</SelectItem>
                            <SelectItem value="advanced">Advanced</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <label className="text-sm font-medium text-gray-700 block mb-1">
                          Focus Area
                        </label>
                        <Input
                          placeholder="e.g., Conversation, Grammar, Culture"
                          value={focusArea}
                          onChange={(e) => setFocusArea(e.target.value)}
                        />
                      </div>
                    </div>
                  </CardContent>
                )}
              </Card>

              {/* Analogical Structure Selection */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Brain className="h-5 w-5" />
                    Choose Analogical Structure
                  </CardTitle>
                  <CardDescription>
                    Select a metaphorical framework to guide your lesson
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {Object.entries(ANALOGICAL_STRUCTURES).map(([key, structure]) => {
                      const Icon = structure.icon;
                      return (
                        <div
                          key={key}
                          className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                            selectedStructure === key
                              ? 'border-blue-500 bg-blue-50'
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                          onClick={() => setSelectedStructure(key)}
                        >
                          <div className="flex items-center gap-3 mb-2">
                            <Icon className="h-6 w-6 text-blue-600" />
                            <h3 className="font-semibold">{structure.title}</h3>
                          </div>
                          <p className="text-sm text-gray-600 mb-3">{structure.description}</p>
                          <div className="flex flex-wrap gap-1">
                            {structure.blocks.map((block, index) => (
                              <Badge key={index} variant="outline" className="text-xs">
                                {block.title}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Analogical Content Tab */}
            <TabsContent value="content" className="space-y-6 mt-6">
              {/* Content Type Selection */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Plus className="h-5 w-5" />
                    Add Analogical Content Block
                  </CardTitle>
                  <CardDescription>
                    Choose content types designed for analogical language learning
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {Object.entries(ANALOGICAL_CONTENT_TYPES).map(([key, contentType]) => {
                      const Icon = contentType.icon;
                      return (
                        <div
                          key={key}
                          className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${contentType.color} hover:shadow-md`}
                          onClick={() => addAnalogicalBlock(key)}
                        >
                          <div className="flex items-center gap-2 mb-2">
                            <Icon className="h-5 w-5" />
                            <h3 className="font-semibold text-sm">{contentType.title}</h3>
                          </div>
                          <p className="text-xs text-gray-600 mb-2">{contentType.description}</p>
                          <p className="text-xs italic text-gray-500">{contentType.analogy}</p>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>

              {/* Content Blocks */}
              <div className="space-y-4">
                {blocks.length === 0 ? (
                  <Card className="border-dashed border-2 border-gray-300">
                    <CardContent className="flex flex-col items-center justify-center py-12">
                      <Lightbulb className="h-12 w-12 text-gray-400 mb-4" />
                      <p className="text-gray-500 text-center">
                        No content blocks yet. Add analogical content blocks above to start building your lesson.
                      </p>
                    </CardContent>
                  </Card>
                ) : (
                  blocks.map(renderAnalogicalBlock)
                )}
              </div>
            </TabsContent>

            {/* Preview Tab */}
            <TabsContent value="preview" className="space-y-6 mt-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="h-5 w-5" />
                    Lesson Preview
                  </CardTitle>
                  <CardDescription>
                    Review your analogical language lesson
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <h2 className="text-xl font-bold text-gray-800">{title || 'Untitled Lesson'}</h2>
                      {description && (
                        <p className="text-gray-600 mt-1">{description}</p>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <Badge variant="outline">
                        {targetLanguage} → {nativeLanguage}
                      </Badge>
                      <Badge variant="outline">{proficiencyLevel}</Badge>
                      {focusArea && <Badge variant="outline">{focusArea}</Badge>}
                      <Badge variant="outline">
                        {ANALOGICAL_STRUCTURES[selectedStructure as keyof typeof ANALOGICAL_STRUCTURES]?.title}
                      </Badge>
                    </div>

                    <Separator />

                    <div>
                      <h3 className="font-semibold text-gray-700 mb-2">Content Blocks ({blocks.length})</h3>
                      {blocks.length === 0 ? (
                        <p className="text-gray-500 italic">No content blocks added yet.</p>
                      ) : (
                        <div className="space-y-2">
                          {blocks.map((block, index) => {
                            const contentType = ANALOGICAL_CONTENT_TYPES[block.type as keyof typeof ANALOGICAL_CONTENT_TYPES];
                            const Icon = contentType?.icon || Lightbulb;
                            return (
                              <div key={block.id} className="flex items-center gap-2 p-2 bg-gray-50 rounded">
                                <span className="text-sm text-gray-500">{index + 1}.</span>
                                <Icon className="h-4 w-4" />
                                <span className="text-sm font-medium">{block.title}</span>
                                <Badge variant="outline" className="text-xs ml-auto">
                                  {block.metadata.difficulty}
                                </Badge>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
          </div>
        </div>
      </div>
    </div>
  );
}