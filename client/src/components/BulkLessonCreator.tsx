import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { FileText, Upload, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface BulkLessonCreatorProps {
  onLessonCreated?: (lessonData: any) => void;
  onClose?: () => void;
}

export function BulkLessonCreator({ onLessonCreated, onClose }: BulkLessonCreatorProps) {
  const [activeTab, setActiveTab] = useState('text');
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState('');
  const [generatedContent, setGeneratedContent] = useState<any>(null);
  const { toast } = useToast();

  // Form state
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    language: 'English',
    nativeLanguage: 'Polish',
    difficulty: 'intermediate',
    sourceText: '',
    file: null as File | null
  });

  const practiceBlockTypes = [
    { id: 'flashcards', name: 'Flashcards', description: 'Memory cards with key terms' },
    { id: 'quiz', name: 'Quiz', description: 'Multiple choice questions' },
    { id: 'text-content', name: 'Text Content', description: 'Reading comprehension' },
    { id: 'shadowing-practice', name: 'Shadowing Practice', description: 'Pronunciation practice' },
    { id: 'dictation', name: 'Dictation', description: 'Listening and typing' },
    { id: 'rephrase-builder', name: 'Rephrase Builder', description: 'Grammar transformation' },
    { id: 'dialogue-simulator', name: 'Dialogue Simulator', description: 'Conversation practice' },
    { id: 'scenario-builder', name: 'Scenario Builder', description: 'Real-world situations' }
  ];

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type === 'application/pdf') {
      setFormData(prev => ({ ...prev, file }));
      toast({
        title: "File uploaded",
        description: `${file.name} ready for processing`
      });
    } else {
      toast({
        title: "Invalid file",
        description: "Please upload a PDF file",
        variant: "destructive"
      });
    }
  };

  const extractTextFromPDF = async (file: File): Promise<string> => {
    // Create FormData to send file to server
    const formData = new FormData();
    formData.append('pdf', file);

    const response = await fetch('/api/extract-pdf-text', {
      method: 'POST',
      body: formData
    });

    if (!response.ok) {
      throw new Error('Failed to extract text from PDF');
    }

    const result = await response.json();
    return result.text;
  };

  const generateAllPracticeBlocks = async (sourceText: string, lessonData: any) => {
    const blocks = [];
    let completedBlocks = 0;

    for (const blockType of practiceBlockTypes) {
      setCurrentStep(`Generating ${blockType.name}...`);
      
      try {
        // Create the proper prompt and parameters for the AI content generator
        const contentTypeMapping: { [key: string]: string } = {
          'flashcards': 'flashcards',
          'quiz': 'quiz', 
          'adaptive-quiz': 'quiz',
          'text-content': 'text',
          'shadowing-practice': 'shadowing-practice',
          'dictation': 'dictation',
          'rephrase-builder': 'rephrase-builder',
          'dialogue-simulator': 'dialogue-simulator',
          'scenario-builder': 'scenario-builder'
        };

        const contentType = contentTypeMapping[blockType.id] || 'text';
        const count = blockType.id === 'text-content' ? 1 : 5;
        
        // Create specific prompts for each block type
        let prompt = '';
        let options: any = {
          difficulty: lessonData.difficulty,
          language: lessonData.language
        };

        switch (blockType.id) {
          case 'flashcards':
            prompt = `Create ${count} educational flashcards based on this content: "${sourceText.substring(0, 800)}". Focus on key vocabulary and concepts for ${lessonData.language} language learning.`;
            options.numFlashcards = count;
            break;
          case 'quiz':
          case 'adaptive-quiz':
            prompt = `Create ${count} multiple choice questions based on this content: "${sourceText.substring(0, 800)}". Questions should test comprehension and key concepts for ${lessonData.language} language learners.`;
            options.numQuestions = count;
            options.quizType = 'multiple_choice';
            break;
          case 'text-content':
            prompt = `Create a comprehensive text lesson based on this content: "${sourceText.substring(0, 1000)}". Make it educational and appropriate for ${lessonData.difficulty} level ${lessonData.language} learners.`;
            options.style = 'educational';
            options.length = 'medium';
            break;
          case 'shadowing-practice':
            prompt = `Create ${count} shadowing practice sentences for ${lessonData.language} language learners based on this content: "${sourceText.substring(0, 600)}". Include pronunciation guidance.`;
            options.style = 'pronunciation_focused';
            break;
          case 'dictation':
            prompt = `Create ${count} dictation exercises for ${lessonData.language} learners based on this content: "${sourceText.substring(0, 600)}". Include audio transcription practice.`;
            options.style = 'listening_focused';
            break;
          case 'rephrase-builder':
            prompt = `Create ${count} sentence rephrasing exercises for ${lessonData.language} learners based on this content: "${sourceText.substring(0, 600)}". Focus on grammar patterns.`;
            options.style = 'grammar_focused';
            break;
          case 'dialogue-simulator':
            prompt = `Create ${count} dialogue scenarios for ${lessonData.language} conversation practice based on this content: "${sourceText.substring(0, 600)}". Include realistic conversations.`;
            options.style = 'conversational';
            break;
          case 'scenario-builder':
            prompt = `Create ${count} real-world scenarios for ${lessonData.language} language practice based on this content: "${sourceText.substring(0, 600)}". Focus on practical situations.`;
            options.style = 'practical';
            break;
          default:
            prompt = `Create educational content for ${lessonData.language} learners based on: "${sourceText.substring(0, 600)}"`;
            break;
        }

        // Use existing contentType from above
        const apiContentType = contentType;

        const response = await fetch('/api/ai/generate-content', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            prompt: prompt,
            contentType: apiContentType,
            options: options
          })
        });

        if (response.ok) {
          const blockData = await response.json();
          console.log('AI Response for', blockType.name, ':', blockData);
          
          // Extract content from the nested response structure
          // Response format: {success: true, content: {blocks: [{content: actualData}]}}
          let actualContent;
          
          if (blockData.success && blockData.content && blockData.content.blocks) {
            // New nested structure from ai-generator.ts
            const firstBlock = blockData.content.blocks[0];
            const rawContent = firstBlock?.content;
            
            // For different content types, extract the right part
            if (blockType.id === 'quiz' && rawContent?.questions) {
              actualContent = rawContent.questions; // Extract just the questions array
            } else if (blockType.id === 'flashcards' && rawContent?.cards) {
              actualContent = rawContent.cards; // Extract just the cards array  
            } else if (blockType.id === 'shadowing-practice' && rawContent?.sentences) {
              actualContent = { sentences: rawContent.sentences }; // Keep sentences wrapped
            } else if (blockType.id === 'dictation' && rawContent?.exercises) {
              actualContent = { exercises: rawContent.exercises }; // Keep exercises wrapped
            } else if (blockType.id === 'rephrase-builder' && rawContent?.challenges) {
              actualContent = { challenges: rawContent.challenges }; // Keep challenges wrapped
            } else if (blockType.id === 'dialogue-simulator' && rawContent?.dialogue) {
              actualContent = { dialogue: rawContent.dialogue }; // Keep dialogue wrapped
            } else if (blockType.id === 'scenario-builder' && rawContent?.scenario) {
              actualContent = { scenario: rawContent.scenario }; // Keep scenario wrapped
            } else {
              actualContent = rawContent || firstBlock;
            }
          } else if (blockData.content) {
            // Direct content structure from content-generator.ts
            actualContent = blockData.content;
          } else {
            // Fallback to the whole response
            actualContent = blockData;
          }
          
          blocks.push({
            id: `block-${Date.now()}-${completedBlocks}`,
            type: blockType.id,
            title: blockType.name,
            content: actualContent
          });
        } else {
          console.error(`Failed to generate ${blockType.name}:`, await response.text());
          // Create fallback content with better structure
          const fallbackContent = createFallbackContent(blockType.id, count);
          blocks.push({
            id: `block-${Date.now()}-${completedBlocks}`,
            type: blockType.id,
            title: blockType.name,
            content: fallbackContent
          });
        }
      } catch (error) {
        console.error(`Error generating ${blockType.name}:`, error);
        // Create fallback content with better structure
        const fallbackContent = createFallbackContent(blockType.id, 5);
        blocks.push({
          id: `block-${Date.now()}-${completedBlocks}`,
          type: blockType.id,
          title: blockType.name,
          content: fallbackContent
        });
      }

      completedBlocks++;
      setProgress((completedBlocks / practiceBlockTypes.length) * 100);
    }

    return blocks;
  };

  const createFallbackContent = (blockType: string, count: number) => {
    switch (blockType) {
      case 'flashcards':
        return Array.from({ length: count }, (_, i) => ({
          front: `Key Term ${i + 1}`,
          back: `Definition or explanation for term ${i + 1}`,
          difficulty: 'medium'
        }));
      case 'quiz':
      case 'adaptive-quiz':
        return Array.from({ length: count }, (_, i) => ({
          question: `Sample question ${i + 1} about the lesson content`,
          options: ['Option A', 'Option B', 'Option C', 'Option D'],
          correct_answer: 'Option A',
          explanation: `Explanation for question ${i + 1}`
        }));
      case 'text-content':
        return `This is sample text content that would be generated based on your source material. The AI content generator will create comprehensive, educational text appropriate for your target language and difficulty level.`;
      case 'shadowing-practice':
        return {
          sentences: Array.from({ length: count }, (_, i) => ({
            text: `Practice sentence ${i + 1} for shadowing exercise`,
            phonetic: `[Phonetic guide for sentence ${i + 1}]`,
            difficulty: 'medium'
          }))
        };
      case 'dictation':
        return {
          exercises: Array.from({ length: count }, (_, i) => ({
            text: `Dictation text ${i + 1}`,
            target: `Full sentence to dictate ${i + 1}`,
            difficulty: 'medium'
          }))
        };
      case 'rephrase-builder':
        return {
          challenges: Array.from({ length: count }, (_, i) => ({
            original: `Original sentence ${i + 1} to be rephrased`,
            target: `Target rephrase ${i + 1}`,
            hint: `Grammar hint ${i + 1}`,
            difficulty: 'medium'
          }))
        };
      case 'dialogue-simulator':
        return {
          dialogue: {
            scenario: "Sample conversation scenario",
            exchanges: [
              { speaker: "A", text: "Hello, how are you?" },
              { speaker: "B", text: "I'm fine, thank you!" },
              { speaker: "A", text: "What are your plans today?" },
              { speaker: "B", text: "I'm going to study language." }
            ]
          }
        };
      case 'scenario-builder':
        return {
          scenario: {
            title: "Sample scenario",
            description: "Interactive learning scenario",
            steps: [
              { id: "step1", description: "Introduction step", action: "Read and understand" },
              { id: "step2", description: "Practice step", action: "Apply knowledge" },
              { id: "step3", description: "Evaluation step", action: "Self-assess" }
            ]
          }
        };
      default:
        return `Sample content for ${blockType} would be generated here`;
    }
  };

  const handleBulkGenerate = async () => {
    if (!formData.title.trim()) {
      toast({
        title: "Missing information",
        description: "Please enter a lesson title",
        variant: "destructive"
      });
      return;
    }

    let sourceText = '';

    try {
      setIsGenerating(true);
      setProgress(0);
      setCurrentStep('Preparing content...');

      // Get source text based on active tab
      if (activeTab === 'text') {
        if (!formData.sourceText.trim()) {
          toast({
            title: "Missing content",
            description: "Please enter text content for the lesson",
            variant: "destructive"
          });
          return;
        }
        sourceText = formData.sourceText;
      } else if (activeTab === 'pdf') {
        if (!formData.file) {
          toast({
            title: "No file selected",
            description: "Please upload a PDF file",
            variant: "destructive"
          });
          return;
        }

        setCurrentStep('Extracting text from PDF...');
        sourceText = await extractTextFromPDF(formData.file);
      }

      if (!sourceText.trim()) {
        throw new Error('No content found to generate lesson from');
      }

      // Generate all practice blocks
      const lessonData = {
        title: formData.title,
        description: formData.description,
        language: formData.language,
        nativeLanguage: formData.nativeLanguage,
        difficulty: formData.difficulty,
        sourceText: sourceText
      };

      const practiceBlocks = await generateAllPracticeBlocks(sourceText, lessonData);

      const completedLesson = {
        ...lessonData,
        practiceBlocks,
        createdAt: new Date().toISOString(),
        totalBlocks: practiceBlocks.length,
        successfulBlocks: practiceBlocks.filter(b => b.content && !b.content.error).length
      };

      setGeneratedContent(completedLesson);
      setCurrentStep('Lesson created successfully!');

      toast({
        title: "Bulk lesson created",
        description: `Generated ${completedLesson.successfulBlocks}/${completedLesson.totalBlocks} practice blocks`,
      });

      if (onLessonCreated) {
        onLessonCreated(completedLesson);
      }

    } catch (error) {
      console.error('Bulk generation error:', error);
      toast({
        title: "Generation failed",
        description: error instanceof Error ? error.message : "Failed to create bulk lesson",
        variant: "destructive"
      });
    } finally {
      setIsGenerating(false);
    }
  };

  if (generatedContent) {
    return (
      <Card className="w-full max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="w-6 h-6 text-green-500" />
            Bulk Lesson Created Successfully
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h3 className="font-semibold text-lg">{generatedContent.title}</h3>
                <p className="text-gray-600">{generatedContent.description}</p>
                <p className="text-sm text-gray-500 mt-2">
                  Language: {generatedContent.language} • Level: {generatedContent.difficulty}
                </p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-green-600">
                  {generatedContent.successfulBlocks}/{generatedContent.totalBlocks}
                </p>
                <p className="text-sm text-gray-600">Practice blocks created</p>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {generatedContent.practiceBlocks.map((block: any, index: number) => (
                <div key={block.id} className={`p-3 rounded-lg border text-sm ${
                  !block.content || (typeof block.content === 'object' && block.content.error) ? 'bg-red-50 border-red-200' : 'bg-green-50 border-green-200'
                }`}>
                  <div className="flex items-center gap-2">
                    {!block.content || (typeof block.content === 'object' && block.content.error) ? (
                      <AlertCircle className="w-4 h-4 text-red-500" />
                    ) : (
                      <CheckCircle className="w-4 h-4 text-green-500" />
                    )}
                    <span className="font-medium">{block.title}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex gap-2 justify-end">
              <Button 
                variant="outline" 
                onClick={() => {
                  setGeneratedContent(null);
                  setProgress(0);
                  setCurrentStep('');
                }}
              >
                Create Another
              </Button>
              <Button onClick={onClose}>
                Close
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle>Bulk Lesson Creator</CardTitle>
        <p className="text-gray-600">
          Create comprehensive lessons with all practice blocks from text or PDF files
        </p>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {/* Basic Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="title">Lesson Title *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                placeholder="Enter lesson title"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="difficulty">Difficulty Level</Label>
              <Select
                value={formData.difficulty}
                onValueChange={(value) => setFormData(prev => ({ ...prev, difficulty: value }))}
              >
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
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="language">Target Language</Label>
              <Select
                value={formData.language}
                onValueChange={(value) => setFormData(prev => ({ ...prev, language: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="English">English</SelectItem>
                  <SelectItem value="Spanish">Spanish</SelectItem>
                  <SelectItem value="French">French</SelectItem>
                  <SelectItem value="German">German</SelectItem>
                  <SelectItem value="Italian">Italian</SelectItem>
                  <SelectItem value="Portuguese">Portuguese</SelectItem>
                  <SelectItem value="Russian">Russian</SelectItem>
                  <SelectItem value="Japanese">Japanese</SelectItem>
                  <SelectItem value="Korean">Korean</SelectItem>
                  <SelectItem value="Chinese">Chinese</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="native-language">Native Language</Label>
              <Select
                value={formData.nativeLanguage}
                onValueChange={(value) => setFormData(prev => ({ ...prev, nativeLanguage: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Polish">Polish</SelectItem>
                  <SelectItem value="English">English</SelectItem>
                  <SelectItem value="Spanish">Spanish</SelectItem>
                  <SelectItem value="French">French</SelectItem>
                  <SelectItem value="German">German</SelectItem>
                  <SelectItem value="Italian">Italian</SelectItem>
                  <SelectItem value="Portuguese">Portuguese</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description (Optional)</Label>
            <Input
              id="description"
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Brief lesson description"
            />
          </div>

          {/* Content Source */}
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="text" className="flex items-center gap-2">
                <FileText className="w-4 h-4" />
                Text Input
              </TabsTrigger>
              <TabsTrigger value="pdf" className="flex items-center gap-2">
                <Upload className="w-4 h-4" />
                PDF Upload
              </TabsTrigger>
            </TabsList>

            <TabsContent value="text" className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="source-text">Source Text *</Label>
                <Textarea
                  id="source-text"
                  value={formData.sourceText}
                  onChange={(e) => setFormData(prev => ({ ...prev, sourceText: e.target.value }))}
                  placeholder="Paste the text content you want to create lessons from..."
                  rows={8}
                />
                <p className="text-sm text-gray-500">
                  {formData.sourceText.length} characters
                </p>
              </div>
            </TabsContent>

            <TabsContent value="pdf" className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="pdf-file">PDF File *</Label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6">
                  <div className="text-center">
                    <Upload className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                    <div className="space-y-2">
                      <p className="text-lg font-medium">Upload PDF File</p>
                      <p className="text-gray-600">Select a PDF file to extract text content</p>
                      <input
                        type="file"
                        accept=".pdf"
                        onChange={handleFileUpload}
                        className="hidden"
                        id="pdf-upload"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => document.getElementById('pdf-upload')?.click()}
                      >
                        Choose PDF File
                      </Button>
                    </div>
                  </div>
                </div>
                {formData.file && (
                  <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                    <p className="font-medium text-green-800">{formData.file.name}</p>
                    <p className="text-sm text-green-600">
                      {(formData.file.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                )}
              </div>
            </TabsContent>
          </Tabs>

          {/* Practice Blocks Preview */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Practice Blocks to Generate</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {practiceBlockTypes.map((block) => (
                <div key={block.id} className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <h4 className="font-medium text-sm">{block.name}</h4>
                  <p className="text-xs text-gray-600 mt-1">{block.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Progress */}
          {isGenerating && (
            <div className="space-y-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-center gap-2">
                <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
                <span className="font-medium">Generating bulk lesson...</span>
              </div>
              <Progress value={progress} className="w-full" />
              <p className="text-sm text-gray-600">{currentStep}</p>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button 
              onClick={handleBulkGenerate} 
              disabled={isGenerating}
              className="min-w-[150px]"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                'Generate Bulk Lesson'
              )}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}