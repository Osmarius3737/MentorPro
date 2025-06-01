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
import { Save, ArrowLeft, Eye, Plus, Trash2, Microscope, Dna } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { apiRequest, queryClient } from '@/lib/queryClient';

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
  type: 'text' | 'image' | 'video' | 'sequence' | 'reaction' | 'analysis';
  content: any;
}

const geneSequences = [
  {
    id: 'helix-alpha',
    name: 'Alpha Helix',
    description: 'Basic protein structure',
    icon: '🧬',
    color: 'from-emerald-500 to-teal-600'
  },
  {
    id: 'beta-sheet',
    name: 'Beta Sheet',
    description: 'Secondary structure',
    icon: '🔬',
    color: 'from-blue-500 to-cyan-600'
  },
  {
    id: 'enzyme-complex',
    name: 'Enzyme Complex',
    description: 'Catalytic mechanisms',
    icon: '⚗️',
    color: 'from-purple-500 to-indigo-600'
  },
  {
    id: 'genome-wide',
    name: 'Genome Assembly',
    description: 'Large-scale genomics',
    icon: '🧬',
    color: 'from-red-500 to-pink-600'
  },
  {
    id: 'molecular-machine',
    name: 'Molecular Machine',
    description: 'Complex mechanisms',
    icon: '⚙️',
    color: 'from-orange-500 to-yellow-600'
  },
  {
    id: 'transcription-hub',
    name: 'Transcription Hub',
    description: 'Gene expression',
    icon: '📜',
    color: 'from-violet-500 to-purple-600'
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

  const selectedSequenceData = geneSequences.find(s => s.id === selectedGeneSequence) || geneSequences[0];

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
      case 'image':
        return { url: '', alt: '', caption: '' };
      case 'video':
        return { url: '', title: '' };
      case 'sequence':
        return {
          title: 'DNA Sequence Analysis',
          sequence: 'ATGCGATCGTAGC',
          description: 'Analyze this genetic sequence',
          nucleotideReward: 75
        };
      case 'reaction':
        return {
          title: 'Biochemical Reaction',
          reactants: ['Substrate A', 'Enzyme B'],
          products: ['Product C'],
          description: 'Study this molecular reaction',
          nucleotideReward: 100
        };
      case 'analysis':
        return {
          title: 'Data Analysis',
          dataset: 'Gene expression data',
          methodology: 'Statistical analysis',
          nucleotideReward: 50
        };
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

      case 'sequence':
        return (
          <div className="space-y-4">
            <Input
              value={block.content.title || ''}
              onChange={(e) => updateBlock(block.id, { ...block.content, title: e.target.value })}
              placeholder="Sequence analysis title..."
              className="bg-teal-900/30 border-emerald-500/30 text-teal-100 bio-font"
            />
            <Input
              value={block.content.sequence || ''}
              onChange={(e) => updateBlock(block.id, { ...block.content, sequence: e.target.value })}
              placeholder="DNA sequence (e.g., ATGCGATCG)..."
              className="bg-teal-900/30 border-emerald-500/30 text-teal-100 bio-font font-mono"
            />
            <Textarea
              value={block.content.description || ''}
              onChange={(e) => updateBlock(block.id, { ...block.content, description: e.target.value })}
              placeholder="Analysis description..."
              rows={3}
              className="bg-teal-900/30 border-emerald-500/30 text-teal-100 bio-font"
            />
            <Input
              type="number"
              value={block.content.nucleotideReward || 75}
              onChange={(e) => updateBlock(block.id, { ...block.content, nucleotideReward: parseInt(e.target.value) })}
              placeholder="Nucleotide Reward"
              className="bg-teal-900/30 border-emerald-500/30 text-teal-100 bio-font w-40"
            />
          </div>
        );

      case 'reaction':
        return (
          <div className="space-y-4">
            <Input
              value={block.content.title || ''}
              onChange={(e) => updateBlock(block.id, { ...block.content, title: e.target.value })}
              placeholder="Reaction title..."
              className="bg-teal-900/30 border-emerald-500/30 text-teal-100 bio-font"
            />
            <Input
              value={block.content.reactants?.join(', ') || ''}
              onChange={(e) => updateBlock(block.id, { ...block.content, reactants: e.target.value.split(', ') })}
              placeholder="Reactants (comma separated)..."
              className="bg-teal-900/30 border-emerald-500/30 text-teal-100 bio-font"
            />
            <Input
              value={block.content.products?.join(', ') || ''}
              onChange={(e) => updateBlock(block.id, { ...block.content, products: e.target.value.split(', ') })}
              placeholder="Products (comma separated)..."
              className="bg-teal-900/30 border-emerald-500/30 text-teal-100 bio-font"
            />
            <Input
              type="number"
              value={block.content.nucleotideReward || 100}
              onChange={(e) => updateBlock(block.id, { ...block.content, nucleotideReward: parseInt(e.target.value) })}
              placeholder="Nucleotide Reward"
              className="bg-teal-900/30 border-emerald-500/30 text-teal-100 bio-font w-40"
            />
          </div>
        );

      case 'analysis':
        return (
          <div className="space-y-4">
            <Input
              value={block.content.title || ''}
              onChange={(e) => updateBlock(block.id, { ...block.content, title: e.target.value })}
              placeholder="Analysis title..."
              className="bg-teal-900/30 border-emerald-500/30 text-teal-100 bio-font"
            />
            <Input
              value={block.content.dataset || ''}
              onChange={(e) => updateBlock(block.id, { ...block.content, dataset: e.target.value })}
              placeholder="Dataset description..."
              className="bg-teal-900/30 border-emerald-500/30 text-teal-100 bio-font"
            />
            <Input
              value={block.content.methodology || ''}
              onChange={(e) => updateBlock(block.id, { ...block.content, methodology: e.target.value })}
              placeholder="Analysis methodology..."
              className="bg-teal-900/30 border-emerald-500/30 text-teal-100 bio-font"
            />
            <Input
              type="number"
              value={block.content.nucleotideReward || 50}
              onChange={(e) => updateBlock(block.id, { ...block.content, nucleotideReward: parseInt(e.target.value) })}
              placeholder="Nucleotide Reward"
              className="bg-teal-900/30 border-emerald-500/30 text-teal-100 bio-font w-40"
            />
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
                <TabsList className="grid w-full grid-cols-3 bg-teal-900/50 border border-teal-700">
                  <TabsTrigger value="content" className="data-[state=active]:bg-emerald-600 bio-font">
                    📊 Lab Notes
                  </TabsTrigger>
                  <TabsTrigger value="objectives" className="data-[state=active]:bg-emerald-600 bio-font">
                    🎯 Objectives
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
                        <Button size="sm" onClick={() => addBlock('sequence')} className="bg-green-600 hover:bg-green-700 bio-font">
                          🧬 Sequence
                        </Button>
                        <Button size="sm" onClick={() => addBlock('reaction')} className="bg-red-600 hover:bg-red-700 bio-font">
                          ⚗️ Reaction
                        </Button>
                        <Button size="sm" onClick={() => addBlock('analysis')} className="bg-purple-600 hover:bg-purple-700 bio-font">
                          📊 Analysis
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