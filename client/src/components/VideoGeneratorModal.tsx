import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { useToast } from '@/hooks/use-toast';
import { 
  Wand2, 
  Settings, 
  Video, 
  Clock, 
  User, 
  Globe, 
  Target, 
  BookOpen, 
  Volume2, 
  Sparkles,
  Loader2,
  X
} from 'lucide-react';

interface VideoGeneratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onVideoGenerated: (videoData: any) => void;
}

const LANGUAGES = [
  { value: 'english', label: 'English' },
  { value: 'spanish', label: 'Spanish' },
  { value: 'french', label: 'French' },
  { value: 'german', label: 'German' },
  { value: 'italian', label: 'Italian' },
  { value: 'portuguese', label: 'Portuguese' },
  { value: 'polish', label: 'Polish' },
  { value: 'russian', label: 'Russian' },
  { value: 'chinese', label: 'Chinese' },
  { value: 'japanese', label: 'Japanese' },
  { value: 'korean', label: 'Korean' },
  { value: 'arabic', label: 'Arabic' }
];

const CEFR_LEVELS = [
  { value: 'A1', label: 'A1 - Beginner' },
  { value: 'A2', label: 'A2 - Elementary' },
  { value: 'B1', label: 'B1 - Intermediate' },
  { value: 'B2', label: 'B2 - Upper Intermediate' },
  { value: 'C1', label: 'C1 - Advanced' },
  { value: 'C2', label: 'C2 - Proficient' }
];

const SCENE_CONTEXTS = [
  { value: 'kitchen', label: 'Kitchen' },
  { value: 'cafe', label: 'Café' },
  { value: 'office', label: 'Office' },
  { value: 'park', label: 'Park' },
  { value: 'school', label: 'School' },
  { value: 'store', label: 'Store' },
  { value: 'home', label: 'Home' },
  { value: 'restaurant', label: 'Restaurant' },
  { value: 'library', label: 'Library' },
  { value: 'gym', label: 'Gym' }
];

const AVATAR_STYLES = [
  { value: 'realistic', label: 'Realistic' },
  { value: 'cartoon', label: 'Cartoon' },
  { value: 'minimalist', label: 'Minimalist' },
  { value: 'professional', label: 'Professional' }
];

const DURATIONS = [
  { value: '60', label: '1 minute' },
  { value: '90', label: '1.5 minutes' },
  { value: '120', label: '2 minutes' },
  { value: '180', label: '3 minutes' }
];

export const VideoGeneratorModal: React.FC<VideoGeneratorModalProps> = ({ 
  isOpen, 
  onClose, 
  onVideoGenerated 
}) => {
  const [formData, setFormData] = useState({
    topic: '',
    language: 'english',
    level: 'A2',
    sceneContext: 'cafe',
    avatarStyle: 'realistic',
    duration: '90',
    grammarFocus: '',
    vocabulary: '',
    learningGoals: ''
  });
  const [isGenerating, setIsGenerating] = useState(false);
  const [advancedOptions, setAdvancedOptions] = useState(false);
  
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.topic.trim()) {
      toast({
        title: "Topic Required",
        description: "Please enter a topic for your video.",
        variant: "destructive"
      });
      return;
    }

    setIsGenerating(true);
    
    try {
      const response = await fetch('/api/ai/generate-video', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          topic: formData.topic,
          language: formData.language,
          level: formData.level,
          sceneContext: formData.sceneContext,
          avatarStyle: formData.avatarStyle,
          duration: `${formData.duration} seconds`,
          grammarFocus: formData.grammarFocus,
          vocabulary: formData.vocabulary ? formData.vocabulary.split(',').map(v => v.trim()) : [],
          learningGoals: formData.learningGoals,
          type: 'video-ci',
          preset: 'video-ci'
        })
      });

      if (response.ok) {
        const result = await response.json();
        
        const videoData = {
          title: result.title || formData.topic,
          script: result.script || '',
          duration: formData.duration + 's',
          vocabulary: result.vocabulary || [],
          grammarFocus: result.grammar_focus || formData.grammarFocus,
          level: formData.level,
          sceneContext: formData.sceneContext,
          avatarStyle: formData.avatarStyle,
          learningGoals: result.learningGoals || formData.learningGoals,
          videoStatus: result.generationId ? 'pending' : 'not-started',
          generationId: result.generationId,
          videoUrl: result.videoUrl || null,
          thumbnailUrl: result.thumbnailUrl || null
        };

        onVideoGenerated(videoData);
        
        toast({
          title: "Video Generation Started",
          description: "Your AI video is being generated. This may take a few minutes.",
        });
        
        // Reset form
        setFormData({
          topic: '',
          language: 'english',
          level: 'A2',
          sceneContext: 'cafe',
          avatarStyle: 'realistic',
          duration: '90',
          grammarFocus: '',
          vocabulary: '',
          learningGoals: ''
        });
        
      } else {
        throw new Error('Failed to generate video');
      }
    } catch (error) {
      console.error('Video generation error:', error);
      toast({
        title: "Generation Failed",
        description: "Unable to generate video. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Video className="w-5 h-5 text-emerald-600" />
            Generate AI Video Content
          </DialogTitle>
          <DialogDescription>
            Create comprehensive video content with Luma Labs AI integration
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Topic */}
          <div className="space-y-2">
            <Label htmlFor="topic">Video Topic *</Label>
            <Input
              id="topic"
              value={formData.topic}
              onChange={(e) => handleInputChange('topic', e.target.value)}
              placeholder="e.g., Ordering coffee in a café"
              required
            />
          </div>

          {/* Basic Settings */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="language">Language</Label>
              <Select value={formData.language} onValueChange={(value) => handleInputChange('language', value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {LANGUAGES.map((lang) => (
                    <SelectItem key={lang.value} value={lang.value}>
                      {lang.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="level">CEFR Level</Label>
              <Select value={formData.level} onValueChange={(value) => handleInputChange('level', value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CEFR_LEVELS.map((level) => (
                    <SelectItem key={level.value} value={level.value}>
                      {level.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Scene and Avatar Settings */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="sceneContext">Scene Context</Label>
              <Select value={formData.sceneContext} onValueChange={(value) => handleInputChange('sceneContext', value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SCENE_CONTEXTS.map((scene) => (
                    <SelectItem key={scene.value} value={scene.value}>
                      {scene.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="avatarStyle">Avatar Style</Label>
              <Select value={formData.avatarStyle} onValueChange={(value) => handleInputChange('avatarStyle', value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {AVATAR_STYLES.map((style) => (
                    <SelectItem key={style.value} value={style.value}>
                      {style.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Duration */}
          <div className="space-y-2">
            <Label htmlFor="duration">Video Duration</Label>
            <Select value={formData.duration} onValueChange={(value) => handleInputChange('duration', value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {DURATIONS.map((duration) => (
                  <SelectItem key={duration.value} value={duration.value}>
                    {duration.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Advanced Options */}
          <div className="space-y-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setAdvancedOptions(!advancedOptions)}
              className="w-full"
            >
              <Settings className="w-4 h-4 mr-2" />
              {advancedOptions ? 'Hide' : 'Show'} Advanced Options
            </Button>

            {advancedOptions && (
              <div className="space-y-4 p-4 bg-gray-50 rounded-lg">
                <div className="space-y-2">
                  <Label htmlFor="grammarFocus">Grammar Focus</Label>
                  <Input
                    id="grammarFocus"
                    value={formData.grammarFocus}
                    onChange={(e) => handleInputChange('grammarFocus', e.target.value)}
                    placeholder="e.g., Present continuous tense"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="vocabulary">Target Vocabulary (comma-separated)</Label>
                  <Input
                    id="vocabulary"
                    value={formData.vocabulary}
                    onChange={(e) => handleInputChange('vocabulary', e.target.value)}
                    placeholder="e.g., coffee, order, menu, please"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="learningGoals">Learning Goals</Label>
                  <Textarea
                    id="learningGoals"
                    value={formData.learningGoals}
                    onChange={(e) => handleInputChange('learningGoals', e.target.value)}
                    placeholder="Describe what students should learn from this video"
                    rows={3}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end space-x-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose} disabled={isGenerating}>
              Cancel
            </Button>
            <Button type="submit" disabled={isGenerating} className="bg-emerald-600 hover:bg-emerald-700">
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Wand2 className="w-4 h-4 mr-2" />
                  Generate Video
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};