import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Video, 
  Wand2, 
  Plus, 
  Trash2, 
  ArrowUp, 
  ArrowDown, 
  Play, 
  Pause, 
  Download,
  Save,
  Eye,
  Settings,
  Film,
  Sparkles
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface VideoCIScene {
  id: string;
  dialogue: string;
  mood: string;
  camera: string;
  duration: number;
  visualContext?: string;
  prompt?: string;
  videoUrl?: string;
  status: 'pending' | 'generating_prompt' | 'prompt_ready' | 'generating_video' | 'video_ready' | 'error';
}

interface VideoCIAIGeneratorProps {
  onGenerate: (videoData: any) => void;
  onClose: () => void;
  language?: string;
}

export default function VideoCIAIGenerator({ onGenerate, onClose, language = 'english' }: VideoCIAIGeneratorProps) {
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState<'setup' | 'scenes' | 'prompts' | 'videos' | 'final'>('setup');
  
  // Project settings
  const [projectTitle, setProjectTitle] = useState('');
  const [targetLanguage, setTargetLanguage] = useState(language);
  const [nativeLanguage, setNativeLanguage] = useState('english');
  const [difficultyLevel, setDifficultyLevel] = useState('A2');
  const [theme, setTheme] = useState('');
  const [learningObjectives, setLearningObjectives] = useState('');
  
  // Scenes data
  const [scenes, setScenes] = useState<VideoCIScene[]>([
    {
      id: '1',
      dialogue: '',
      mood: 'neutral',
      camera: 'medium',
      duration: 5,
      status: 'pending'
    }
  ]);
  
  // Advanced settings
  const [videoStyle, setVideoStyle] = useState('realistic');
  const [includeSubtitles, setIncludeSubtitles] = useState(true);
  const [includeTTS, setIncludeTTS] = useState(true);
  const [backgroundMusic, setBackgroundMusic] = useState(false);
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [finalVideoUrl, setFinalVideoUrl] = useState('');

  const languageOptions = [
    'english', 'spanish', 'french', 'german', 'italian', 'portuguese', 
    'polish', 'russian', 'chinese', 'japanese', 'korean', 'arabic'
  ];

  const moodOptions = [
    'cheerful', 'friendly', 'neutral', 'serious', 'excited', 'calm', 
    'dramatic', 'mysterious', 'enthusiastic', 'peaceful'
  ];

  const cameraOptions = [
    'close-up', 'medium', 'wide', 'side angle', 'overhead', 'low angle', 
    'tracking', 'static', 'handheld'
  ];

  const difficultyOptions = [
    { value: 'A1', label: 'A1 - Beginner' },
    { value: 'A2', label: 'A2 - Elementary' },
    { value: 'B1', label: 'B1 - Intermediate' },
    { value: 'B2', label: 'B2 - Upper Intermediate' },
    { value: 'C1', label: 'C1 - Advanced' },
    { value: 'C2', label: 'C2 - Proficient' }
  ];

  const styleOptions = [
    { value: 'realistic', label: 'Realistic' },
    { value: 'animated', label: 'Animated' },
    { value: 'cinematic', label: 'Cinematic' },
    { value: 'documentary', label: 'Documentary' },
    { value: 'cartoon', label: 'Cartoon' }
  ];

  const addScene = () => {
    const newScene: VideoCIScene = {
      id: Date.now().toString(),
      dialogue: '',
      mood: 'neutral',
      camera: 'medium',
      duration: 5,
      status: 'pending'
    };
    setScenes([...scenes, newScene]);
  };

  const removeScene = (id: string) => {
    if (scenes.length > 1) {
      setScenes(scenes.filter(scene => scene.id !== id));
    }
  };

  const updateScene = (id: string, field: keyof VideoCIScene, value: any) => {
    setScenes(scenes.map(scene => 
      scene.id === id ? { ...scene, [field]: value } : scene
    ));
  };

  const moveScene = (id: string, direction: 'up' | 'down') => {
    const index = scenes.findIndex(scene => scene.id === id);
    if (direction === 'up' && index > 0) {
      const newScenes = [...scenes];
      [newScenes[index], newScenes[index - 1]] = [newScenes[index - 1], newScenes[index]];
      setScenes(newScenes);
    } else if (direction === 'down' && index < scenes.length - 1) {
      const newScenes = [...scenes];
      [newScenes[index], newScenes[index + 1]] = [newScenes[index + 1], newScenes[index]];
      setScenes(newScenes);
    }
  };

  const generateCIPrompts = async () => {
    if (!projectTitle || !targetLanguage || !theme) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required project settings.",
        variant: "destructive",
      });
      return;
    }

    setIsGenerating(true);
    
    try {
      // Update all scenes to generating_prompt status
      setScenes(prev => prev.map(scene => ({ ...scene, status: 'generating_prompt' as const })));

      const response = await fetch('/api/ai/generate-ci-video-prompts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectTitle,
          targetLanguage,
          nativeLanguage,
          difficultyLevel,
          theme,
          learningObjectives,
          videoStyle,
          scenes: scenes.map(scene => ({
            dialogue: scene.dialogue,
            mood: scene.mood,
            camera: scene.camera,
            duration: scene.duration,
            visualContext: scene.visualContext
          }))
        })
      });

      if (!response.ok) throw new Error('Failed to generate CI prompts');
      
      const { enhancedScenes } = await response.json();
      
      // Update scenes with generated prompts and enhanced content
      const updatedScenes = scenes.map((scene, index) => ({
        ...scene,
        ...enhancedScenes[index],
        status: 'prompt_ready' as const
      }));
      
      setScenes(updatedScenes);
      setCurrentStep('prompts');
      
      toast({
        title: "CI Prompts Generated",
        description: "Enhanced video prompts with comprehensible input methodology have been created.",
      });
    } catch (error) {
      setScenes(prev => prev.map(scene => ({ ...scene, status: 'error' as const })));
      toast({
        title: "Generation Failed",
        description: "Failed to generate CI video prompts.",
        variant: "destructive",
      });
    }
    
    setIsGenerating(false);
  };

  const generateLumaVideos = async () => {
    setIsGenerating(true);
    
    for (let i = 0; i < scenes.length; i++) {
      const scene = scenes[i];
      
      // Update status to generating_video
      setScenes(prev => prev.map(s => 
        s.id === scene.id ? { ...s, status: 'generating_video' } : s
      ));

      try {
        const response = await fetch('/api/luma/generate-video', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt: scene.prompt,
            duration: scene.duration,
            model: 'ray-1-6'
          })
        });

        if (!response.ok) throw new Error(`Failed to generate video for scene ${i + 1}`);
        
        const result = await response.json();
        
        // Poll for completion
        let videoUrl = '';
        let attempts = 0;
        const maxAttempts = 30; // 5 minutes with 10-second intervals
        
        while (!videoUrl && attempts < maxAttempts) {
          await new Promise(resolve => setTimeout(resolve, 10000)); // Wait 10 seconds
          
          const statusResponse = await fetch(`/api/luma/video-status/${result.id}`);
          if (statusResponse.ok) {
            const statusData = await statusResponse.json();
            if (statusData.status === 'completed' && statusData.video_url) {
              videoUrl = statusData.video_url;
              break;
            }
          }
          attempts++;
        }
        
        if (videoUrl) {
          setScenes(prev => prev.map(s => 
            s.id === scene.id ? { ...s, videoUrl, status: 'video_ready' } : s
          ));
          
          toast({
            title: "Video Generated",
            description: `Scene ${i + 1} video completed successfully.`,
          });
        } else {
          throw new Error('Video generation timeout');
        }
        
      } catch (error) {
        setScenes(prev => prev.map(s => 
          s.id === scene.id ? { ...s, status: 'error' } : s
        ));
        
        toast({
          title: "Video Generation Failed",
          description: `Failed to generate video for scene ${i + 1}.`,
          variant: "destructive",
        });
      }
    }
    
    setIsGenerating(false);
    setCurrentStep('videos');
  };

  const combineFinalVideo = async () => {
    setIsGenerating(true);
    
    try {
      const response = await fetch('/api/ci-video/combine-clips', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectTitle,
          targetLanguage,
          scenes: scenes.filter(s => s.status === 'video_ready'),
          options: {
            includeSubtitles,
            includeTTS,
            backgroundMusic,
            videoStyle
          }
        })
      });

      if (!response.ok) throw new Error('Failed to combine video clips');
      
      const { finalVideoUrl } = await response.json();
      setFinalVideoUrl(finalVideoUrl);
      setCurrentStep('final');
      
      toast({
        title: "CI Video Complete",
        description: "Your comprehensible input video has been created successfully!",
      });
    } catch (error) {
      toast({
        title: "Video Combination Failed",
        description: "Failed to combine video clips into final video.",
        variant: "destructive",
      });
    }
    
    setIsGenerating(false);
  };

  const handleComplete = () => {
    const videoData = {
      type: 'video-ci',
      title: projectTitle,
      language: targetLanguage,
      difficulty: difficultyLevel,
      theme,
      scenes,
      finalVideoUrl,
      options: {
        includeSubtitles,
        includeTTS,
        backgroundMusic,
        videoStyle
      }
    };
    
    onGenerate(videoData);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-lg shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-y-auto"
      >
        <div className="sticky top-0 bg-gradient-to-r from-purple-600 to-blue-600 text-white p-6 rounded-t-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Video className="w-8 h-8" />
              <div>
                <h2 className="text-2xl font-bold">Video CI AI Generator</h2>
                <p className="text-purple-100">Create Comprehensible Input videos with Luma Labs</p>
              </div>
            </div>
            <Button onClick={onClose} variant="ghost" size="sm" className="text-white hover:bg-white/20">
              ✕
            </Button>
          </div>
        </div>

        <div className="p-6">
          <Tabs value={currentStep} className="space-y-6">
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="setup">Setup</TabsTrigger>
              <TabsTrigger value="scenes">Scenes</TabsTrigger>
              <TabsTrigger value="prompts">Prompts</TabsTrigger>
              <TabsTrigger value="videos">Videos</TabsTrigger>
              <TabsTrigger value="final">Final</TabsTrigger>
            </TabsList>

            {/* Setup Tab */}
            <TabsContent value="setup" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Settings className="w-5 h-5" />
                    Project Configuration
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="title">Project Title *</Label>
                      <Input
                        id="title"
                        value={projectTitle}
                        onChange={(e) => setProjectTitle(e.target.value)}
                        placeholder="e.g., French Café Conversation"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Target Language *</Label>
                      <Select value={targetLanguage} onValueChange={setTargetLanguage}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {languageOptions.map(lang => (
                            <SelectItem key={lang} value={lang}>
                              {lang.charAt(0).toUpperCase() + lang.slice(1)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Native Language</Label>
                      <Select value={nativeLanguage} onValueChange={setNativeLanguage}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {languageOptions.map(lang => (
                            <SelectItem key={lang} value={lang}>
                              {lang.charAt(0).toUpperCase() + lang.slice(1)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Difficulty Level</Label>
                      <Select value={difficultyLevel} onValueChange={setDifficultyLevel}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {difficultyOptions.map(level => (
                            <SelectItem key={level.value} value={level.value}>
                              {level.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="theme">Theme/Context *</Label>
                    <Input
                      id="theme"
                      value={theme}
                      onChange={(e) => setTheme(e.target.value)}
                      placeholder="e.g., ordering coffee, shopping, meeting friends"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="objectives">Learning Objectives</Label>
                    <Textarea
                      id="objectives"
                      value={learningObjectives}
                      onChange={(e) => setLearningObjectives(e.target.value)}
                      placeholder="What should students learn from this video?"
                      className="min-h-[80px]"
                    />
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Video Style</Label>
                      <Select value={videoStyle} onValueChange={setVideoStyle}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {styleOptions.map(style => (
                            <SelectItem key={style.value} value={style.value}>
                              {style.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-4">
                      <Label>Additional Options</Label>
                      <div className="space-y-2">
                        <label className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            checked={includeSubtitles}
                            onChange={(e) => setIncludeSubtitles(e.target.checked)}
                          />
                          <span>Include Subtitles</span>
                        </label>
                        <label className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            checked={includeTTS}
                            onChange={(e) => setIncludeTTS(e.target.checked)}
                          />
                          <span>Text-to-Speech Audio</span>
                        </label>
                        <label className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            checked={backgroundMusic}
                            onChange={(e) => setBackgroundMusic(e.target.checked)}
                          />
                          <span>Background Music</span>
                        </label>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <div className="flex justify-end">
                <Button 
                  onClick={() => setCurrentStep('scenes')}
                  disabled={!projectTitle || !targetLanguage || !theme}
                  className="bg-purple-600 hover:bg-purple-700"
                >
                  Next: Configure Scenes
                </Button>
              </div>
            </TabsContent>

            {/* Scenes Tab */}
            <TabsContent value="scenes" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Film className="w-5 h-5" />
                      Scene Configuration
                    </div>
                    <Button onClick={addScene} size="sm" className="bg-blue-600 hover:bg-blue-700">
                      <Plus className="w-4 h-4 mr-2" />
                      Add Scene
                    </Button>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {scenes.map((scene, index) => (
                    <Card key={scene.id} className="border-l-4 border-l-purple-500">
                      <CardContent className="pt-4">
                        <div className="flex items-center justify-between mb-4">
                          <h4 className="font-semibold">Scene {index + 1}</h4>
                          <div className="flex items-center gap-2">
                            <Button
                              onClick={() => moveScene(scene.id, 'up')}
                              size="sm"
                              variant="outline"
                              disabled={index === 0}
                            >
                              <ArrowUp className="w-4 h-4" />
                            </Button>
                            <Button
                              onClick={() => moveScene(scene.id, 'down')}
                              size="sm"
                              variant="outline"
                              disabled={index === scenes.length - 1}
                            >
                              <ArrowDown className="w-4 h-4" />
                            </Button>
                            <Button
                              onClick={() => removeScene(scene.id)}
                              size="sm"
                              variant="destructive"
                              disabled={scenes.length === 1}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="md:col-span-2 space-y-2">
                            <Label>Dialogue/Text</Label>
                            <Textarea
                              value={scene.dialogue}
                              onChange={(e) => updateScene(scene.id, 'dialogue', e.target.value)}
                              placeholder="What is said in this scene?"
                              className="min-h-[80px]"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>Visual Context</Label>
                            <Textarea
                              value={scene.visualContext || ''}
                              onChange={(e) => updateScene(scene.id, 'visualContext', e.target.value)}
                              placeholder="Describe the setting, characters, actions..."
                              className="min-h-[60px]"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>Duration (seconds)</Label>
                            <Input
                              type="number"
                              min="3"
                              max="15"
                              value={scene.duration}
                              onChange={(e) => updateScene(scene.id, 'duration', parseInt(e.target.value))}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>Mood</Label>
                            <Select value={scene.mood} onValueChange={(value) => updateScene(scene.id, 'mood', value)}>
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {moodOptions.map(mood => (
                                  <SelectItem key={mood} value={mood}>{mood}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-2">
                            <Label>Camera Angle</Label>
                            <Select value={scene.camera} onValueChange={(value) => updateScene(scene.id, 'camera', value)}>
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {cameraOptions.map(camera => (
                                  <SelectItem key={camera} value={camera}>{camera}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </CardContent>
              </Card>
              
              <div className="flex justify-between">
                <Button onClick={() => setCurrentStep('setup')} variant="outline">
                  Back to Setup
                </Button>
                <Button 
                  onClick={generateCIPrompts}
                  disabled={isGenerating || scenes.every(s => !s.dialogue.trim())}
                  className="bg-purple-600 hover:bg-purple-700"
                >
                  {isGenerating ? (
                    <>
                      <Wand2 className="w-4 h-4 mr-2 animate-spin" />
                      Generating CI Prompts...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 mr-2" />
                      Generate CI Prompts
                    </>
                  )}
                </Button>
              </div>
            </TabsContent>

            {/* Prompts Tab */}
            <TabsContent value="prompts" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>AI-Generated Video Prompts</CardTitle>
                  <p className="text-gray-600">Review and edit the Luma Labs prompts before generating videos</p>
                </CardHeader>
                <CardContent className="space-y-4">
                  {scenes.map((scene, index) => (
                    <Card key={scene.id} className="border-l-4 border-l-blue-500">
                      <CardContent className="pt-4">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-semibold">Scene {index + 1}</h4>
                          <Badge variant={scene.status === 'prompt_ready' ? 'default' : 'secondary'}>
                            {scene.status.replace('_', ' ')}
                          </Badge>
                        </div>
                        <div className="space-y-3">
                          <div>
                            <Label className="text-sm font-medium">Original Dialogue</Label>
                            <p className="text-sm bg-gray-50 p-2 rounded">{scene.dialogue}</p>
                          </div>
                          <div>
                            <Label className="text-sm font-medium">Enhanced Luma Prompt</Label>
                            <Textarea
                              value={scene.prompt || ''}
                              onChange={(e) => updateScene(scene.id, 'prompt', e.target.value)}
                              className="min-h-[100px] font-mono text-sm"
                              placeholder="AI-generated prompt will appear here..."
                            />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </CardContent>
              </Card>
              
              <div className="flex justify-between">
                <Button onClick={() => setCurrentStep('scenes')} variant="outline">
                  Back to Scenes
                </Button>
                <Button 
                  onClick={generateLumaVideos}
                  disabled={isGenerating || !scenes.every(s => s.prompt?.trim())}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  {isGenerating ? (
                    <>
                      <Video className="w-4 h-4 mr-2 animate-pulse" />
                      Generating Videos...
                    </>
                  ) : (
                    <>
                      <Video className="w-4 h-4 mr-2" />
                      Generate Videos with Luma
                    </>
                  )}
                </Button>
              </div>
            </TabsContent>

            {/* Videos Tab */}
            <TabsContent value="videos" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Generated Video Clips</CardTitle>
                  <p className="text-gray-600">Preview your generated videos and prepare for final combination</p>
                </CardHeader>
                <CardContent className="space-y-4">
                  {scenes.map((scene, index) => (
                    <Card key={scene.id} className="border-l-4 border-l-green-500">
                      <CardContent className="pt-4">
                        <div className="flex items-center justify-between mb-4">
                          <h4 className="font-semibold">Scene {index + 1}</h4>
                          <Badge variant={
                            scene.status === 'video_ready' ? 'default' : 
                            scene.status === 'error' ? 'destructive' : 'secondary'
                          }>
                            {scene.status.replace('_', ' ')}
                          </Badge>
                        </div>
                        
                        {scene.videoUrl && scene.status === 'video_ready' && (
                          <div className="mb-4">
                            <video 
                              controls 
                              className="w-full max-w-md rounded-lg shadow-md"
                              src={scene.videoUrl}
                            />
                          </div>
                        )}
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                          <div>
                            <Label>Dialogue</Label>
                            <p className="bg-gray-50 p-2 rounded">{scene.dialogue}</p>
                          </div>
                          <div>
                            <Label>Settings</Label>
                            <p className="bg-gray-50 p-2 rounded">
                              {scene.mood} • {scene.camera} • {scene.duration}s
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </CardContent>
              </Card>
              
              <div className="flex justify-between">
                <Button onClick={() => setCurrentStep('prompts')} variant="outline">
                  Back to Prompts
                </Button>
                <Button 
                  onClick={combineFinalVideo}
                  disabled={isGenerating || !scenes.every(s => s.status === 'video_ready')}
                  className="bg-green-600 hover:bg-green-700"
                >
                  {isGenerating ? (
                    <>
                      <Film className="w-4 h-4 mr-2 animate-pulse" />
                      Combining Videos...
                    </>
                  ) : (
                    <>
                      <Film className="w-4 h-4 mr-2" />
                      Create Final Video
                    </>
                  )}
                </Button>
              </div>
            </TabsContent>

            {/* Final Tab */}
            <TabsContent value="final" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Complete CI Video</CardTitle>
                  <p className="text-gray-600">Your comprehensible input video is ready!</p>
                </CardHeader>
                <CardContent className="space-y-6">
                  {finalVideoUrl && (
                    <div className="flex justify-center">
                      <video 
                        controls 
                        className="w-full max-w-2xl rounded-lg shadow-lg"
                        src={finalVideoUrl}
                      />
                    </div>
                  )}
                  
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h4 className="font-semibold mb-2">Video Details</h4>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="font-medium">Title:</span> {projectTitle}
                      </div>
                      <div>
                        <span className="font-medium">Language:</span> {targetLanguage}
                      </div>
                      <div>
                        <span className="font-medium">Level:</span> {difficultyLevel}
                      </div>
                      <div>
                        <span className="font-medium">Scenes:</span> {scenes.length}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex justify-center gap-4">
                    <Button variant="outline">
                      <Download className="w-4 h-4 mr-2" />
                      Download Video
                    </Button>
                    <Button onClick={handleComplete} className="bg-green-600 hover:bg-green-700">
                      <Save className="w-4 h-4 mr-2" />
                      Add to Lesson
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </motion.div>
    </div>
  );
}