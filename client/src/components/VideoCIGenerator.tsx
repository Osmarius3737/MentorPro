import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { 
  Video, 
  Play, 
  Wand2, 
  Clock, 
  Globe, 
  User,
  Settings,
  Sparkles,
  AlertCircle,
  CheckCircle,
  Loader2
} from 'lucide-react';

interface VideoCIGeneratorProps {
  onGenerate: (videoData: any) => void;
  isGenerating: boolean;
}

export const VideoCIGenerator: React.FC<VideoCIGeneratorProps> = ({ onGenerate, isGenerating }) => {
  const [language, setLanguage] = useState('English');
  const [scenario, setScenario] = useState('');
  const [duration, setDuration] = useState('90s');
  const [cefrLevel, setCefrLevel] = useState('A2');
  const [avatarStyle, setAvatarStyle] = useState('realistic');
  const [sceneSettings, setSceneSettings] = useState('Modern classroom');
  const [grammarFocus, setGrammarFocus] = useState('');
  const [vocabularyLevel, setVocabularyLevel] = useState('intermediate');
  const [culturalContext, setCulturalContext] = useState('');
  const [topic, setTopic] = useState('');
  
  const { toast } = useToast();

  const languages = [
    'English', 'Spanish', 'French', 'German', 'Italian', 
    'Portuguese', 'Polish', 'Russian', 'Chinese', 'Japanese', 'Korean', 'Arabic'
  ];

  const cefrLevels = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
  const durations = ['30s', '60s', '90s', '2min', '3min'];
  const avatarStyles = ['realistic', 'cartoon', 'minimalist', 'professional'];
  const sceneOptions = [
    'Modern classroom', 'Cozy cafe', 'Home kitchen', 'Office space', 
    'Library', 'Park', 'Shopping mall', 'Restaurant', 'Hotel lobby'
  ];
  const vocabularyLevels = ['basic', 'intermediate', 'advanced'];

  const handleGenerate = async () => {
    if (!topic || !scenario) {
      toast({
        title: "Missing Information",
        description: "Please provide a topic and scenario for the video",
        variant: "destructive"
      });
      return;
    }

    try {
      const response = await fetch('/api/ai/generate-video', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          language,
          scenario,
          duration,
          cefrLevel,
          avatarStyle,
          sceneSettings,
          grammarFocus,
          vocabularyLevel,
          culturalContext,
          topic
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate video');
      }

      const data = await response.json();
      onGenerate(data);
      
      toast({
        title: "Video Generation Started",
        description: "Your AI video is being created with Luma Labs. This may take a few minutes.",
      });
    } catch (error: any) {
      console.error('Video generation error:', error);
      toast({
        title: "Generation Failed",
        description: error.message || "Failed to generate video. Please try again.",
        variant: "destructive"
      });
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Video className="w-5 h-5 text-emerald-600" />
          Video CI Generator
        </CardTitle>
        <p className="text-sm text-gray-600">
          Generate AI-powered Comprehensible Input videos with Luma Labs
        </p>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Basic Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium text-gray-700 mb-2 block">
              Topic
            </label>
            <Input
              placeholder="e.g., Daily routines, Food ordering, Greetings"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
            />
          </div>
          
          <div>
            <label className="text-sm font-medium text-gray-700 mb-2 block">
              Language
            </label>
            <Select value={language} onValueChange={setLanguage}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {languages.map(lang => (
                  <SelectItem key={lang} value={lang}>{lang}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Scenario */}
        <div>
          <label className="text-sm font-medium text-gray-700 mb-2 block">
            Scenario Description
          </label>
          <Textarea
            placeholder="Describe the situation and context for the video..."
            value={scenario}
            onChange={(e) => setScenario(e.target.value)}
            rows={3}
          />
        </div>

        {/* Video Settings */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="text-sm font-medium text-gray-700 mb-2 block">
              Duration
            </label>
            <Select value={duration} onValueChange={setDuration}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {durations.map(dur => (
                  <SelectItem key={dur} value={dur}>{dur}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <div>
            <label className="text-sm font-medium text-gray-700 mb-2 block">
              CEFR Level
            </label>
            <Select value={cefrLevel} onValueChange={setCefrLevel}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {cefrLevels.map(level => (
                  <SelectItem key={level} value={level}>{level}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <div>
            <label className="text-sm font-medium text-gray-700 mb-2 block">
              Avatar Style
            </label>
            <Select value={avatarStyle} onValueChange={setAvatarStyle}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {avatarStyles.map(style => (
                  <SelectItem key={style} value={style}>{style}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Advanced Settings */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium text-gray-700 mb-2 block">
              Scene Setting
            </label>
            <Select value={sceneSettings} onValueChange={setSceneSettings}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {sceneOptions.map(scene => (
                  <SelectItem key={scene} value={scene}>{scene}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <div>
            <label className="text-sm font-medium text-gray-700 mb-2 block">
              Vocabulary Level
            </label>
            <Select value={vocabularyLevel} onValueChange={setVocabularyLevel}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {vocabularyLevels.map(level => (
                  <SelectItem key={level} value={level}>{level}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Optional Fields */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium text-gray-700 mb-2 block">
              Grammar Focus (Optional)
            </label>
            <Input
              placeholder="e.g., Present tense, Past simple"
              value={grammarFocus}
              onChange={(e) => setGrammarFocus(e.target.value)}
            />
          </div>
          
          <div>
            <label className="text-sm font-medium text-gray-700 mb-2 block">
              Cultural Context (Optional)
            </label>
            <Input
              placeholder="e.g., American business culture"
              value={culturalContext}
              onChange={(e) => setCulturalContext(e.target.value)}
            />
          </div>
        </div>

        {/* Generate Button */}
        <div className="flex justify-center pt-4">
          <Button
            onClick={handleGenerate}
            disabled={isGenerating || !topic || !scenario}
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-8"
            size="lg"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Generating Video...
              </>
            ) : (
              <>
                <Wand2 className="w-4 h-4 mr-2" />
                Generate Video CI
              </>
            )}
          </Button>
        </div>

        {/* Info */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start gap-2">
            <Sparkles className="w-5 h-5 text-blue-600 mt-0.5" />
            <div>
              <h4 className="font-medium text-blue-900">AI Video Generation</h4>
              <p className="text-sm text-blue-700 mt-1">
                This system uses Luma Labs AI to create actual videos from your educational content. 
                Generation typically takes 2-5 minutes depending on complexity.
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};