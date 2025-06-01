import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Sparkles, Wand2, Brain, Loader2, Copy, RefreshCw } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';

interface AIContentGeneratorProps {
  theme: 'pixel-rpg' | 'galaxy' | 'dna' | 'standard';
  onContentGenerated: (content: any) => void;
  context?: {
    courseTitle?: string;
    lessonTitle?: string;
    selectedStructure?: string; // biome, star system, gene sequence
  };
}

interface GeneratedContent {
  title: string;
  description: string;
  objectives: string[];
  blocks: any[];
  estimatedTime: string;
}

const contentTypes = {
  'pixel-rpg': {
    structures: ['forest', 'caverns', 'mountains', 'castle', 'skylands', 'swamp'],
    templates: [
      { id: 'quest-introduction', name: 'Quest Introduction', description: 'Introduce new concepts as epic adventures' },
      { id: 'skill-challenge', name: 'Skill Challenge', description: 'Practice problems as heroic trials' },
      { id: 'boss-battle', name: 'Boss Battle', description: 'Major assessments as epic confrontations' },
      { id: 'treasure-hunt', name: 'Treasure Hunt', description: 'Discovery-based learning activities' }
    ]
  },
  'galaxy': {
    structures: ['sol', 'alpha-centauri', 'kepler', 'trappist', 'andromeda', 'nebula'],
    templates: [
      { id: 'space-mission', name: 'Space Mission', description: 'Explore concepts through cosmic journeys' },
      { id: 'planetary-scan', name: 'Planetary Scan', description: 'Analyze and investigate topics' },
      { id: 'stellar-experiment', name: 'Stellar Experiment', description: 'Hands-on research activities' },
      { id: 'galaxy-discovery', name: 'Galaxy Discovery', description: 'Major breakthrough moments' }
    ]
  },
  'dna': {
    structures: ['helix-alpha', 'beta-sheet', 'enzyme-complex', 'genome-wide', 'molecular-machine', 'transcription-hub'],
    templates: [
      { id: 'molecular-analysis', name: 'Molecular Analysis', description: 'Break down complex concepts systematically' },
      { id: 'biochemical-reaction', name: 'Biochemical Reaction', description: 'Process-oriented learning sequences' },
      { id: 'gene-sequencing', name: 'Gene Sequencing', description: 'Step-by-step skill building' },
      { id: 'lab-experiment', name: 'Lab Experiment', description: 'Practical application activities' }
    ]
  },
  'standard': {
    structures: ['linear', 'branching', 'modular', 'spiral'],
    templates: [
      { id: 'introduction', name: 'Introduction', description: 'Traditional concept introduction' },
      { id: 'practice', name: 'Practice', description: 'Skill reinforcement activities' },
      { id: 'assessment', name: 'Assessment', description: 'Knowledge evaluation' },
      { id: 'application', name: 'Application', description: 'Real-world application scenarios' }
    ]
  }
};

export default function AIContentGenerator({ 
  theme, 
  onContentGenerated, 
  context = {} 
}: AIContentGeneratorProps) {
  const { toast } = useToast();
  const [isGenerating, setIsGenerating] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState('');
  const [selectedStructure, setSelectedStructure] = useState(context.selectedStructure || '');
  const [difficulty, setDifficulty] = useState('intermediate');
  const [duration, setDuration] = useState('15');
  const [generatedContent, setGeneratedContent] = useState<GeneratedContent | null>(null);

  const themeConfig = contentTypes[theme];

  const generateContent = async () => {
    if (!prompt.trim()) {
      toast({
        title: "Content Topic Required",
        description: "Please enter a topic or concept to generate content for.",
        variant: "destructive",
      });
      return;
    }

    setIsGenerating(true);

    try {
      const requestBody = {
        prompt: buildPrompt(),
        contentType: 'lesson',
        options: {
          theme,
          template: selectedTemplate,
          structure: selectedStructure,
          difficulty,
          duration: parseInt(duration),
          context
        }
      };

      const response = await apiRequest('POST', '/api/ai/generate-content', requestBody);
      const content = await response.json();

      setGeneratedContent(content);

      toast({
        title: "Content Generated",
        description: `${getThemeLabel()} content has been generated successfully.`,
      });
    } catch (error) {
      toast({
        title: "Generation Failed",
        description: "Failed to generate content. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const buildPrompt = () => {
    const themeContext = getThemeContext();
    const templateInfo = themeConfig.templates.find(t => t.id === selectedTemplate);
    
    return `Create a ${theme} themed lesson about "${prompt}".
    
Theme Context: ${themeContext}
Template: ${templateInfo?.name} - ${templateInfo?.description}
Structure: ${selectedStructure}
Difficulty: ${difficulty}
Duration: ${duration} minutes
Course: ${context.courseTitle || 'Untitled Course'}

Please generate:
1. An engaging lesson title
2. A compelling description
3. 3-5 learning objectives
4. Structured lesson blocks with activities
5. Assessment opportunities

Make the content immersive and aligned with the ${theme} theme.`;
  };

  const getThemeContext = () => {
    switch (theme) {
      case 'pixel-rpg':
        return 'Fantasy RPG adventure with heroes, quests, XP rewards, and magical elements';
      case 'galaxy':
        return 'Space exploration with missions, star systems, cosmic discoveries, and scientific research';
      case 'dna':
        return 'Molecular biology research with lab experiments, gene analysis, and scientific discovery';
      default:
        return 'Traditional educational format with clear objectives and structured learning';
    }
  };

  const getThemeLabel = () => {
    switch (theme) {
      case 'pixel-rpg': return 'Quest';
      case 'galaxy': return 'Mission';
      case 'dna': return 'Experiment';
      default: return 'Lesson';
    }
  };

  const getThemeIcon = () => {
    switch (theme) {
      case 'pixel-rpg': return '⚔️';
      case 'galaxy': return '🚀';
      case 'dna': return '🧬';
      default: return '📚';
    }
  };

  const useGeneratedContent = () => {
    if (generatedContent) {
      onContentGenerated(generatedContent);
      toast({
        title: "Content Applied",
        description: "The generated content has been applied to your lesson.",
      });
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied",
      description: "Content copied to clipboard.",
    });
  };

  return (
    <Card className={`${
      theme === 'pixel-rpg' ? 'bg-black/60 border-amber-500/30' :
      theme === 'galaxy' ? 'bg-black/40 border-cyan-500/30' :
      theme === 'dna' ? 'bg-black/40 border-emerald-500/30' :
      'bg-white border-gray-200'
    } backdrop-blur-sm`}>
      <CardHeader>
        <CardTitle className={`flex items-center gap-2 ${
          theme === 'pixel-rpg' ? 'text-amber-400 pixel-font' :
          theme === 'galaxy' ? 'text-cyan-400 space-font' :
          theme === 'dna' ? 'text-emerald-400 bio-font' :
          'text-gray-900'
        }`}>
          <Sparkles className="w-5 h-5" />
          {getThemeIcon()} AI {getThemeLabel()} Generator
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Input Section */}
        <div className="space-y-4">
          <div>
            <Label className={`${
              theme === 'pixel-rpg' ? 'text-amber-300 pixel-font' :
              theme === 'galaxy' ? 'text-cyan-300 space-font' :
              theme === 'dna' ? 'text-emerald-300 bio-font' :
              'text-gray-700'
            }`}>
              {getThemeLabel()} Topic
            </Label>
            <Input
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={`Enter the topic for your ${theme} ${getThemeLabel().toLowerCase()}...`}
              className={`${
                theme === 'pixel-rpg' ? 'bg-gray-800/50 border-amber-500/30 text-gray-100 pixel-font' :
                theme === 'galaxy' ? 'bg-purple-900/30 border-cyan-500/30 text-purple-100 space-font' :
                theme === 'dna' ? 'bg-teal-900/30 border-emerald-500/30 text-teal-100 bio-font' :
                'bg-white border-gray-300 text-gray-900'
              }`}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label className={`${
                theme === 'pixel-rpg' ? 'text-amber-300 pixel-font' :
                theme === 'galaxy' ? 'text-cyan-300 space-font' :
                theme === 'dna' ? 'text-emerald-300 bio-font' :
                'text-gray-700'
              }`}>
                Template Type
              </Label>
              <Select value={selectedTemplate} onValueChange={setSelectedTemplate}>
                <SelectTrigger className={`${
                  theme === 'pixel-rpg' ? 'bg-gray-800/50 border-amber-500/30 text-gray-100' :
                  theme === 'galaxy' ? 'bg-purple-900/30 border-cyan-500/30 text-purple-100' :
                  theme === 'dna' ? 'bg-teal-900/30 border-emerald-500/30 text-teal-100' :
                  'bg-white border-gray-300 text-gray-900'
                }`}>
                  <SelectValue placeholder="Choose template" />
                </SelectTrigger>
                <SelectContent>
                  {themeConfig.templates.map((template) => (
                    <SelectItem key={template.id} value={template.id}>
                      {template.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className={`${
                theme === 'pixel-rpg' ? 'text-amber-300 pixel-font' :
                theme === 'galaxy' ? 'text-cyan-300 space-font' :
                theme === 'dna' ? 'text-emerald-300 bio-font' :
                'text-gray-700'
              }`}>
                Structure
              </Label>
              <Select value={selectedStructure} onValueChange={setSelectedStructure}>
                <SelectTrigger className={`${
                  theme === 'pixel-rpg' ? 'bg-gray-800/50 border-amber-500/30 text-gray-100' :
                  theme === 'galaxy' ? 'bg-purple-900/30 border-cyan-500/30 text-purple-100' :
                  theme === 'dna' ? 'bg-teal-900/30 border-emerald-500/30 text-teal-100' :
                  'bg-white border-gray-300 text-gray-900'
                }`}>
                  <SelectValue placeholder="Choose structure" />
                </SelectTrigger>
                <SelectContent>
                  {themeConfig.structures.map((structure) => (
                    <SelectItem key={structure} value={structure}>
                      {structure.charAt(0).toUpperCase() + structure.slice(1).replace('-', ' ')}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label className={`${
                theme === 'pixel-rpg' ? 'text-amber-300 pixel-font' :
                theme === 'galaxy' ? 'text-cyan-300 space-font' :
                theme === 'dna' ? 'text-emerald-300 bio-font' :
                'text-gray-700'
              }`}>
                Difficulty
              </Label>
              <Select value={difficulty} onValueChange={setDifficulty}>
                <SelectTrigger className={`${
                  theme === 'pixel-rpg' ? 'bg-gray-800/50 border-amber-500/30 text-gray-100' :
                  theme === 'galaxy' ? 'bg-purple-900/30 border-cyan-500/30 text-purple-100' :
                  theme === 'dna' ? 'bg-teal-900/30 border-emerald-500/30 text-teal-100' :
                  'bg-white border-gray-300 text-gray-900'
                }`}>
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
              <Label className={`${
                theme === 'pixel-rpg' ? 'text-amber-300 pixel-font' :
                theme === 'galaxy' ? 'text-cyan-300 space-font' :
                theme === 'dna' ? 'text-emerald-300 bio-font' :
                'text-gray-700'
              }`}>
                Duration (minutes)
              </Label>
              <Input
                type="number"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                min="5"
                max="120"
                className={`${
                  theme === 'pixel-rpg' ? 'bg-gray-800/50 border-amber-500/30 text-gray-100 pixel-font' :
                  theme === 'galaxy' ? 'bg-purple-900/30 border-cyan-500/30 text-purple-100 space-font' :
                  theme === 'dna' ? 'bg-teal-900/30 border-emerald-500/30 text-teal-100 bio-font' :
                  'bg-white border-gray-300 text-gray-900'
                }`}
              />
            </div>
          </div>

          <Button
            onClick={generateContent}
            disabled={isGenerating || !prompt.trim()}
            className={`w-full ${
              theme === 'pixel-rpg' ? 'bg-amber-600 hover:bg-amber-700 pixel-font' :
              theme === 'galaxy' ? 'bg-cyan-600 hover:bg-cyan-700 space-font' :
              theme === 'dna' ? 'bg-emerald-600 hover:bg-emerald-700 bio-font' :
              'bg-blue-600 hover:bg-blue-700'
            } text-white`}
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Generating {getThemeLabel()}...
              </>
            ) : (
              <>
                <Wand2 className="w-4 h-4 mr-2" />
                Generate {getThemeLabel()}
              </>
            )}
          </Button>
        </div>

        {/* Generated Content Display */}
        {generatedContent && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className={`text-lg font-bold ${
                theme === 'pixel-rpg' ? 'text-amber-400 pixel-font' :
                theme === 'galaxy' ? 'text-cyan-400 space-font' :
                theme === 'dna' ? 'text-emerald-400 bio-font' :
                'text-gray-900'
              }`}>
                Generated {getThemeLabel()}
              </h3>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => copyToClipboard(JSON.stringify(generatedContent, null, 2))}
                  className={`${
                    theme === 'pixel-rpg' ? 'border-amber-500/50 text-amber-400' :
                    theme === 'galaxy' ? 'border-cyan-500/50 text-cyan-400' :
                    theme === 'dna' ? 'border-emerald-500/50 text-emerald-400' :
                    'border-gray-300 text-gray-600'
                  }`}
                >
                  <Copy className="w-4 h-4" />
                </Button>
                <Button
                  size="sm"
                  onClick={generateContent}
                  disabled={isGenerating}
                  className={`${
                    theme === 'pixel-rpg' ? 'bg-amber-600 hover:bg-amber-700' :
                    theme === 'galaxy' ? 'bg-cyan-600 hover:bg-cyan-700' :
                    theme === 'dna' ? 'bg-emerald-600 hover:bg-emerald-700' :
                    'bg-blue-600 hover:bg-blue-700'
                  }`}
                >
                  <RefreshCw className="w-4 h-4" />
                </Button>
              </div>
            </div>

            <Card className={`${
              theme === 'pixel-rpg' ? 'bg-gray-800/30 border-amber-500/30' :
              theme === 'galaxy' ? 'bg-purple-900/20 border-cyan-500/30' :
              theme === 'dna' ? 'bg-teal-900/20 border-emerald-500/30' :
              'bg-gray-50 border-gray-200'
            }`}>
              <CardContent className="pt-4">
                <h4 className={`font-bold text-lg mb-2 ${
                  theme === 'pixel-rpg' ? 'text-amber-300 pixel-font' :
                  theme === 'galaxy' ? 'text-cyan-300 space-font' :
                  theme === 'dna' ? 'text-emerald-300 bio-font' :
                  'text-gray-900'
                }`}>
                  {generatedContent.title}
                </h4>
                <p className={`mb-4 ${
                  theme === 'pixel-rpg' ? 'text-gray-300 pixel-font' :
                  theme === 'galaxy' ? 'text-purple-200 space-font' :
                  theme === 'dna' ? 'text-teal-200 bio-font' :
                  'text-gray-700'
                }`}>
                  {generatedContent.description}
                </p>
                
                <div className="mb-4">
                  <h5 className={`font-semibold mb-2 ${
                    theme === 'pixel-rpg' ? 'text-amber-400 pixel-font' :
                    theme === 'galaxy' ? 'text-cyan-400 space-font' :
                    theme === 'dna' ? 'text-emerald-400 bio-font' :
                    'text-gray-800'
                  }`}>
                    Learning Objectives:
                  </h5>
                  <ul className={`list-disc list-inside space-y-1 ${
                    theme === 'pixel-rpg' ? 'text-gray-300 pixel-font' :
                    theme === 'galaxy' ? 'text-purple-200 space-font' :
                    theme === 'dna' ? 'text-teal-200 bio-font' :
                    'text-gray-700'
                  }`}>
                    {generatedContent.objectives.map((objective, index) => (
                      <li key={index}>{objective}</li>
                    ))}
                  </ul>
                </div>

                <div className="flex items-center gap-4 mb-4">
                  <Badge variant="outline" className={`${
                    theme === 'pixel-rpg' ? 'border-amber-400/50 text-amber-400' :
                    theme === 'galaxy' ? 'border-cyan-400/50 text-cyan-400' :
                    theme === 'dna' ? 'border-emerald-400/50 text-emerald-400' :
                    'border-gray-400 text-gray-600'
                  }`}>
                    {generatedContent.estimatedTime}
                  </Badge>
                  <Badge variant="outline" className={`${
                    theme === 'pixel-rpg' ? 'border-amber-400/50 text-amber-400' :
                    theme === 'galaxy' ? 'border-cyan-400/50 text-cyan-400' :
                    theme === 'dna' ? 'border-emerald-400/50 text-emerald-400' :
                    'border-gray-400 text-gray-600'
                  }`}>
                    {generatedContent.blocks.length} Activities
                  </Badge>
                </div>

                <Button
                  onClick={useGeneratedContent}
                  className={`w-full ${
                    theme === 'pixel-rpg' ? 'bg-amber-600 hover:bg-amber-700 pixel-font' :
                    theme === 'galaxy' ? 'bg-cyan-600 hover:bg-cyan-700 space-font' :
                    theme === 'dna' ? 'bg-emerald-600 hover:bg-emerald-700 bio-font' :
                    'bg-blue-600 hover:bg-blue-700'
                  } text-white`}
                >
                  <Brain className="w-4 h-4 mr-2" />
                  Use This {getThemeLabel()}
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </CardContent>
    </Card>
  );
}