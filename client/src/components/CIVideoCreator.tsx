import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Video, Plus, Trash2, Play, Download, Edit, Save, ArrowUp, ArrowDown } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface Scene {
  id: string;
  dialogue: string;
  mood: string;
  camera: string;
  duration: string;
  prompt?: string;
  videoUrl?: string;
  status: 'pending' | 'generating' | 'ready' | 'error';
}

interface CIVideoCreatorProps {
  onComplete?: (videoData: any) => void;
  onCancel?: () => void;
}

export default function CIVideoCreator({ onComplete, onCancel }: CIVideoCreatorProps) {
  const { toast } = useToast();
  const [step, setStep] = useState<'input' | 'generate' | 'edit' | 'export'>('input');
  const [projectTitle, setProjectTitle] = useState('');
  const [targetLanguage, setTargetLanguage] = useState('');
  const [scenes, setScenes] = useState<Scene[]>([
    {
      id: '1',
      dialogue: '',
      mood: 'neutral',
      camera: 'medium',
      duration: '5',
      status: 'pending'
    }
  ]);
  const [finalVideoUrl, setFinalVideoUrl] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);

  const moodOptions = [
    'cheerful', 'friendly', 'neutral', 'serious', 'excited', 'calm', 'dramatic', 'mysterious'
  ];

  const cameraOptions = [
    'close-up', 'medium', 'wide', 'side angle', 'overhead', 'low angle', 'tracking'
  ];

  const addScene = () => {
    const newScene: Scene = {
      id: Date.now().toString(),
      dialogue: '',
      mood: 'neutral',
      camera: 'medium',
      duration: '5',
      status: 'pending'
    };
    setScenes([...scenes, newScene]);
  };

  const removeScene = (id: string) => {
    if (scenes.length > 1) {
      setScenes(scenes.filter(scene => scene.id !== id));
    }
  };

  const updateScene = (id: string, field: keyof Scene, value: string) => {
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

  const generatePrompts = async () => {
    if (!projectTitle || !targetLanguage) {
      toast({
        title: "Missing Information",
        description: "Please fill in project title and target language.",
        variant: "destructive",
      });
      return;
    }

    setIsGenerating(true);
    try {
      const response = await fetch('/api/ci-video/generate-prompts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: projectTitle,
          language: targetLanguage,
          scenes: scenes
        })
      });

      if (!response.ok) throw new Error('Failed to generate prompts');
      
      const { prompts } = await response.json();
      
      const updatedScenes = scenes.map((scene, index) => ({
        ...scene,
        prompt: prompts[index]
      }));
      
      setScenes(updatedScenes);
      setStep('generate');
      
      toast({
        title: "Prompts Generated",
        description: "Video prompts have been created successfully.",
      });
    } catch (error) {
      toast({
        title: "Generation Failed",
        description: "Failed to generate video prompts.",
        variant: "destructive",
      });
    }
    setIsGenerating(false);
  };

  const generateVideoClips = async () => {
    setIsGenerating(true);
    
    for (let i = 0; i < scenes.length; i++) {
      const scene = scenes[i];
      
      // Update status to generating
      setScenes(prev => prev.map(s => 
        s.id === scene.id ? { ...s, status: 'generating' } : s
      ));

      try {
        const response = await fetch('/api/luma/generate-video', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt: scene.prompt,
            duration: parseInt(scene.duration)
          })
        });

        if (!response.ok) throw new Error('Failed to generate video');
        
        const { videoUrl } = await response.json();
        
        // Update scene with video URL
        setScenes(prev => prev.map(s => 
          s.id === scene.id ? { ...s, videoUrl, status: 'ready' } : s
        ));
        
        toast({
          title: "Video Generated",
          description: `Scene ${i + 1} video has been created.`,
        });
      } catch (error) {
        setScenes(prev => prev.map(s => 
          s.id === scene.id ? { ...s, status: 'error' } : s
        ));
        
        toast({
          title: "Generation Failed",
          description: `Failed to generate video for scene ${i + 1}.`,
          variant: "destructive",
        });
      }
    }
    
    setIsGenerating(false);
    setStep('edit');
  };

  const exportFinalVideo = async () => {
    setIsGenerating(true);
    
    try {
      const response = await fetch('/api/ci-video/combine-clips', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: projectTitle,
          scenes: scenes.filter(s => s.status === 'ready'),
          language: targetLanguage
        })
      });

      if (!response.ok) throw new Error('Failed to combine videos');
      
      const { finalVideoUrl } = await response.json();
      setFinalVideoUrl(finalVideoUrl);
      setStep('export');
      
      toast({
        title: "Video Exported",
        description: "Your CI video has been created successfully!",
      });
    } catch (error) {
      toast({
        title: "Export Failed",
        description: "Failed to combine video clips.",
        variant: "destructive",
      });
    }
    
    setIsGenerating(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-50 p-6">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <Card className="shadow-xl border-purple-200">
            <CardHeader className="bg-gradient-to-r from-purple-500 to-indigo-600 text-white rounded-t-lg">
              <CardTitle className="text-3xl font-bold flex items-center gap-3">
                <Video className="w-8 h-8" />
                CI Video Creator
              </CardTitle>
              <p className="text-purple-100">Create Comprehensible Input videos with Luma Labs AI</p>
            </CardHeader>
          </Card>
        </motion.div>

        <Tabs value={step} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="input" className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-purple-500 text-white text-sm flex items-center justify-center">1</span>
              Input Setup
            </TabsTrigger>
            <TabsTrigger value="generate" className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-purple-500 text-white text-sm flex items-center justify-center">2</span>
              Generate Clips
            </TabsTrigger>
            <TabsTrigger value="edit" className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-purple-500 text-white text-sm flex items-center justify-center">3</span>
              Edit & Preview
            </TabsTrigger>
            <TabsTrigger value="export" className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-purple-500 text-white text-sm flex items-center justify-center">4</span>
              Export Video
            </TabsTrigger>
          </TabsList>

          {/* Step 1: Input Setup */}
          <TabsContent value="input" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Project Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">Project Title</Label>
                    <Input
                      id="title"
                      value={projectTitle}
                      onChange={(e) => setProjectTitle(e.target.value)}
                      placeholder="e.g., French - Day at the Bakery"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="language">Target Language</Label>
                    <Select value={targetLanguage} onValueChange={setTargetLanguage}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select language" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="french">French</SelectItem>
                        <SelectItem value="spanish">Spanish</SelectItem>
                        <SelectItem value="german">German</SelectItem>
                        <SelectItem value="italian">Italian</SelectItem>
                        <SelectItem value="portuguese">Portuguese</SelectItem>
                        <SelectItem value="english">English</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  Scenes Configuration
                  <Button onClick={addScene} size="sm" className="bg-purple-500 hover:bg-purple-600">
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
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="md:col-span-2 space-y-2">
                          <Label>Dialogue</Label>
                          <Textarea
                            value={scene.dialogue}
                            onChange={(e) => updateScene(scene.id, 'dialogue', e.target.value)}
                            placeholder="e.g., Bonjour madame!"
                            className="min-h-[80px]"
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
                          <Label>Camera</Label>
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
              <Button onClick={onCancel} variant="outline">
                Cancel
              </Button>
              <Button 
                onClick={generatePrompts}
                disabled={isGenerating}
                className="bg-purple-500 hover:bg-purple-600"
              >
                {isGenerating ? 'Generating...' : 'Generate Prompts'}
              </Button>
            </div>
          </TabsContent>

          {/* Step 2: Generate Clips */}
          <TabsContent value="generate" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Generated Prompts</CardTitle>
                <p className="text-gray-600">Review and edit prompts before generating videos</p>
              </CardHeader>
              <CardContent className="space-y-4">
                {scenes.map((scene, index) => (
                  <Card key={scene.id} className="border-l-4 border-l-blue-500">
                    <CardContent className="pt-4">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-semibold">Scene {index + 1}</h4>
                        <Badge variant={scene.status === 'ready' ? 'default' : 'secondary'}>
                          {scene.status}
                        </Badge>
                      </div>
                      <div className="space-y-2">
                        <Label>AI-Generated Prompt</Label>
                        <Textarea
                          value={scene.prompt || ''}
                          onChange={(e) => updateScene(scene.id, 'prompt', e.target.value)}
                          className="min-h-[100px]"
                        />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </CardContent>
            </Card>

            <div className="flex justify-between">
              <Button onClick={() => setStep('input')} variant="outline">
                Back to Input
              </Button>
              <Button 
                onClick={generateVideoClips}
                disabled={isGenerating}
                className="bg-blue-500 hover:bg-blue-600"
              >
                {isGenerating ? 'Generating Videos...' : 'Generate Video Clips'}
              </Button>
            </div>
          </TabsContent>

          {/* Step 3: Edit & Preview */}
          <TabsContent value="edit" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Video Clips Preview</CardTitle>
                <p className="text-gray-600">Preview generated clips and make adjustments</p>
              </CardHeader>
              <CardContent className="space-y-4">
                {scenes.map((scene, index) => (
                  <Card key={scene.id} className="border-l-4 border-l-green-500">
                    <CardContent className="pt-4">
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="font-semibold">Scene {index + 1}</h4>
                        <Badge variant={scene.status === 'ready' ? 'default' : scene.status === 'error' ? 'destructive' : 'secondary'}>
                          {scene.status}
                        </Badge>
                      </div>
                      
                      {scene.videoUrl && scene.status === 'ready' && (
                        <div className="mb-4">
                          <video 
                            controls 
                            className="w-full max-w-md rounded-lg shadow-md"
                            src={scene.videoUrl}
                          />
                        </div>
                      )}
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <Label>Dialogue</Label>
                          <p className="text-sm text-gray-600 bg-gray-50 p-2 rounded">{scene.dialogue}</p>
                        </div>
                        <div>
                          <Label>Details</Label>
                          <p className="text-sm text-gray-600 bg-gray-50 p-2 rounded">
                            {scene.mood} mood, {scene.camera} shot, {scene.duration}s
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </CardContent>
            </Card>

            <div className="flex justify-between">
              <Button onClick={() => setStep('generate')} variant="outline">
                Back to Generate
              </Button>
              <Button 
                onClick={exportFinalVideo}
                disabled={isGenerating || !scenes.every(s => s.status === 'ready')}
                className="bg-green-500 hover:bg-green-600"
              >
                {isGenerating ? 'Combining Videos...' : 'Export Final Video'}
              </Button>
            </div>
          </TabsContent>

          {/* Step 4: Export Video */}
          <TabsContent value="export" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Final CI Video</CardTitle>
                <p className="text-gray-600">Your Comprehensible Input video is ready!</p>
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
                
                <div className="flex justify-center gap-4">
                  <Button className="bg-purple-500 hover:bg-purple-600">
                    <Download className="w-4 h-4 mr-2" />
                    Download Video
                  </Button>
                  <Button variant="outline">
                    <Save className="w-4 h-4 mr-2" />
                    Save to Course
                  </Button>
                </div>
              </CardContent>
            </Card>

            <div className="flex justify-between">
              <Button onClick={() => setStep('edit')} variant="outline">
                Back to Edit
              </Button>
              <Button onClick={onComplete} className="bg-green-500 hover:bg-green-600">
                Complete
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}