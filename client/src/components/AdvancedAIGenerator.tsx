import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Wand2, 
  FileText, 
  Upload, 
  Layers, 
  Sparkles, 
  Brain, 
  MessageSquare, 
  Languages,
  Settings,
  Copy,
  Redo,
  Plus,
  Trash2,
  ChevronDown,
  History,
  FileUp,
  Code,
  PenTool,
  RefreshCw
} from 'lucide-react';

interface AdvancedAIGeneratorProps {
  onGenerate: (content: any, blockType: string) => void;
  existingSections: string[];
  lessonContext?: string;
  onClose: () => void;
}

interface GenerationHistory {
  id: string;
  operation: string;
  prompt: string;
  result: any;
  timestamp: Date;
}

const AI_OPERATIONS = [
  { value: 'custom_generate', label: 'Custom Generate', icon: Wand2, description: 'Free-form generation from prompt' },
  { value: 'summarize', label: 'Summarize', icon: FileText, description: 'Compress long text, simplify for learners' },
  { value: 'explain_simple', label: 'Explain Like I\'m 5', icon: Brain, description: 'Rewrite content for beginners' },
  { value: 'turn_into_quiz', label: 'Turn into Quiz', icon: MessageSquare, description: 'Generate MCQs, true/false, or fill-in-the-blank' },
  { value: 'generate_flashcards', label: 'Flashcards', icon: Layers, description: 'Extract Q&A pairs or term-definition cards' },
  { value: 'translate', label: 'Translate', icon: Languages, description: 'Translate entire lessons or blocks' },
  { value: 'rewrite', label: 'Rewrite', icon: PenTool, description: 'Rephrase for tone, clarity, difficulty level' },
  { value: 'extend', label: 'Extend', icon: Plus, description: 'Add next paragraph or lesson based on selected block' }
];

const LANGUAGES = [
  { value: 'en', label: 'English' },
  { value: 'es', label: 'Spanish' },
  { value: 'fr', label: 'French' },
  { value: 'de', label: 'German' },
  { value: 'it', label: 'Italian' },
  { value: 'pt', label: 'Portuguese' },
  { value: 'pl', label: 'Polish' },
  { value: 'ru', label: 'Russian' },
  { value: 'zh', label: 'Chinese' },
  { value: 'ja', label: 'Japanese' },
  { value: 'ko', label: 'Korean' },
  { value: 'ar', label: 'Arabic' },
  { value: 'hi', label: 'Hindi' }
];

const PROMPT_TEMPLATES = [
  {
    id: 'anatomy_flashcards',
    name: 'Anatomy Flashcards',
    prompt: 'Generate 5 flashcards for anatomy terms with concise definitions',
    operation: 'generate_flashcards'
  },
  {
    id: 'mixed_quiz',
    name: 'Mixed Quiz',
    prompt: 'Create a quiz with 3 MCQs and one open-ended question from this content',
    operation: 'turn_into_quiz'
  },
  {
    id: 'beginner_explanation',
    name: 'Beginner Explanation',
    prompt: 'Explain this concept using simple analogies and everyday examples',
    operation: 'explain_simple'
  }
];

export default function AdvancedAIGenerator({ 
  onGenerate, 
  existingSections, 
  lessonContext, 
  onClose 
}: AdvancedAIGeneratorProps) {
  const [activeTab, setActiveTab] = useState('prompt');
  const [operation, setOperation] = useState('custom_generate');
  const [prompt, setPrompt] = useState('');
  const [difficulty, setDifficulty] = useState('intermediate');
  const [tone, setTone] = useState('conversational');
  const [language, setLanguage] = useState('en');
  const [length, setLength] = useState('medium');
  const [targetBlockType, setTargetBlockType] = useState('text');
  const [targetSection, setTargetSection] = useState('new');
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [generatedContent, setGeneratedContent] = useState<any>(null);
  const [history, setHistory] = useState<GenerationHistory[]>([]);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  
  // Enrichment settings
  const [includeDefinitions, setIncludeDefinitions] = useState(false);
  const [citationsMode, setCitationsMode] = useState(false);
  const [creativeTwist, setCreativeTwist] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleGenerate = async () => {
    if (!prompt.trim() && activeTab === 'prompt') return;

    setIsGenerating(true);
    setProgress(0);

    // Simulate progress
    const progressInterval = setInterval(() => {
      setProgress(prev => Math.min(prev + 10, 90));
    }, 200);

    try {
      const requestBody = {
        operation,
        inputMode: activeTab as 'prompt' | 'file' | 'context',
        difficulty: difficulty as 'beginner' | 'intermediate' | 'advanced',
        tone: tone as 'formal' | 'conversational' | 'humorous' | 'academic',
        contentLanguage: language,
        targetBlockType: targetBlockType as 'text' | 'quiz' | 'flashcard' | 'image' | 'code',
        length: length as 'short' | 'medium' | 'long',
        textOrContext: activeTab === 'context' ? lessonContext : prompt,
        customPrompt: activeTab === 'prompt' ? prompt : undefined,
        settings: {
          includeDefinitions,
          citationsMode,
          creativeTwist,
          targetSection: targetSection === 'new' ? undefined : targetSection
        }
      };

      console.log('Sending AI generation request:', requestBody);

      const response = await fetch('/api/ai/generate-advanced', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody)
      });

      const result = await response.json();
      console.log('AI generation response:', result);
      
      clearInterval(progressInterval);
      setProgress(100);

      if (result.success && result.content) {
        setGeneratedContent(result.content);
        
        // Add to history
        const historyItem: GenerationHistory = {
          id: Date.now().toString(),
          operation,
          prompt: prompt || lessonContext || '',
          result: result.content,
          timestamp: new Date()
        };
        setHistory(prev => [historyItem, ...prev].slice(0, 10));
      } else {
        console.error('Generation failed:', result.error || 'Unknown error');
        alert(`Generation failed: ${result.error || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('Generation error:', error);
    } finally {
      setIsGenerating(false);
      clearInterval(progressInterval);
    }
  };

  const handleUseTemplate = (template: typeof PROMPT_TEMPLATES[0]) => {
    setPrompt(template.prompt);
    setOperation(template.operation);
    setActiveTab('prompt');
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setUploadedFile(file);
      // TODO: Implement file processing
    }
  };

  const handleUseGenerated = () => {
    if (generatedContent) {
      onGenerate(generatedContent, targetBlockType);
      onClose();
    }
  };

  const selectedOperation = AI_OPERATIONS.find(op => op.value === operation);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
      {/* Left Panel - Generation Settings */}
      <div className="lg:col-span-1 space-y-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Sparkles className="h-5 w-5 text-blue-500" />
              AI Generator
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Input Mode Tabs */}
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="prompt" className="text-xs">
                  <MessageSquare className="h-3 w-3 mr-1" />
                  Prompt
                </TabsTrigger>
                <TabsTrigger value="file" className="text-xs">
                  <Upload className="h-3 w-3 mr-1" />
                  File
                </TabsTrigger>
                <TabsTrigger value="context" className="text-xs">
                  <Layers className="h-3 w-3 mr-1" />
                  Context
                </TabsTrigger>
              </TabsList>

              <TabsContent value="prompt" className="space-y-3">
                <div>
                  <Label htmlFor="prompt">Custom Prompt</Label>
                  <Textarea
                    id="prompt"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="Describe what you want to generate..."
                    className="min-h-[100px] resize-none"
                  />
                </div>
                
                {/* Prompt Templates */}
                <div>
                  <Label className="text-sm">Quick Templates</Label>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {PROMPT_TEMPLATES.map(template => (
                      <Button
                        key={template.id}
                        variant="outline"
                        size="sm"
                        onClick={() => handleUseTemplate(template)}
                        className="text-xs h-7"
                      >
                        {template.name}
                      </Button>
                    ))}
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="file" className="space-y-3">
                <div>
                  <Label>Upload File</Label>
                  <div
                    className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center cursor-pointer hover:border-gray-400 transition-colors"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <FileUp className="h-8 w-8 mx-auto text-gray-400 mb-2" />
                    <p className="text-sm text-gray-600">
                      Click to upload PDF, DOCX, TXT, or PPT
                    </p>
                    {uploadedFile && (
                      <Badge variant="outline" className="mt-2">
                        {uploadedFile.name}
                      </Badge>
                    )}
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.docx,.txt,.ppt,.pptx"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </div>
              </TabsContent>

              <TabsContent value="context" className="space-y-3">
                <div>
                  <Label>Lesson Context</Label>
                  <div className="bg-gray-50 p-3 rounded border text-sm max-h-[120px] overflow-y-auto">
                    {lessonContext || 'No lesson context available'}
                  </div>
                </div>
              </TabsContent>
            </Tabs>

            {/* Operation Selection */}
            <div>
              <Label>AI Operation</Label>
              <Select value={operation} onValueChange={setOperation}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {AI_OPERATIONS.map(op => (
                    <SelectItem key={op.value} value={op.value}>
                      <div className="flex items-center gap-2">
                        <op.icon className="h-4 w-4" />
                        <div>
                          <div className="font-medium">{op.label}</div>
                          <div className="text-xs text-gray-500">{op.description}</div>
                        </div>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Content Settings */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-sm">Difficulty</Label>
                <Select value={difficulty} onValueChange={setDifficulty}>
                  <SelectTrigger className="h-9">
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
                <Label className="text-sm">Tone</Label>
                <Select value={tone} onValueChange={setTone}>
                  <SelectTrigger className="h-9">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="formal">Formal</SelectItem>
                    <SelectItem value="conversational">Conversational</SelectItem>
                    <SelectItem value="humorous">Humorous</SelectItem>
                    <SelectItem value="academic">Academic</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-sm">Length</Label>
                <Select value={length} onValueChange={setLength}>
                  <SelectTrigger className="h-9">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="short">Short</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="long">Long</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-sm">Language</Label>
                <Select value={language} onValueChange={setLanguage}>
                  <SelectTrigger className="h-9">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {LANGUAGES.map(lang => (
                      <SelectItem key={lang.value} value={lang.value}>
                        {lang.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Block Type */}
            <div>
              <Label className="text-sm">Output Type</Label>
              <Select value={targetBlockType} onValueChange={setTargetBlockType}>
                <SelectTrigger className="h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="text">Text Content</SelectItem>
                  <SelectItem value="quiz">Quiz</SelectItem>
                  <SelectItem value="flashcard">Flashcards</SelectItem>
                  <SelectItem value="code">Code Block</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Target Section */}
            <div>
              <Label className="text-sm">Add to Section</Label>
              <Select value={targetSection} onValueChange={setTargetSection}>
                <SelectTrigger className="h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="new">Create New Section</SelectItem>
                  {existingSections.map(section => (
                    <SelectItem key={section} value={section}>
                      {section}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Enrichment Options */}
            <div className="space-y-2">
              <Label className="text-sm">Enrichment Options</Label>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-xs">Include Definitions</Label>
                  <Switch
                    checked={includeDefinitions}
                    onCheckedChange={setIncludeDefinitions}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label className="text-xs">Citations Mode</Label>
                  <Switch
                    checked={citationsMode}
                    onCheckedChange={setCitationsMode}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label className="text-xs">Creative Twist</Label>
                  <Switch
                    checked={creativeTwist}
                    onCheckedChange={setCreativeTwist}
                  />
                </div>
              </div>
            </div>

            {/* Generate Button */}
            <Button
              onClick={handleGenerate}
              disabled={isGenerating || (!prompt.trim() && activeTab === 'prompt')}
              className="w-full"
              size="lg"
            >
              {isGenerating ? (
                <>
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Wand2 className="h-4 w-4 mr-2" />
                  Generate Content
                </>
              )}
            </Button>

            {isGenerating && (
              <div className="space-y-2">
                <Progress value={progress} className="w-full" />
                <p className="text-xs text-center text-gray-500">
                  Generating {selectedOperation?.label.toLowerCase()}...
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Center Panel - Preview */}
      <div className="lg:col-span-1">
        <Card className="h-full">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg">
              <FileText className="h-5 w-5 text-green-500" />
              Preview
            </CardTitle>
          </CardHeader>
          <CardContent>
            {generatedContent ? (
              <div className="space-y-4">
                <div className="bg-gray-50 p-4 rounded border max-h-[400px] overflow-y-auto">
                  {targetBlockType === 'text' && generatedContent.html && (
                    <div dangerouslySetInnerHTML={{ __html: generatedContent.html }} />
                  )}
                  {targetBlockType === 'quiz' && generatedContent.questions && (
                    <div className="space-y-3">
                      {generatedContent.questions.map((q: any, idx: number) => (
                        <div key={idx} className="border-b pb-2">
                          <p className="font-medium">{q.question}</p>
                          {q.options && (
                            <ul className="list-disc pl-4 mt-1 text-sm">
                              {q.options.map((opt: string, optIdx: number) => (
                                <li key={optIdx} className={optIdx === q.correctAnswer ? 'font-bold text-green-600' : ''}>
                                  {opt}
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                  {targetBlockType === 'flashcard' && generatedContent.flashcards && (
                    <div className="space-y-2">
                      {generatedContent.flashcards.map((card: any, idx: number) => (
                        <div key={idx} className="border rounded p-2">
                          <div className="font-medium text-sm">{card.front}</div>
                          <div className="text-sm text-gray-600 mt-1">{card.back}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                
                <div className="flex gap-2">
                  <Button onClick={handleUseGenerated} className="flex-1">
                    <Plus className="h-4 w-4 mr-2" />
                    Use This Content
                  </Button>
                  <Button variant="outline" onClick={() => setGeneratedContent(null)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ) : (
              <div className="text-center text-gray-500 py-12">
                <Brain className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p>Generated content will appear here</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Right Panel - History & Context */}
      <div className="lg:col-span-1 space-y-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg">
              <History className="h-5 w-5 text-purple-500" />
              History
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 max-h-[300px] overflow-y-auto">
              {history.length === 0 ? (
                <p className="text-sm text-gray-500 text-center py-4">
                  No generation history yet
                </p>
              ) : (
                history.map(item => (
                  <div
                    key={item.id}
                    className="border rounded p-2 hover:bg-gray-50 cursor-pointer"
                    onClick={() => {
                      setPrompt(item.prompt);
                      setOperation(item.operation);
                      setGeneratedContent(item.result);
                    }}
                  >
                    <div className="text-sm font-medium">
                      {AI_OPERATIONS.find(op => op.value === item.operation)?.label}
                    </div>
                    <div className="text-xs text-gray-500 truncate">
                      {item.prompt}
                    </div>
                    <div className="text-xs text-gray-400">
                      {item.timestamp.toLocaleTimeString()}
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Layers className="h-5 w-5 text-orange-500" />
              Lesson Context
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-sm bg-gray-50 p-3 rounded border max-h-[200px] overflow-y-auto">
              {lessonContext || 'No lesson context available. Start creating content to build context.'}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}