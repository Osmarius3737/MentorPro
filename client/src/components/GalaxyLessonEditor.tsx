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
import { Save, ArrowLeft, Eye, Plus, Trash2, Rocket, Star, HelpCircle } from 'lucide-react';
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
  starSystem?: string;
}

interface GalaxyLessonEditorProps {
  courseId: number;
  lesson?: Lesson;
  lessonOrder: number;
  onSave: () => void;
  onCancel: () => void;
}

interface MissionObjective {
  id: string;
  description: string;
  stardustReward: number;
  type: 'exploration' | 'research' | 'discovery' | 'emergency';
}

interface LessonBlock {
  id: string;
  type: 'text' | 'quiz' | 'flashcards' | 'image' | 'video';
  content: any;
}

const starSystems = [
  {
    id: 'sol',
    name: 'Sol System',
    description: 'Our home solar system',
    icon: '☀️',
    color: 'from-yellow-500 to-orange-600'
  },
  {
    id: 'alpha-centauri',
    name: 'Alpha Centauri',
    description: 'Nearest star system',
    icon: '⭐',
    color: 'from-blue-400 to-cyan-600'
  },
  {
    id: 'kepler',
    name: 'Kepler System',
    description: 'Exoplanet discoveries',
    icon: '🌌',
    color: 'from-purple-500 to-indigo-600'
  },
  {
    id: 'trappist',
    name: 'TRAPPIST-1',
    description: 'Seven worlds system',
    icon: '🌠',
    color: 'from-red-500 to-pink-600'
  },
  {
    id: 'andromeda',
    name: 'Andromeda Sector',
    description: 'Distant galaxy region',
    icon: '🌌',
    color: 'from-emerald-500 to-teal-600'
  },
  {
    id: 'nebula',
    name: 'Orion Nebula',
    description: 'Stellar formation region',
    icon: '🌟',
    color: 'from-violet-500 to-purple-600'
  }
];

const scanTypes = [
  { id: 'biological', name: 'Biological Scan', icon: '🧬', stardustReward: 50 },
  { id: 'geological', name: 'Geological Scan', icon: '🪨', stardustReward: 75 },
  { id: 'atmospheric', name: 'Atmospheric Scan', icon: '🌫️', stardustReward: 60 },
  { id: 'energy', name: 'Energy Reading', icon: '⚡', stardustReward: 100 }
];

export default function GalaxyLessonEditor({ 
  courseId, 
  lesson, 
  lessonOrder, 
  onSave, 
  onCancel 
}: GalaxyLessonEditorProps) {
  const { toast } = useToast();
  const [title, setTitle] = useState(lesson?.title || '');
  const [selectedStarSystem, setSelectedStarSystem] = useState(lesson?.starSystem || 'sol');
  const [blocks, setBlocks] = useState<LessonBlock[]>(
    lesson?.content?.blocks || []
  );
  const [missionObjectives, setMissionObjectives] = useState<MissionObjective[]>([
    {
      id: '1',
      description: 'Complete the mission briefing',
      stardustReward: 100,
      type: 'exploration'
    }
  ]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [activeTab, setActiveTab] = useState('content');
  const [galaxyMissionBrief, setGalaxyMissionBrief] = useState('');
  const [galaxyContentFormat, setGalaxyContentFormat] = useState('');
  const [galaxyContentScale, setGalaxyContentScale] = useState('');
  const [isForging, setIsForging] = useState(false);
  const [forgedContent, setForgedContent] = useState<any>(null);
  const [showGalaxyPreview, setShowGalaxyPreview] = useState(false);

  const selectedStarData = starSystems.find(s => s.id === selectedStarSystem) || starSystems[0];

  const forgeGalacticContent = async () => {
    if (!galaxyMissionBrief || !galaxyContentFormat || !galaxyContentScale) {
      console.log('Missing fields:', { galaxyMissionBrief, galaxyContentFormat, galaxyContentScale });
      return;
    }
    
    setIsForging(true);
    console.log('Starting Galaxy content generation...');
    
    try {
      const response = await fetch('/api/ai/generate-content', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: galaxyMissionBrief,
          contentType: galaxyContentFormat,
          options: {
            theme: 'galaxy',
            numQuestions: galaxyContentFormat === 'quiz' ? parseInt(galaxyContentScale) : undefined,
            numFlashcards: galaxyContentFormat === 'flashcards' ? parseInt(galaxyContentScale) : undefined,
            length: galaxyContentFormat === 'text' ? galaxyContentScale : undefined,
            context: {
              courseTitle: 'Space Exploration Course',
              lessonTitle: title,
              selectedStructure: selectedStarSystem
            }
          }
        })
      });

      const result = await response.json();
      console.log('Galaxy generation result:', result);
      
      if (result.content) {
        setForgedContent({
          type: galaxyContentFormat,
          content: result.content,
          description: galaxyMissionBrief
        });
        setShowGalaxyPreview(true);
        
        toast({
          title: "Content Forged",
          description: `Galactic ${galaxyContentFormat} content ready for review. Check the preview below.`,
        });
      } else {
        throw new Error('No content received');
      }
    } catch (error) {
      console.error('Galaxy generation error:', error);
      toast({
        title: "Forge Failed",
        description: "Failed to forge content in deep space. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsForging(false);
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
        return { text: 'Enter your lesson content...' };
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

  const addMissionObjective = () => {
    const newObjective: MissionObjective = {
      id: Date.now().toString(),
      description: 'New mission objective',
      stardustReward: 50,
      type: 'exploration'
    };
    setMissionObjectives([...missionObjectives, newObjective]);
  };

  const updateMissionObjective = (id: string, field: keyof MissionObjective, value: any) => {
    setMissionObjectives(objectives =>
      objectives.map(obj =>
        obj.id === id ? { ...obj, [field]: value } : obj
      )
    );
  };

  const removeMissionObjective = (id: string) => {
    if (missionObjectives.length > 1) {
      setMissionObjectives(objectives => objectives.filter(obj => obj.id !== id));
    }
  };

  const handleSave = async () => {
    if (!title.trim()) {
      toast({
        title: "Mission Title Required",
        description: "Please provide a title for the mission.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const lessonData = {
        courseId,
        title,
        starSystem: selectedStarSystem,
        content: {
          blocks,
          missionObjectives,
          galaxyTheme: true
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
        title: "Mission Saved",
        description: `Mission ${lesson ? 'updated' : 'created'} successfully.`,
      });

      onSave();
    } catch (error) {
      toast({
        title: "Error",
        description: `Failed to ${lesson ? 'update' : 'create'} mission.`,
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
            placeholder="Enter lesson content..."
            rows={6}
            className="bg-purple-900/30 border-cyan-500/30 text-purple-100 space-font"
          />
        );

      case 'quiz':
        return (
          <div className="space-y-4">
            <Input
              value={block.content.title || ''}
              onChange={(e) => updateBlock(block.id, { ...block.content, title: e.target.value })}
              placeholder="Quiz title..."
              className="bg-purple-900/30 border-cyan-500/30 text-purple-100 space-font"
            />
            <Textarea
              value={block.content.question || ''}
              onChange={(e) => updateBlock(block.id, { ...block.content, question: e.target.value })}
              placeholder="Enter your question..."
              rows={3}
              className="bg-purple-900/30 border-cyan-500/30 text-purple-100 space-font"
            />
            <div className="space-y-2">
              <Label className="text-purple-200 space-font">Answer Options</Label>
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
                    className="bg-purple-900/30 border-cyan-500/30 text-purple-100 space-font"
                  />
                  <input
                    type="radio"
                    name={`correct-${block.id}`}
                    checked={block.content.correctAnswer === index}
                    onChange={() => updateBlock(block.id, { ...block.content, correctAnswer: index })}
                    className="text-cyan-400"
                  />
                </div>
              ))}
            </div>
            <Textarea
              value={block.content.explanation || ''}
              onChange={(e) => updateBlock(block.id, { ...block.content, explanation: e.target.value })}
              placeholder="Explanation of the correct answer..."
              rows={2}
              className="bg-purple-900/30 border-cyan-500/30 text-purple-100 space-font"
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
              className="bg-purple-900/30 border-cyan-500/30 text-purple-100 space-font"
            />
            <div className="space-y-3">
              <Label className="text-purple-200 space-font">Flashcards</Label>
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
                    className="bg-purple-900/30 border-cyan-500/30 text-purple-100 space-font"
                  />
                  <Input
                    value={card.back || ''}
                    onChange={(e) => {
                      const newCards = [...(block.content.cards || [])];
                      newCards[index] = { ...newCards[index], back: e.target.value };
                      updateBlock(block.id, { ...block.content, cards: newCards });
                    }}
                    placeholder="Back (Answer/Definition)"
                    className="bg-purple-900/30 border-cyan-500/30 text-purple-100 space-font"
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
                className="bg-cyan-600 hover:bg-cyan-700 space-font"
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
            className="bg-purple-900/30 border-cyan-500/30 text-purple-100 space-font"
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900">
      <div className="container mx-auto px-6 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-6xl mx-auto"
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-cyan-400 space-font">
                {lesson ? '🚀 Edit Mission' : '✨ Create New Mission'}
              </h1>
              <p className="text-purple-200 space-font mt-2">
                Design an epic space exploration mission
              </p>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" onClick={onCancel} className="border-purple-400 text-purple-200 space-font">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Cancel
              </Button>
              <Button
                onClick={() => setPreviewMode(!previewMode)}
                variant="outline"
                className="border-cyan-500/50 text-cyan-400 space-font"
              >
                <Eye className="w-4 h-4 mr-2" />
                {previewMode ? 'Edit' : 'Preview'}
              </Button>
            </div>
          </div>

          {/* Star System Selection */}
          <Card className="mb-6 bg-black/40 border-cyan-500/30 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-cyan-400 space-font">🌌 Choose Mission Location</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {starSystems.map((system) => (
                  <motion.div
                    key={system.id}
                    className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                      selectedStarSystem === system.id
                        ? 'border-cyan-400 bg-cyan-900/20'
                        : 'border-purple-600 bg-purple-900/20 hover:border-purple-500'
                    }`}
                    onClick={() => setSelectedStarSystem(system.id)}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{system.icon}</span>
                      <div>
                        <h3 className="text-cyan-300 space-font font-bold">{system.name}</h3>
                        <p className="text-purple-300 text-xs space-font">{system.description}</p>
                      </div>
                    </div>
                    {selectedStarSystem === system.id && (
                      <div className="mt-2 text-cyan-400 space-font text-xs">✓ Selected</div>
                    )}
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Main Editor */}
          <Card className="bg-black/40 border-cyan-500/30 backdrop-blur-sm">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-cyan-400 space-font">🚀 Mission Details</CardTitle>
                <div className={`px-3 py-1 rounded-full bg-gradient-to-r ${selectedStarData.color} text-white space-font text-sm`}>
                  {selectedStarData.icon} {selectedStarData.name}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="grid w-full grid-cols-4 bg-purple-900/50 border border-purple-700">
                  <TabsTrigger value="content" className="data-[state=active]:bg-cyan-600 space-font">
                    📊 Mission Log
                  </TabsTrigger>
                  <TabsTrigger value="objectives" className="data-[state=active]:bg-cyan-600 space-font">
                    🎯 Objectives
                  </TabsTrigger>
                  <TabsTrigger value="ai-helper" className="data-[state=active]:bg-cyan-600 space-font">
                    🚀 AI Helper
                  </TabsTrigger>
                  <TabsTrigger value="settings" className="data-[state=active]:bg-cyan-600 space-font">
                    ⚙️ Parameters
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="content" className="mt-6 space-y-6">
                  <div>
                    <Label className="text-purple-200 space-font mb-2 block">Mission Title</Label>
                    <Input
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Enter an epic mission title..."
                      className="bg-purple-900/30 border-cyan-500/30 text-purple-100 space-font"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <Label className="text-purple-200 space-font">Mission Logs</Label>
                      <div className="flex gap-2">
                        <Button size="sm" onClick={() => addBlock('text')} className="bg-blue-600 hover:bg-blue-700 space-font">
                          📝 Log Entry
                        </Button>
                        <Button size="sm" onClick={() => addBlock('quiz')} className="bg-green-600 hover:bg-green-700 space-font">
                          🧠 Quiz
                        </Button>
                        <Button size="sm" onClick={() => addBlock('flashcards')} className="bg-red-600 hover:bg-red-700 space-font">
                          💫 Flashcards
                        </Button>
                      </div>
                    </div>

                    {blocks.map((block, index) => (
                      <Card key={block.id} className="mb-4 bg-purple-900/20 border-purple-600">
                        <CardHeader className="pb-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Badge className="bg-cyan-600 text-white space-font">
                                {block.type}
                              </Badge>
                              <span className="text-purple-200 space-font text-sm">Block {index + 1}</span>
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
                      <div className="text-center py-12 border-2 border-dashed border-purple-600 rounded-lg">
                        <p className="text-purple-300 space-font mb-4">No mission logs yet</p>
                        <Button onClick={() => addBlock('text')} className="bg-cyan-600 hover:bg-cyan-700 space-font">
                          <Plus className="w-4 h-4 mr-2" />
                          Add Your First Log
                        </Button>
                      </div>
                    )}
                  </div>
                </TabsContent>

                <TabsContent value="objectives" className="mt-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-cyan-400 space-font">Mission Objectives</h3>
                      <Button size="sm" onClick={addMissionObjective} className="bg-cyan-600 hover:bg-cyan-700 space-font">
                        <Plus className="w-4 h-4 mr-2" />
                        Add Objective
                      </Button>
                    </div>

                    {missionObjectives.map((objective) => (
                      <Card key={objective.id} className="bg-purple-900/20 border-purple-600">
                        <CardContent className="pt-4">
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <Input
                              value={objective.description}
                              onChange={(e) => updateMissionObjective(objective.id, 'description', e.target.value)}
                              placeholder="Objective description..."
                              className="bg-purple-900/30 border-cyan-500/30 text-purple-100 space-font md:col-span-2"
                            />
                            <div className="flex gap-2">
                              <Input
                                type="number"
                                value={objective.stardustReward}
                                onChange={(e) => updateMissionObjective(objective.id, 'stardustReward', parseInt(e.target.value))}
                                placeholder="Stardust"
                                className="bg-purple-900/30 border-cyan-500/30 text-purple-100 space-font"
                              />
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => removeMissionObjective(objective.id)}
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
                  <div className="space-y-8">
                    <div className="text-center p-6 bg-gradient-to-br from-purple-900/60 via-blue-900/40 to-cyan-900/60 border-2 border-cyan-400/30 rounded-xl relative overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-cyan-400/10 to-transparent animate-pulse"></div>
                      <div className="relative z-10">
                        <h3 className="text-cyan-300 space-font text-2xl font-bold mb-3">🌌 Galactic Content Forge</h3>
                        <p className="text-blue-200 space-font text-base">
                          Deploy AI systems to forge educational materials across the cosmic frontier
                        </p>
                      </div>
                    </div>
                    
                    <TooltipProvider>
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <Card className="bg-gradient-to-br from-purple-900/40 to-blue-900/40 border-2 border-purple-500/30">
                          <CardHeader className="pb-3">
                            <div className="flex items-center gap-2">
                              <h4 className="text-purple-300 space-font font-bold text-lg">🛸 Mission Brief</h4>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <HelpCircle className="w-4 h-4 text-purple-400/60 hover:text-purple-300 cursor-help" />
                                </TooltipTrigger>
                                <TooltipContent className="bg-purple-900 border-purple-500/30 text-purple-100 space-font max-w-xs">
                                  <p>Describe your space exploration topic. Examples:</p>
                                  <ul className="mt-2 space-y-1 text-xs">
                                    <li>• "Solar system formation and evolution"</li>
                                    <li>• "Exoplanet detection methods"</li>
                                    <li>• "Stellar lifecycle and supernovas"</li>
                                    <li>• "Space travel physics and propulsion"</li>
                                  </ul>
                                </TooltipContent>
                              </Tooltip>
                            </div>
                          </CardHeader>
                          <CardContent>
                            <Textarea
                              placeholder="Describe your space exploration mission objectives and learning goals..."
                              className="bg-purple-950/50 border-purple-400/40 text-purple-100 space-font min-h-[120px] resize-none"
                              value={galaxyMissionBrief}
                              onChange={(e) => setGalaxyMissionBrief(e.target.value)}
                            />
                          </CardContent>
                        </Card>

                        <Card className="bg-gradient-to-br from-blue-900/40 to-cyan-900/40 border-2 border-cyan-500/30">
                          <CardHeader className="pb-3">
                            <div className="flex items-center gap-2">
                              <h4 className="text-cyan-300 space-font font-bold text-lg">🎯 Content Parameters</h4>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <HelpCircle className="w-4 h-4 text-cyan-400/60 hover:text-cyan-300 cursor-help" />
                                </TooltipTrigger>
                                <TooltipContent className="bg-blue-900 border-cyan-500/30 text-cyan-100 space-font max-w-xs">
                                  <p>Configure your mission parameters:</p>
                                  <ul className="mt-2 space-y-1 text-xs">
                                    <li>• <strong>Format:</strong> Choose content type for your mission</li>
                                    <li>• <strong>Scale:</strong> Determine mission scope and complexity</li>
                                    <li>• Larger scales provide more comprehensive coverage</li>
                                  </ul>
                                </TooltipContent>
                              </Tooltip>
                            </div>
                          </CardHeader>
                          <CardContent className="space-y-4">
                            <div>
                              <div className="flex items-center gap-2 mb-2">
                                <Label className="text-cyan-200 space-font text-sm font-medium">
                                  📡 Content Format
                                </Label>
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <HelpCircle className="w-3 h-3 text-cyan-400/60 hover:text-cyan-300 cursor-help" />
                                  </TooltipTrigger>
                                  <TooltipContent className="bg-blue-900 border-cyan-500/30 text-cyan-100 space-font max-w-xs">
                                    <p>Mission data formats:</p>
                                    <ul className="mt-2 space-y-1 text-xs">
                                      <li>• <strong>Data Transmission:</strong> Detailed mission reports</li>
                                      <li>• <strong>Knowledge Probe:</strong> Interactive assessment missions</li>
                                      <li>• <strong>Memory Banks:</strong> Quick-access information modules</li>
                                    </ul>
                                  </TooltipContent>
                                </Tooltip>
                              </div>
                            <div className="grid grid-cols-1 gap-2">
                              {['text', 'quiz', 'flashcards'].map((type) => (
                                <button
                                  key={type}
                                  onClick={() => setGalaxyContentFormat(type)}
                                  className={`p-3 rounded-lg border-2 transition-all space-font text-sm font-medium ${
                                    galaxyContentFormat === type
                                      ? 'bg-cyan-600/30 border-cyan-400 text-cyan-100'
                                      : 'bg-blue-950/30 border-blue-600/30 text-blue-200 hover:border-blue-500/50'
                                  }`}
                                >
                                  {type === 'text' && '📋 Data Transmission (Text Content)'}
                                  {type === 'quiz' && '🔍 Knowledge Probe (Quiz Questions)'}
                                  {type === 'flashcards' && '💫 Memory Banks (Flashcards)'}
                                </button>
                              ))}
                            </div>
                          </div>

                          <div>
                            <Label className="text-cyan-200 space-font text-sm font-medium mb-2 block">
                              ⚡ Content Scale
                            </Label>
                            <Select value={galaxyContentScale} onValueChange={setGalaxyContentScale}>
                              <SelectTrigger className="bg-blue-950/50 border-cyan-400/40 text-cyan-100 space-font">
                                <SelectValue placeholder="Select mission scale" />
                              </SelectTrigger>
                              <SelectContent className="bg-blue-900 border-cyan-500/30">
                                {galaxyContentFormat === 'text' ? (
                                  <>
                                    <SelectItem value="brief" className="text-cyan-100 space-font">Brief Transmission (2-3 blocks)</SelectItem>
                                    <SelectItem value="standard" className="text-cyan-100 space-font">Standard Report (4-6 blocks)</SelectItem>
                                    <SelectItem value="comprehensive" className="text-cyan-100 space-font">Deep Space Analysis (7+ blocks)</SelectItem>
                                  </>
                                ) : (
                                  <>
                                    <SelectItem value="3" className="text-cyan-100 space-font">Small Squadron (3 {galaxyContentFormat === 'quiz' ? 'probes' : 'banks'})</SelectItem>
                                    <SelectItem value="5" className="text-cyan-100 space-font">Standard Fleet (5 {galaxyContentFormat === 'quiz' ? 'probes' : 'banks'})</SelectItem>
                                    <SelectItem value="10" className="text-cyan-100 space-font">Battle Group (10 {galaxyContentFormat === 'quiz' ? 'probes' : 'banks'})</SelectItem>
                                    <SelectItem value="15" className="text-cyan-100 space-font">Armada (15 {galaxyContentFormat === 'quiz' ? 'probes' : 'banks'})</SelectItem>
                                  </>
                                )}
                              </SelectContent>
                            </Select>
                          </div>
                        </CardContent>
                      </Card>
                    </div>

                    <div className="text-center">
                      <Button 
                        onClick={forgeGalacticContent}
                        disabled={!galaxyMissionBrief || !galaxyContentFormat || !galaxyContentScale || isForging}
                        className="px-8 py-4 bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-600 hover:from-purple-700 hover:via-blue-700 hover:to-cyan-700 text-white space-font font-bold text-lg rounded-xl border-2 border-cyan-400/50 shadow-lg hover:shadow-cyan-400/25 transition-all"
                      >
                        {isForging ? (
                          <>
                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                            Forging Content in Deep Space...
                          </>
                        ) : (
                          <>🌌 Launch Content Forge</>
                        )}
                      </Button>
                    </div>

                    {showGalaxyPreview && forgedContent && (
                      <div className="mt-8 p-6 bg-gradient-to-br from-purple-900/40 to-cyan-900/40 border-2 border-cyan-400/30 rounded-xl">
                        <h4 className="text-cyan-300 space-font font-bold text-xl mb-4">Content Forge Output</h4>
                        <div className="bg-blue-950/50 p-4 rounded-lg border border-cyan-400/20 mb-6">
                          <pre className="text-cyan-100 space-font text-sm whitespace-pre-wrap">
                            {JSON.stringify(forgedContent.content, null, 2)}
                          </pre>
                        </div>
                        <div className="flex gap-4 justify-center">
                          <Button 
                            onClick={() => {
                              let formattedContent = forgedContent.content;
                              
                              // Format content based on type
                              if (forgedContent.type === 'text') {
                                formattedContent = { 
                                  text: typeof forgedContent.content === 'string' 
                                    ? forgedContent.content 
                                    : JSON.stringify(forgedContent.content)
                                };
                              } else if (forgedContent.type === 'flashcards') {
                                formattedContent = {
                                  title: 'AI Generated Flashcards',
                                  cards: forgedContent.content.cards || forgedContent.content
                                };
                              } else if (forgedContent.type === 'quiz') {
                                formattedContent = forgedContent.content[0] || forgedContent.content;
                              }
                              
                              const newBlock: LessonBlock = {
                                id: Date.now().toString(),
                                type: forgedContent.type as LessonBlock['type'],
                                content: formattedContent
                              };
                              setBlocks([...blocks, newBlock]);
                              setShowGalaxyPreview(false);
                              setForgedContent(null);
                              setGalaxyMissionBrief('');
                              setGalaxyContentFormat('');
                              setGalaxyContentScale('');
                              toast({
                                title: "Content Deployed",
                                description: "Content has been deployed to your mission.",
                              });
                            }}
                            className="px-6 py-3 bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-700 hover:to-cyan-700 text-white space-font font-bold rounded-lg border border-cyan-400/50"
                          >
                            Deploy to Mission
                          </Button>
                          <Button 
                            onClick={() => {
                              setShowGalaxyPreview(false);
                              setForgedContent(null);
                            }}
                            className="px-6 py-3 bg-gradient-to-r from-red-600 to-purple-600 hover:from-red-700 hover:to-purple-700 text-white space-font font-bold rounded-lg border border-purple-400/50"
                          >
                            Abort Mission
                          </Button>
                        </div>
                      </div>
                    )}
                      </div>
                    </TooltipProvider>
                  </div>
                </TabsContent>

                <TabsContent value="settings" className="mt-6">
                  <div className="space-y-6">
                    <h3 className="text-cyan-400 space-font">Advanced Mission Parameters</h3>
                    <p className="text-purple-300 text-sm space-font">
                      Additional space mission settings would go here (difficulty, prerequisites, etc.)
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
              className="bg-cyan-600 hover:bg-cyan-700 text-white space-font px-8 py-3"
            >
              {isSubmitting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
                  Launching Mission...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Save Mission
                </>
              )}
            </Button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}