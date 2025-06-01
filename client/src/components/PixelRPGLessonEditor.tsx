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
import { Save, ArrowLeft, Eye, Plus, Trash2, Sword, Star, Trophy, Zap } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { apiRequest, queryClient } from '@/lib/queryClient';

interface Lesson {
  id?: number;
  courseId: number;
  title: string;
  content: any;
  order: number;
  biome?: string;
}

interface PixelRPGLessonEditorProps {
  courseId: number;
  lesson?: Lesson;
  lessonOrder: number;
  onSave: () => void;
  onCancel: () => void;
}

interface QuestObjective {
  id: string;
  description: string;
  xpReward: number;
  type: 'knowledge' | 'quiz' | 'practice' | 'bonus';
}

interface LessonBlock {
  id: string;
  type: 'text' | 'image' | 'video' | 'quiz' | 'challenge' | 'reward';
  content: any;
}

const biomeOptions = [
  {
    id: 'forest',
    name: 'Forest of Foundations',
    description: 'Introduction and basic concepts',
    icon: '🌲',
    color: 'from-green-600 to-emerald-700'
  },
  {
    id: 'caverns',
    name: 'Caverns of Challenge',
    description: 'Intermediate concepts and problem-solving',
    icon: '🕳️',
    color: 'from-gray-600 to-slate-700'
  },
  {
    id: 'mountains',
    name: 'Peaks of Mastery',
    description: 'Advanced topics and expertise',
    icon: '⛰️',
    color: 'from-blue-600 to-indigo-700'
  },
  {
    id: 'castle',
    name: 'Citadel of Completion',
    description: 'Final assessments and mastery',
    icon: '🏰',
    color: 'from-purple-600 to-violet-700'
  },
  {
    id: 'skylands',
    name: 'Sky Islands of Theory',
    description: 'Theoretical and conceptual understanding',
    icon: '☁️',
    color: 'from-cyan-400 to-blue-600'
  },
  {
    id: 'swamp',
    name: 'Swamp of Common Mistakes',
    description: 'Error correction and misconceptions',
    icon: '🐸',
    color: 'from-yellow-700 to-green-700'
  }
];

const challengeTypes = [
  { id: 'knowledge', name: 'Knowledge Check', icon: '📚', xp: 50 },
  { id: 'quiz', name: 'Battle Quiz', icon: '⚔️', xp: 100 },
  { id: 'practice', name: 'Skill Practice', icon: '🛡️', xp: 75 },
  { id: 'boss', name: 'Boss Challenge', icon: '👑', xp: 200 }
];

export default function PixelRPGLessonEditor({ 
  courseId, 
  lesson, 
  lessonOrder, 
  onSave, 
  onCancel 
}: PixelRPGLessonEditorProps) {
  const { toast } = useToast();
  const [title, setTitle] = useState(lesson?.title || '');
  const [selectedBiome, setSelectedBiome] = useState(lesson?.biome || 'forest');
  const [blocks, setBlocks] = useState<LessonBlock[]>(
    lesson?.content?.blocks || []
  );
  const [questObjectives, setQuestObjectives] = useState<QuestObjective[]>([
    {
      id: '1',
      description: 'Complete the lesson content',
      xpReward: 100,
      type: 'knowledge'
    }
  ]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [activeTab, setActiveTab] = useState('content');

  const selectedBiomeData = biomeOptions.find(b => b.id === selectedBiome) || biomeOptions[0];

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
        return { text: 'Enter your lesson content here...' };
      case 'image':
        return { url: '', alt: '', caption: '' };
      case 'video':
        return { url: '', title: '' };
      case 'quiz':
        return {
          question: 'What did you learn?',
          options: ['Option A', 'Option B', 'Option C', 'Option D'],
          correctAnswer: 0,
          xpReward: 50
        };
      case 'challenge':
        return {
          title: 'Epic Challenge',
          description: 'Test your knowledge with this challenge',
          difficulty: 'medium',
          xpReward: 100,
          type: 'knowledge'
        };
      case 'reward':
        return {
          title: 'Achievement Unlocked!',
          description: 'You have mastered this concept',
          xpReward: 25,
          itemReward: 'Knowledge Crystal'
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

  const addQuestObjective = () => {
    const newObjective: QuestObjective = {
      id: Date.now().toString(),
      description: 'New objective',
      xpReward: 50,
      type: 'knowledge'
    };
    setQuestObjectives([...questObjectives, newObjective]);
  };

  const updateQuestObjective = (id: string, field: keyof QuestObjective, value: any) => {
    setQuestObjectives(objectives =>
      objectives.map(obj =>
        obj.id === id ? { ...obj, [field]: value } : obj
      )
    );
  };

  const removeQuestObjective = (id: string) => {
    if (questObjectives.length > 1) {
      setQuestObjectives(objectives => objectives.filter(obj => obj.id !== id));
    }
  };

  const handleSave = async () => {
    if (!title.trim()) {
      toast({
        title: "Title Required",
        description: "Please provide a title for the lesson.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const lessonData = {
        courseId,
        title,
        biome: selectedBiome,
        content: {
          blocks,
          questObjectives,
          rpgTheme: true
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
        title: "Success",
        description: `Lesson ${lesson ? 'updated' : 'created'} successfully.`,
      });

      onSave();
    } catch (error) {
      toast({
        title: "Error",
        description: `Failed to ${lesson ? 'update' : 'create'} lesson.`,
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
            className="bg-gray-800/50 border-amber-500/30 text-gray-100 pixel-font"
          />
        );

      case 'quiz':
        return (
          <div className="space-y-4">
            <Input
              value={block.content.question || ''}
              onChange={(e) => updateBlock(block.id, { ...block.content, question: e.target.value })}
              placeholder="Quiz question..."
              className="bg-gray-800/50 border-amber-500/30 text-gray-100 pixel-font"
            />
            {block.content.options?.map((option: string, index: number) => (
              <div key={index} className="flex items-center gap-2">
                <Input
                  value={option}
                  onChange={(e) => {
                    const newOptions = [...block.content.options];
                    newOptions[index] = e.target.value;
                    updateBlock(block.id, { ...block.content, options: newOptions });
                  }}
                  placeholder={`Option ${index + 1}`}
                  className="bg-gray-800/50 border-amber-500/30 text-gray-100 pixel-font"
                />
                <Badge variant="outline" className={`
                  ${index === block.content.correctAnswer ? 'border-green-500 text-green-400' : 'border-gray-500'}
                  cursor-pointer pixel-font
                `}
                onClick={() => updateBlock(block.id, { ...block.content, correctAnswer: index })}
                >
                  {index === block.content.correctAnswer ? '✓' : '○'}
                </Badge>
              </div>
            ))}
            <Input
              type="number"
              value={block.content.xpReward || 50}
              onChange={(e) => updateBlock(block.id, { ...block.content, xpReward: parseInt(e.target.value) })}
              placeholder="XP Reward"
              className="bg-gray-800/50 border-amber-500/30 text-gray-100 pixel-font w-32"
            />
          </div>
        );

      case 'challenge':
        return (
          <div className="space-y-4">
            <Input
              value={block.content.title || ''}
              onChange={(e) => updateBlock(block.id, { ...block.content, title: e.target.value })}
              placeholder="Challenge title..."
              className="bg-gray-800/50 border-amber-500/30 text-gray-100 pixel-font"
            />
            <Textarea
              value={block.content.description || ''}
              onChange={(e) => updateBlock(block.id, { ...block.content, description: e.target.value })}
              placeholder="Challenge description..."
              rows={3}
              className="bg-gray-800/50 border-amber-500/30 text-gray-100 pixel-font"
            />
            <div className="grid grid-cols-2 gap-4">
              <Select
                value={block.content.difficulty || 'medium'}
                onValueChange={(value) => updateBlock(block.id, { ...block.content, difficulty: value })}
              >
                <SelectTrigger className="bg-gray-800/50 border-amber-500/30 text-gray-100">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="easy">Easy</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="hard">Hard</SelectItem>
                  <SelectItem value="boss">Boss Level</SelectItem>
                </SelectContent>
              </Select>
              <Input
                type="number"
                value={block.content.xpReward || 100}
                onChange={(e) => updateBlock(block.id, { ...block.content, xpReward: parseInt(e.target.value) })}
                placeholder="XP Reward"
                className="bg-gray-800/50 border-amber-500/30 text-gray-100 pixel-font"
              />
            </div>
          </div>
        );

      default:
        return (
          <Input
            value={block.content.text || ''}
            onChange={(e) => updateBlock(block.id, { ...block.content, text: e.target.value })}
            placeholder="Enter content..."
            className="bg-gray-800/50 border-amber-500/30 text-gray-100 pixel-font"
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900">
      <div className="container mx-auto px-6 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-6xl mx-auto"
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-amber-400 pixel-font">
                {lesson ? '⚔️ Edit Quest' : '✨ Create New Quest'}
              </h1>
              <p className="text-gray-300 pixel-font mt-2">
                Design an epic learning adventure for brave heroes
              </p>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" onClick={onCancel} className="border-gray-600 text-gray-300 pixel-font">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Cancel
              </Button>
              <Button
                onClick={() => setPreviewMode(!previewMode)}
                variant="outline"
                className="border-blue-500/50 text-blue-400 pixel-font"
              >
                <Eye className="w-4 h-4 mr-2" />
                {previewMode ? 'Edit' : 'Preview'}
              </Button>
            </div>
          </div>

          {/* Biome Selection */}
          <Card className="mb-6 bg-black/60 border-amber-500/30 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-amber-400 pixel-font">🗺️ Choose Quest Location</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {biomeOptions.map((biome) => (
                  <motion.div
                    key={biome.id}
                    className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                      selectedBiome === biome.id
                        ? 'border-amber-400 bg-amber-900/20'
                        : 'border-gray-600 bg-gray-800/50 hover:border-gray-500'
                    }`}
                    onClick={() => setSelectedBiome(biome.id)}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{biome.icon}</span>
                      <div>
                        <h3 className="text-white pixel-font font-bold">{biome.name}</h3>
                        <p className="text-gray-400 text-xs pixel-font">{biome.description}</p>
                      </div>
                    </div>
                    {selectedBiome === biome.id && (
                      <div className="mt-2 text-amber-400 pixel-font text-xs">✓ Selected</div>
                    )}
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Main Editor */}
          <Card className="bg-black/60 border-amber-500/30 backdrop-blur-sm">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-amber-400 pixel-font">⚡ Quest Details</CardTitle>
                <div className={`px-3 py-1 rounded-full bg-gradient-to-r ${selectedBiomeData.color} text-white pixel-font text-sm`}>
                  {selectedBiomeData.icon} {selectedBiomeData.name}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="grid w-full grid-cols-3 bg-gray-800/50 border border-gray-700">
                  <TabsTrigger value="content" className="data-[state=active]:bg-amber-600 pixel-font">
                    📜 Content
                  </TabsTrigger>
                  <TabsTrigger value="objectives" className="data-[state=active]:bg-amber-600 pixel-font">
                    🎯 Objectives
                  </TabsTrigger>
                  <TabsTrigger value="settings" className="data-[state=active]:bg-amber-600 pixel-font">
                    ⚙️ Settings
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="content" className="mt-6 space-y-6">
                  <div>
                    <Label className="text-gray-300 pixel-font mb-2 block">Quest Title</Label>
                    <Input
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Enter an epic quest title..."
                      className="bg-gray-800/50 border-amber-500/30 text-gray-100 pixel-font"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <Label className="text-gray-300 pixel-font">Content Blocks</Label>
                      <div className="flex gap-2">
                        <Button size="sm" onClick={() => addBlock('text')} className="bg-blue-600 hover:bg-blue-700 pixel-font">
                          📝 Text
                        </Button>
                        <Button size="sm" onClick={() => addBlock('quiz')} className="bg-green-600 hover:bg-green-700 pixel-font">
                          ⚔️ Quiz
                        </Button>
                        <Button size="sm" onClick={() => addBlock('challenge')} className="bg-red-600 hover:bg-red-700 pixel-font">
                          👑 Challenge
                        </Button>
                      </div>
                    </div>

                    {blocks.map((block, index) => (
                      <Card key={block.id} className="mb-4 bg-gray-800/30 border-gray-600">
                        <CardHeader className="pb-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Badge className="bg-amber-600 text-white pixel-font">
                                {block.type}
                              </Badge>
                              <span className="text-gray-300 pixel-font text-sm">Block {index + 1}</span>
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
                      <div className="text-center py-12 border-2 border-dashed border-gray-600 rounded-lg">
                        <p className="text-gray-400 pixel-font mb-4">No content blocks yet</p>
                        <Button onClick={() => addBlock('text')} className="bg-amber-600 hover:bg-amber-700 pixel-font">
                          <Plus className="w-4 h-4 mr-2" />
                          Add Your First Block
                        </Button>
                      </div>
                    )}
                  </div>
                </TabsContent>

                <TabsContent value="objectives" className="mt-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-amber-400 pixel-font">Quest Objectives</h3>
                      <Button size="sm" onClick={addQuestObjective} className="bg-amber-600 hover:bg-amber-700 pixel-font">
                        <Plus className="w-4 h-4 mr-2" />
                        Add Objective
                      </Button>
                    </div>

                    {questObjectives.map((objective) => (
                      <Card key={objective.id} className="bg-gray-800/30 border-gray-600">
                        <CardContent className="pt-4">
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <Input
                              value={objective.description}
                              onChange={(e) => updateQuestObjective(objective.id, 'description', e.target.value)}
                              placeholder="Objective description..."
                              className="bg-gray-800/50 border-amber-500/30 text-gray-100 pixel-font md:col-span-2"
                            />
                            <div className="flex gap-2">
                              <Input
                                type="number"
                                value={objective.xpReward}
                                onChange={(e) => updateQuestObjective(objective.id, 'xpReward', parseInt(e.target.value))}
                                placeholder="XP"
                                className="bg-gray-800/50 border-amber-500/30 text-gray-100 pixel-font"
                              />
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => removeQuestObjective(objective.id)}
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
                    <h3 className="text-amber-400 pixel-font">Advanced Settings</h3>
                    <p className="text-gray-400 text-sm pixel-font">
                      Additional RPG settings would go here (difficulty scaling, prerequisites, etc.)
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
              className="bg-amber-600 hover:bg-amber-700 text-white pixel-font px-8 py-3"
            >
              {isSubmitting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
                  Saving Quest...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Save Quest
                </>
              )}
            </Button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}