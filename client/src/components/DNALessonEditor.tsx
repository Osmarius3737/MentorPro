import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Label } from '@/components/ui/label';
import { Save, ArrowLeft, Eye, Plus, Trash2, Microscope, Dna, HelpCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { apiRequest, queryClient } from '@/lib/queryClient';
import AIContentGenerator from '@/components/AIContentGenerator';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface Lesson {
  id?: number;
  courseId: number;
  title: string;
  content: any;
  order: number;
  geneSequence?: string;
}

interface DNALessonEditorProps {
  courseId: number;
  lesson?: Lesson;
  lessonOrder: number;
  onSave: () => void;
  onCancel: () => void;
}

interface ResearchObjective {
  id: string;
  description: string;
  nucleotideReward: number;
  type: 'observation' | 'analysis' | 'synthesis' | 'validation';
}

interface LessonBlock {
  id: string;
  type: 'text' | 'quiz' | 'flashcards' | 'image' | 'video';
  content: any;
}

const geneSequences = [
  {
    id: 'helix-alpha',
    name: 'Alpha Helix',
    description: 'Basic protein structure',
    icon: '🧬',
    color: 'from-emerald-500 to-teal-600'
  }
];

const analysisTypes = [
  { id: 'structural', name: 'Structural Analysis', icon: '🔬', nucleotideReward: 50 },
  { id: 'functional', name: 'Functional Analysis', icon: '⚗️', nucleotideReward: 75 },
  { id: 'evolutionary', name: 'Evolutionary Analysis', icon: '🧬', nucleotideReward: 60 },
  { id: 'computational', name: 'Computational Analysis', icon: '💻', nucleotideReward: 100 }
];

export default function DNALessonEditor({ 
  courseId, 
  lesson, 
  lessonOrder, 
  onSave, 
  onCancel 
}: DNALessonEditorProps) {
  const { toast } = useToast();
  const [title, setTitle] = useState(lesson?.title || '');
  const [selectedGeneSequence, setSelectedGeneSequence] = useState(lesson?.geneSequence || 'helix-alpha');
  const [blocks, setBlocks] = useState<LessonBlock[]>(
    lesson?.content?.blocks || []
  );
  const [researchObjectives, setResearchObjectives] = useState<ResearchObjective[]>([
    {
      id: '1',
      description: 'Complete the molecular analysis',
      nucleotideReward: 100,
      type: 'observation'
    }
  ]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [activeTab, setActiveTab] = useState('content');
  const [aiContentDescription, setAiContentDescription] = useState('');
  const [aiContentType, setAiContentType] = useState('');
  const [aiContentQuantity, setAiContentQuantity] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedContent, setGeneratedContent] = useState<any>(null);
  const [showPreview, setShowPreview] = useState(false);

  const selectedSequenceData = geneSequences.find(s => s.id === selectedGeneSequence) || geneSequences[0];

  const generateDNAContent = async () => {
    if (!aiContentDescription || !aiContentType || !aiContentQuantity) return;
    
    setIsGenerating(true);
    try {
      const response = await fetch('/api/ai/generate-content', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: aiContentDescription,
          contentType: aiContentType,
          options: {
            theme: 'dna',
            numQuestions: aiContentType === 'quiz' ? parseInt(aiContentQuantity) : undefined,
            numFlashcards: aiContentType === 'flashcards' ? parseInt(aiContentQuantity) : undefined,
            length: aiContentType === 'text' ? aiContentQuantity : undefined,
            context: {
              courseTitle: 'DNA Research Course',
              lessonTitle: title,
              selectedStructure: 'helix-alpha'
            }
          }
        })
      });

      const result = await response.json();
      console.log('DNA generation result:', result);
      
      if (result.content) {
        setGeneratedContent({
          type: aiContentType,
          content: result.content,
          description: aiContentDescription
        });
        setShowPreview(true);
        
        toast({
          title: "Content Synthesized",
          description: `DNA ${aiContentType} content ready for review. Check the preview below.`,
        });
      }
    } catch (error) {
      toast({
        title: "Generation Failed",
        description: "Failed to synthesize content. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const addBlock = (type: LessonBlock['type']) => {
    const newBlock: LessonBlock = {
      id: Date.now().toString(),
      type,
      content: getDefaultBlockContent(type)
    };
    
    setBlocks([...blocks, newBlock]);
  };

  const getDefaultBlockContent = (type: LessonBlock['type']) => {
    switch (type) {
      case 'text':
        return { text: 'Enter your research notes...' };
      case 'quiz':
        return {
          title: 'Quiz Question',
          question: 'What did you learn?',
          options: ['Option A', 'Option B', 'Option C', 'Option D'],
          correctAnswer: 0,
          explanation: 'Explanation of the correct answer'
        };
      case 'flashcards':
        return {
          title: 'Flashcard Set',
          cards: [
            { front: 'Question or term', back: 'Answer or definition' },
            { front: 'Another question', back: 'Another answer' }
          ]
        };
      case 'image':
        return { url: '', alt: '', caption: '' };
      case 'video':
        return { url: '', title: '' };
      default:
        return {};
    }
  };

  const removeBlock = (blockId: string) => {
    setBlocks(blocks.filter(block => block.id !== blockId));
  };

  const updateBlock = (blockId: string, content: any) => {
    setBlocks(blocks.map(block => 
      block.id === blockId ? { ...block, content } : block
    ));
  };

  const addResearchObjective = () => {
    const newObjective: ResearchObjective = {
      id: Date.now().toString(),
      description: 'New research objective',
      nucleotideReward: 50,
      type: 'observation'
    };
    setResearchObjectives([...researchObjectives, newObjective]);
  };

  const updateResearchObjective = (id: string, field: keyof ResearchObjective, value: any) => {
    setResearchObjectives(objectives =>
      objectives.map(obj =>
        obj.id === id ? { ...obj, [field]: value } : obj
      )
    );
  };

  const removeResearchObjective = (id: string) => {
    if (researchObjectives.length > 1) {
      setResearchObjectives(objectives => objectives.filter(obj => obj.id !== id));
    }
  };

  const handleSave = async () => {
    if (!title.trim()) {
      toast({
        title: "Research Title Required",
        description: "Please provide a title for the experiment.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const lessonData = {
        courseId,
        title,
        geneSequence: selectedGeneSequence,
        content: {
          blocks,
          researchObjectives,
          dnaTheme: true
        },
        order: lesson?.order || lessonOrder,
      };

      if (lesson) {
        await apiRequest('PUT', `/api/lessons/${lesson.id}`, lessonData);
        queryClient.invalidateQueries({ queryKey: [`/api/courses/${courseId}/lessons`] });
        queryClient.invalidateQueries({ queryKey: [`/api/lessons/${lesson.id}`] });
      } else {
        await apiRequest('POST', '/api/lessons', lessonData);
        queryClient.invalidateQueries({ queryKey: [`/api/courses/${courseId}/lessons`] });
      }

      toast({
        title: "Research Saved",
        description: `Experiment ${lesson ? 'updated' : 'created'} successfully.`,
      });

      onSave();
    } catch (error) {
      toast({
        title: "Error",
        description: `Failed to ${lesson ? 'update' : 'create'} experiment.`,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderBlockEditor = (block: LessonBlock) => {
    switch (block.type) {
      case 'text':
        return (
          <Textarea
            value={block.content.text || ''}
            onChange={(e) => updateBlock(block.id, { ...block.content, text: e.target.value })}
            placeholder="Enter research notes..."
            rows={6}
            className="bg-teal-900/30 border-emerald-500/30 text-teal-100 bio-font"
          />
        );

      case 'quiz':
        return (
          <div className="space-y-4">
            <Input
              value={block.content.title || ''}
              onChange={(e) => updateBlock(block.id, { ...block.content, title: e.target.value })}
              placeholder="Quiz title..."
              className="bg-teal-900/30 border-emerald-500/30 text-teal-100 bio-font"
            />
            <Textarea
              value={block.content.question || ''}
              onChange={(e) => updateBlock(block.id, { ...block.content, question: e.target.value })}
              placeholder="Enter your question..."
              rows={3}
              className="bg-teal-900/30 border-emerald-500/30 text-teal-100 bio-font"
            />
            <div className="space-y-2">
              <Label className="text-teal-200 bio-font">Answer Options</Label>
              {(block.content.options || []).map((option: string, index: number) => (
                <div key={index} className="flex gap-2 items-center">
                  <Input
                    value={option}
                    onChange={(e) => {
                      const newOptions = [...(block.content.options || [])];
                      newOptions[index] = e.target.value;
                      updateBlock(block.id, { ...block.content, options: newOptions });
                    }}
                    placeholder={`Option ${index + 1}`}
                    className="bg-teal-900/30 border-emerald-500/30 text-teal-100 bio-font"
                  />
                  <input
                    type="radio"
                    name={`correct-${block.id}`}
                    checked={block.content.correctAnswer === index}
                    onChange={() => updateBlock(block.id, { ...block.content, correctAnswer: index })}
                    className="text-emerald-400"
                  />
                </div>
              ))}
            </div>
            <Textarea
              value={block.content.explanation || ''}
              onChange={(e) => updateBlock(block.id, { ...block.content, explanation: e.target.value })}
              placeholder="Explanation of the correct answer..."
              rows={2}
              className="bg-teal-900/30 border-emerald-500/30 text-teal-100 bio-font"
            />
          </div>
        );

      case 'flashcards':
        return (
          <div className="space-y-4">
            <Input
              value={block.content.title || ''}
              onChange={(e) => updateBlock(block.id, { ...block.content, title: e.target.value })}
              placeholder="Flashcard set title..."
              className="bg-teal-900/30 border-emerald-500/30 text-teal-100 bio-font"
            />
            <div className="space-y-3">
              <Label className="text-teal-200 bio-font">Flashcards</Label>
              {(block.content.cards || []).map((card: any, index: number) => (
                <div key={index} className="grid grid-cols-2 gap-2">
                  <Input
                    value={card.front || ''}
                    onChange={(e) => {
                      const newCards = [...(block.content.cards || [])];
                      newCards[index] = { ...newCards[index], front: e.target.value };
                      updateBlock(block.id, { ...block.content, cards: newCards });
                    }}
                    placeholder="Front (Question/Term)"
                    className="bg-teal-900/30 border-emerald-500/30 text-teal-100 bio-font"
                  />
                  <Input
                    value={card.back || ''}
                    onChange={(e) => {
                      const newCards = [...(block.content.cards || [])];
                      newCards[index] = { ...newCards[index], back: e.target.value };
                      updateBlock(block.id, { ...block.content, cards: newCards });
                    }}
                    placeholder="Back (Answer/Definition)"
                    className="bg-teal-900/30 border-emerald-500/30 text-teal-100 bio-font"
                  />
                </div>
              ))}
              <Button
                type="button"
                size="sm"
                onClick={() => {
                  const newCards = [...(block.content.cards || []), { front: '', back: '' }];
                  updateBlock(block.id, { ...block.content, cards: newCards });
                }}
                className="bg-emerald-600 hover:bg-emerald-700 bio-font"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Card
              </Button>
            </div>
          </div>
        );

      default:
        return (
          <Input
            value={block.content.text || ''}
            onChange={(e) => updateBlock(block.id, { ...block.content, text: e.target.value })}
            placeholder="Enter content..."
            className="bg-teal-900/30 border-emerald-500/30 text-teal-100 bio-font"
          />
        );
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
                {lesson ? '🔬 Edit Experiment' : '✨ Create New Experiment'}
              </h1>
              <p className="text-teal-200 bio-font mt-2">
                Design a molecular discovery experiment
              </p>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" onClick={onCancel} className="border-teal-400 text-teal-200 bio-font">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Cancel
              </Button>
              <Button
                onClick={() => setPreviewMode(!previewMode)}
                variant="outline"
                className="border-emerald-500/50 text-emerald-400 bio-font"
              >
                <Eye className="w-4 h-4 mr-2" />
                {previewMode ? 'Edit' : 'Preview'}
              </Button>
            </div>
          </div>

          {/* Gene Sequence Selection */}
          <Card className="mb-6 bg-black/40 border-emerald-500/30 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-emerald-400 bio-font">🧬 Choose Research Focus</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {geneSequences.map((sequence) => (
                  <motion.div
                    key={sequence.id}
                    className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                      selectedGeneSequence === sequence.id
                        ? 'border-emerald-400 bg-emerald-900/20'
                        : 'border-teal-600 bg-teal-900/20 hover:border-teal-500'
                    }`}
                    onClick={() => setSelectedGeneSequence(sequence.id)}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{sequence.icon}</span>
                      <div>
                        <h3 className="text-emerald-300 bio-font font-bold">{sequence.name}</h3>
                        <p className="text-teal-300 text-xs bio-font">{sequence.description}</p>
                      </div>
                    </div>
                    {selectedGeneSequence === sequence.id && (
                      <div className="mt-2 text-emerald-400 bio-font text-xs">✓ Selected</div>
                    )}
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Main Editor */}
          <Card className="bg-black/40 border-emerald-500/30 backdrop-blur-sm">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-emerald-400 bio-font">🔬 Experiment Details</CardTitle>
                <div className={`px-3 py-1 rounded-full bg-gradient-to-r ${selectedSequenceData.color} text-white bio-font text-sm`}>
                  {selectedSequenceData.icon} {selectedSequenceData.name}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="grid w-full grid-cols-4 bg-teal-900/50 border border-teal-700">
                  <TabsTrigger value="content" className="data-[state=active]:bg-emerald-600 bio-font">
                    📊 Lab Notes
                  </TabsTrigger>
                  <TabsTrigger value="objectives" className="data-[state=active]:bg-emerald-600 bio-font">
                    🎯 Objectives
                  </TabsTrigger>
                  <TabsTrigger value="ai-helper" className="data-[state=active]:bg-emerald-600 bio-font">
                    🧬 AI Helper
                  </TabsTrigger>
                  <TabsTrigger value="settings" className="data-[state=active]:bg-emerald-600 bio-font">
                    ⚙️ Parameters
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="content" className="mt-6 space-y-6">
                  <div>
                    <Label className="text-teal-200 bio-font mb-2 block">Experiment Title</Label>
                    <Input
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Enter an experiment title..."
                      className="bg-teal-900/30 border-emerald-500/30 text-teal-100 bio-font"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <Label className="text-teal-200 bio-font">Lab Procedures</Label>
                      <div className="flex gap-2">
                        <Button size="sm" onClick={() => addBlock('text')} className="bg-blue-600 hover:bg-blue-700 bio-font">
                          📝 Notes
                        </Button>
                        <Button size="sm" onClick={() => addBlock('quiz')} className="bg-green-600 hover:bg-green-700 bio-font">
                          🧠 Quiz
                        </Button>
                        <Button size="sm" onClick={() => addBlock('flashcards')} className="bg-red-600 hover:bg-red-700 bio-font">
                          🧬 Flashcards
                        </Button>
                      </div>
                    </div>

                    {blocks.map((block, index) => (
                      <Card key={block.id} className="mb-4 bg-teal-900/20 border-teal-600">
                        <CardHeader className="pb-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Badge className="bg-emerald-600 text-white bio-font">
                                {block.type}
                              </Badge>
                              <span className="text-teal-200 bio-font text-sm">Block {index + 1}</span>
                            </div>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => removeBlock(block.id)}
                              className="text-red-400 hover:text-red-300 hover:bg-red-900/20"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </CardHeader>
                        <CardContent>
                          {renderBlockEditor(block)}
                        </CardContent>
                      </Card>
                    ))}

                    {blocks.length === 0 && (
                      <div className="text-center py-12 border-2 border-dashed border-teal-600 rounded-lg">
                        <p className="text-teal-300 bio-font mb-4">No lab procedures yet</p>
                        <Button onClick={() => addBlock('text')} className="bg-emerald-600 hover:bg-emerald-700 bio-font">
                          <Plus className="w-4 h-4 mr-2" />
                          Add Your First Procedure
                        </Button>
                      </div>
                    )}
                  </div>
                </TabsContent>

                <TabsContent value="objectives" className="mt-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-emerald-400 bio-font">Research Objectives</h3>
                      <Button size="sm" onClick={addResearchObjective} className="bg-emerald-600 hover:bg-emerald-700 bio-font">
                        <Plus className="w-4 h-4 mr-2" />
                        Add Objective
                      </Button>
                    </div>

                    {researchObjectives.map((objective) => (
                      <Card key={objective.id} className="bg-teal-900/20 border-teal-600">
                        <CardContent className="pt-4">
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <Input
                              value={objective.description}
                              onChange={(e) => updateResearchObjective(objective.id, 'description', e.target.value)}
                              placeholder="Objective description..."
                              className="bg-teal-900/30 border-emerald-500/30 text-teal-100 bio-font md:col-span-2"
                            />
                            <div className="flex gap-2">
                              <Input
                                type="number"
                                value={objective.nucleotideReward}
                                onChange={(e) => updateResearchObjective(objective.id, 'nucleotideReward', parseInt(e.target.value))}
                                placeholder="Nucleotides"
                                className="bg-teal-900/30 border-emerald-500/30 text-teal-100 bio-font"
                              />
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => removeResearchObjective(objective.id)}
                                className="text-red-400 hover:text-red-300"
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </TabsContent>

                <TabsContent value="ai-helper" className="mt-6">
                  <div className="space-y-6">
                    <div className="text-center p-4 bg-gradient-to-r from-emerald-900/40 to-teal-900/40 border border-emerald-500/30 rounded-lg">
                      <h3 className="text-emerald-400 bio-font text-xl font-bold mb-2">🧬 Molecular Content Synthesizer</h3>
                      <p className="text-teal-300 text-sm bio-font">
                        Synthesize educational DNA content with precise molecular specifications
                      </p>
                    </div>
                    
                    <div className="bg-slate-900/50 border border-emerald-500/20 rounded-lg p-6 space-y-6">
                      <TooltipProvider>
                        <div>
                          <div className="flex items-center gap-2 mb-2">
                            <Label className="text-emerald-400 bio-font text-sm font-medium">
                              🧪 Content Description
                            </Label>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <HelpCircle className="w-4 h-4 text-emerald-500/60 hover:text-emerald-400 cursor-help" />
                              </TooltipTrigger>
                              <TooltipContent className="bg-slate-800 border-emerald-500/30 text-emerald-100 bio-font max-w-xs">
                                <p>Be specific about your topic. Examples:</p>
                                <ul className="mt-2 space-y-1 text-xs">
                                  <li>• "DNA replication in prokaryotes"</li>
                                  <li>• "Structure and function of ATP"</li>
                                  <li>• "Enzyme kinetics and Michaelis-Menten"</li>
                                </ul>
                              </TooltipContent>
                            </Tooltip>
                          </div>
                          <Textarea
                            placeholder="Describe the molecular biology topic you want to create content about..."
                            className="bg-slate-800/50 border-emerald-500/30 text-emerald-100 bio-font min-h-[100px] resize-none"
                            value={aiContentDescription}
                            onChange={(e) => setAiContentDescription(e.target.value)}
                          />
                        </div>
                      </TooltipProvider>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <div className="flex items-center gap-2 mb-2">
                            <Label className="text-emerald-400 bio-font text-sm font-medium">
                              🔬 Content Type
                            </Label>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <HelpCircle className="w-4 h-4 text-emerald-500/60 hover:text-emerald-400 cursor-help" />
                              </TooltipTrigger>
                              <TooltipContent className="bg-slate-800 border-emerald-500/30 text-emerald-100 bio-font max-w-xs">
                                <p>Choose the format for your content:</p>
                                <ul className="mt-2 space-y-1 text-xs">
                                  <li>• <strong>Text:</strong> Detailed explanations and notes</li>
                                  <li>• <strong>Quiz:</strong> Multiple choice questions with explanations</li>
                                  <li>• <strong>Flashcards:</strong> Question/answer pairs for memorization</li>
                                </ul>
                              </TooltipContent>
                            </Tooltip>
                          </div>
                          <Select value={aiContentType} onValueChange={setAiContentType}>
                            <SelectTrigger className="bg-slate-800/50 border-emerald-500/30 text-emerald-100 bio-font">
                              <SelectValue placeholder="Select content type" />
                            </SelectTrigger>
                            <SelectContent className="bg-slate-800 border-emerald-500/30">
                              <SelectItem value="text" className="text-emerald-100 bio-font">📝 Educational Text (Text Content)</SelectItem>
                              <SelectItem value="quiz" className="text-emerald-100 bio-font">🧠 Knowledge Quiz (Quiz Questions)</SelectItem>
                              <SelectItem value="flashcards" className="text-emerald-100 bio-font">🧬 Memory Cards (Flashcards)</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div>
                          <div className="flex items-center gap-2 mb-2">
                            <Label className="text-emerald-400 bio-font text-sm font-medium">
                              ⚗️ {aiContentType === 'text' ? 'Text Length' : aiContentType === 'quiz' ? 'Number of Questions' : 'Number of Cards'}
                            </Label>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <HelpCircle className="w-4 h-4 text-emerald-500/60 hover:text-emerald-400 cursor-help" />
                              </TooltipTrigger>
                              <TooltipContent className="bg-slate-800 border-emerald-500/30 text-emerald-100 bio-font max-w-xs">
                                <p>Choose the amount of content to generate:</p>
                                <ul className="mt-2 space-y-1 text-xs">
                                  <li>• <strong>Short:</strong> Quick overview (2-3 paragraphs)</li>
                                  <li>• <strong>Medium:</strong> Detailed explanation (4-6 paragraphs)</li>
                                  <li>• <strong>Long:</strong> Comprehensive coverage (7+ paragraphs)</li>
                                  <li>• For quizzes/flashcards: More items = better coverage</li>
                                </ul>
                              </TooltipContent>
                            </Tooltip>
                          </div>
                          <Select value={aiContentQuantity} onValueChange={setAiContentQuantity}>
                            <SelectTrigger className="bg-slate-800/50 border-emerald-500/30 text-emerald-100 bio-font">
                              <SelectValue placeholder="Select quantity" />
                            </SelectTrigger>
                            <SelectContent className="bg-slate-800 border-emerald-500/30">
                              {aiContentType === 'text' ? (
                                <>
                                  <SelectItem value="short" className="text-emerald-100 bio-font">Short (2-3 paragraphs)</SelectItem>
                                  <SelectItem value="medium" className="text-emerald-100 bio-font">Medium (4-6 paragraphs)</SelectItem>
                                  <SelectItem value="long" className="text-emerald-100 bio-font">Long (7+ paragraphs)</SelectItem>
                                </>
                              ) : (
                                <>
                                  <SelectItem value="3" className="text-emerald-100 bio-font">3 {aiContentType === 'quiz' ? 'questions' : 'cards'}</SelectItem>
                                  <SelectItem value="5" className="text-emerald-100 bio-font">5 {aiContentType === 'quiz' ? 'questions' : 'cards'}</SelectItem>
                                  <SelectItem value="10" className="text-emerald-100 bio-font">10 {aiContentType === 'quiz' ? 'questions' : 'cards'}</SelectItem>
                                  <SelectItem value="15" className="text-emerald-100 bio-font">15 {aiContentType === 'quiz' ? 'questions' : 'cards'}</SelectItem>
                                </>
                              )}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      <Button 
                        onClick={generateDNAContent}
                        disabled={!aiContentDescription || !aiContentType || !aiContentQuantity || isGenerating}
                        className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white bio-font font-medium py-3"
                      >
                        {isGenerating ? (
                          <>
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                            Synthesizing Content...
                          </>
                        ) : (
                          <>🧬 Synthesize Content</>
                        )}
                      </Button>

                      {showPreview && generatedContent && (
                        <div className="mt-6 p-4 bg-slate-800/50 border border-emerald-500/30 rounded-lg">
                          <h4 className="text-emerald-400 bio-font font-bold mb-3">Preview Generated Content</h4>
                          <div className="bg-slate-900/50 p-4 rounded border border-emerald-500/20 mb-4">
                            <pre className="text-emerald-100 bio-font text-sm whitespace-pre-wrap">
                              {JSON.stringify(generatedContent.content, null, 2)}
                            </pre>
                          </div>
                          <div className="flex gap-3">
                            <Button 
                              onClick={() => {
                                let formattedContent = generatedContent.content;
                                
                                // Format content based on type
                                if (generatedContent.type === 'text') {
                                  formattedContent = { 
                                    text: typeof generatedContent.content === 'string' 
                                      ? generatedContent.content 
                                      : JSON.stringify(generatedContent.content)
                                  };
                                } else if (generatedContent.type === 'flashcards') {
                                  formattedContent = {
                                    title: 'AI Generated Flashcards',
                                    cards: generatedContent.content.cards || generatedContent.content
                                  };
                                } else if (generatedContent.type === 'quiz') {
                                  formattedContent = generatedContent.content[0] || generatedContent.content;
                                }
                                
                                const newBlock: LessonBlock = {
                                  id: Date.now().toString(),
                                  type: generatedContent.type as LessonBlock['type'],
                                  content: formattedContent
                                };
                                setBlocks([...blocks, newBlock]);
                                setShowPreview(false);
                                setGeneratedContent(null);
                                setAiContentDescription('');
                                setAiContentType('');
                                setAiContentQuantity('');
                                toast({
                                  title: "Content Deployed",
                                  description: "Content has been added to your lesson.",
                                });
                              }}
                              className="bg-emerald-600 hover:bg-emerald-700 text-white bio-font"
                            >
                              Deploy to Lesson
                            </Button>
                            <Button 
                              onClick={() => {
                                setShowPreview(false);
                                setGeneratedContent(null);
                              }}
                              variant="outline"
                              className="border-emerald-500/30 text-emerald-300 bio-font"
                            >
                              Discard
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="settings" className="mt-6">
                  <div className="space-y-6">
                    <h3 className="text-emerald-400 bio-font">Advanced Lab Parameters</h3>
                    <p className="text-teal-300 text-sm bio-font">
                      Additional molecular research settings would go here (complexity, prerequisites, etc.)
                    </p>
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
              className="bg-emerald-600 hover:bg-emerald-700 text-white bio-font px-8 py-3"
            >
              {isSubmitting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
                  Publishing Research...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Save Experiment
                </>
              )}
            </Button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}