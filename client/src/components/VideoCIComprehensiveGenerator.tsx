import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { 
  Play, 
  Pause, 
  Volume2, 
  VolumeX, 
  Download,
  Edit3,
  Trash2,
  Plus,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Film,
  Settings,
  Eye,
  Save,
  Upload,
  Music,
  Captions,
  Mic,
  Clock,
  Languages,
  Camera,
  Palette,
  ChevronUp,
  ChevronDown,
  RefreshCw
} from 'lucide-react';

interface CIScene {
  id: string;
  dialogue: string;
  mood: 'cheerful' | 'friendly' | 'serious' | 'excited' | 'calm' | 'confident';
  camera: 'close-up' | 'side-angle' | 'wide-shot' | 'medium-shot' | 'over-shoulder';
  duration: number;
  visualContext: string;
  prompt?: string;
  videoUrl?: string;
  thumbnailUrl?: string;
  status: 'pending' | 'generating' | 'completed' | 'error';
  generationId?: string;
}

interface CIProject {
  title: string;
  language: string;
  nativeLanguage: string;
  cefrLevel: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
  theme: string;
  learningObjectives: string;
  totalDuration: number;
  scenes: CIScene[];
  finalVideoUrl?: string;
  finalVideoStatus: 'not-started' | 'processing' | 'completed' | 'error';
}

interface VideoCIComprehensiveGeneratorProps {
  onGenerate: (videoData: any) => void;
  onClose: () => void;
  language?: string;
}

export default function VideoCIComprehensiveGenerator({ 
  onGenerate, 
  onClose, 
  language = 'english' 
}: VideoCIComprehensiveGeneratorProps) {
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState<'setup' | 'scenes' | 'preview-prompts' | 'generation' | 'editing' | 'final'>('setup');
  const getProgress = () => {
    switch (currentStep) {
      case 'setup': return 10;
      case 'scenes': return 25;
      case 'preview-prompts': return 40;
      case 'generation': return 60;
      case 'editing': return 80;
      case 'final': return 100;
      default: return 0;
    }
  };
  
  const progress = getProgress();
  const [isGenerating, setIsGenerating] = useState(false);
  
  // Project setup
  const [project, setProject] = useState<CIProject>({
    title: '',
    language: language,
    nativeLanguage: 'english',
    cefrLevel: 'A2',
    theme: '',
    learningObjectives: '',
    totalDuration: 0,
    scenes: [],
    finalVideoStatus: 'not-started'
  });

  // Advanced settings
  const [videoStyle, setVideoStyle] = useState('realistic');
  const [styleAnchor, setStyleAnchor] = useState('');
  const [characterConsistency, setCharacterConsistency] = useState('');
  const [cinematicStyle, setCinematicStyle] = useState('');
  const [colorPalette, setColorPalette] = useState('');
  const [includeSubtitles, setIncludeSubtitles] = useState(true);
  const [includeTTS, setIncludeTTS] = useState(true);
  const [backgroundMusic, setBackgroundMusic] = useState(false);
  const [voiceStyle, setVoiceStyle] = useState('alloy');
  const [showAdvanced, setShowAdvanced] = useState(false);

  // AI Scenario Generation
  const [scenesToGenerate, setScenestoGenerate] = useState(4);
  const [avgDurationPerScene, setAvgDurationPerScene] = useState(5);
  const [isGeneratingScenario, setIsGeneratingScenario] = useState(false);

  // Scene editing
  const [editingSceneId, setEditingSceneId] = useState<string | null>(null);
  const [previewSceneId, setPreviewSceneId] = useState<string | null>(null);

  // Initialize with default scene
  useEffect(() => {
    if (project.scenes.length === 0) {
      setProject(prev => ({
        ...prev,
        scenes: [{
          id: '1',
          dialogue: '',
          mood: 'friendly',
          camera: 'medium-shot',
          duration: 5,
          visualContext: '',
          status: 'pending'
        }]
      }));
    }
  }, [project.scenes.length]);

  const updateProject = (updates: Partial<CIProject>) => {
    setProject(prev => ({ ...prev, ...updates }));
  };

  const addScene = () => {
    const newScene: CIScene = {
      id: Date.now().toString(),
      dialogue: '',
      mood: 'friendly',
      camera: 'medium-shot',
      duration: 5,
      visualContext: '',
      status: 'pending'
    };
    
    setProject(prev => ({
      ...prev,
      scenes: [...prev.scenes, newScene]
    }));
  };

  const updateScene = (sceneId: string, updates: Partial<CIScene>) => {
    setProject(prev => ({
      ...prev,
      scenes: prev.scenes.map(scene => 
        scene.id === sceneId ? { ...scene, ...updates } : scene
      )
    }));
  };

  const deleteScene = (sceneId: string) => {
    setProject(prev => ({
      ...prev,
      scenes: prev.scenes.filter(scene => scene.id !== sceneId)
    }));
  };

  const generateSceneDialogue = async (sceneId: string) => {
    const scene = project.scenes.find(s => s.id === sceneId);
    if (!scene) return;

    setIsGenerating(true);
    
    try {
      const response = await fetch('/api/ai/generate-scene-dialogue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectTitle: project.title,
          targetLanguage: project.language,
          nativeLanguage: project.nativeLanguage,
          cefrLevel: project.cefrLevel,
          theme: project.theme,
          learningObjectives: project.learningObjectives,
          sceneMood: scene.mood,
          sceneCamera: scene.camera,
          sceneDuration: scene.duration,
          existingDialogue: scene.dialogue,
          existingVisualContext: scene.visualContext,
          sceneIndex: project.scenes.findIndex(s => s.id === sceneId) + 1,
          totalScenes: project.scenes.length
        })
      });

      if (!response.ok) {
        throw new Error('Failed to generate dialogue');
      }

      const result = await response.json();
      
      updateScene(sceneId, { dialogue: result.dialogue });
      
      toast({
        title: "Dialogue Generated",
        description: "AI has suggested dialogue for this scene.",
      });

    } catch (error) {
      console.error('Dialogue generation error:', error);
      toast({
        title: "Generation Failed",
        description: "Failed to generate dialogue. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const generateSceneVisualContext = async (sceneId: string) => {
    const scene = project.scenes.find(s => s.id === sceneId);
    if (!scene) return;

    setIsGenerating(true);
    
    try {
      const response = await fetch('/api/ai/generate-scene-visual-context', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectTitle: project.title,
          targetLanguage: project.language,
          nativeLanguage: project.nativeLanguage,
          cefrLevel: project.cefrLevel,
          theme: project.theme,
          learningObjectives: project.learningObjectives,
          sceneMood: scene.mood,
          sceneCamera: scene.camera,
          sceneDuration: scene.duration,
          sceneDialogue: scene.dialogue,
          existingVisualContext: scene.visualContext,
          sceneIndex: project.scenes.findIndex(s => s.id === sceneId) + 1,
          totalScenes: project.scenes.length,
          videoStyle
        })
      });

      if (!response.ok) {
        throw new Error('Failed to generate visual context');
      }

      const result = await response.json();
      
      updateScene(sceneId, { visualContext: result.visualContext });
      
      toast({
        title: "Visual Context Generated",
        description: "AI has suggested visual context for this scene.",
      });

    } catch (error) {
      console.error('Visual context generation error:', error);
      toast({
        title: "Generation Failed",
        description: "Failed to generate visual context. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsGenerating(false);
    }
  };

  // Generate complete AI scenario with all scenes
  const generateCompleteScenario = async () => {
    if (!project.title || !project.language) {
      toast({
        title: "Missing Information",
        description: "Please provide a project title and target language.",
        variant: "destructive"
      });
      return;
    }

    setIsGeneratingScenario(true);

    try {
      const response = await fetch('/api/ai/generate-complete-scenario', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectTitle: project.title,
          targetLanguage: project.language,
          nativeLanguage: project.nativeLanguage,
          cefrLevel: project.cefrLevel,
          theme: project.theme,
          learningObjectives: project.learningObjectives,
          scenesToGenerate: scenesToGenerate,
          avgDurationPerScene: avgDurationPerScene,
          videoStyle: videoStyle
        })
      });

      if (!response.ok) {
        throw new Error('Failed to generate complete scenario');
      }

      const result = await response.json();
      
      // Update project with generated scenario and scenes
      setProject(prev => ({
        ...prev,
        learningObjectives: result.scenario?.learningObjectives?.join(', ') || prev.learningObjectives,
        totalDuration: result.scenario?.totalDuration || (scenesToGenerate * avgDurationPerScene),
        scenes: result.scenes || []
      }));

      setCurrentStep('scenes');
      
      toast({
        title: "Complete Scenario Generated!",
        description: `AI created a ${result.scenario?.title || 'complete scenario'} with ${result.scenes?.length || 0} scenes ready for video generation.`,
      });

    } catch (error) {
      console.error('Complete scenario generation error:', error);
      toast({
        title: "Generation Failed",
        description: "Failed to generate complete scenario. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsGeneratingScenario(false);
    }
  };

  const generatePrompts = async () => {
    if (!project.title || project.scenes.length === 0) {
      toast({
        title: "Missing Information",
        description: "Please provide a title and at least one scene.",
        variant: "destructive"
      });
      return;
    }

    setIsGenerating(true);

    try {
      // Step 1: Generate detailed prompts for each scene
      const response = await fetch('/api/ai/generate-ci-video-prompts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectTitle: project.title,
          targetLanguage: project.language,
          nativeLanguage: project.nativeLanguage,
          difficultyLevel: project.cefrLevel,
          theme: project.theme,
          learningObjectives: project.learningObjectives,
          videoStyle,
          styleAnchor,
          characterConsistency,
          cinematicStyle,
          colorPalette,
          scenes: project.scenes.map(scene => ({
            dialogue: scene.dialogue,
            mood: scene.mood,
            camera: scene.camera,
            duration: scene.duration,
            visualContext: scene.visualContext
          }))
        })
      });

      if (!response.ok) {
        throw new Error('Failed to generate prompts');
      }

      const result = await response.json();
      
      // Update scenes with generated prompts
      const updatedScenes = project.scenes.map((scene, index) => ({
        ...scene,
        prompt: result.prompts[index] || scene.prompt,
        visualContext: result.visualContexts[index] || scene.visualContext
      }));

      setProject(prev => ({ ...prev, scenes: updatedScenes }));
      setCurrentStep('generation');
      
      toast({
        title: "Prompts Generated",
        description: "Video prompts have been created successfully.",
      });

    } catch (error) {
      console.error('Prompt generation error:', error);
      toast({
        title: "Generation Failed",
        description: "Failed to generate video prompts. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const generateVideos = async () => {
    setIsGenerating(true);

    try {
      // Generate videos for each scene
      for (let i = 0; i < project.scenes.length; i++) {
        const scene = project.scenes[i];
        // Progress tracked by currentStep state
        
        updateScene(scene.id, { status: 'generating' });

        const response = await fetch('/api/ai/generate-video-exact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt: scene.prompt,
            duration: `${scene.duration}s`,
            aspectRatio: '16:9',
            loop: false
          })
        });

        if (!response.ok) {
          throw new Error(`Failed to generate video for scene ${i + 1}`);
        }

        const result = await response.json();
        
        updateScene(scene.id, { 
          status: 'generating',
          generationId: result.generationId
        });

        // Start polling for completion
        pollVideoStatus(scene.id, result.generationId);
      }

      setCurrentStep('generation');
      
      toast({
        title: "Video Generation Started",
        description: `Started generating ${project.scenes.length} video clips.`,
      });

    } catch (error) {
      console.error('Video generation error:', error);
      toast({
        title: "Generation Failed",
        description: "Failed to generate videos. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const pollVideoStatus = async (sceneId: string, generationId: string) => {
    const maxAttempts = 30; // 5 minutes
    let attempts = 0;

    const checkStatus = async () => {
      try {
        const response = await fetch(`/api/ai/video-status/${generationId}`);
        if (!response.ok) return;

        const result = await response.json();
        
        if (result.status === 'completed' && result.videoUrl) {
          updateScene(sceneId, { 
            status: 'completed',
            videoUrl: result.videoUrl,
            thumbnailUrl: result.thumbnailUrl
          });
          
          // Use a timeout to check all completed after state updates
          setTimeout(() => {
            setProject(current => {
              const allCompleted = current.scenes.every(scene => scene.status === 'completed');
              if (allCompleted) {
                setCurrentStep('editing');
                toast({
                  title: "All Videos Ready",
                  description: "All scene videos have been generated successfully. Moving to editing step.",
                });
              }
              return current;
            });
          }, 100);
        } else if (result.status === 'failed') {
          updateScene(sceneId, { status: 'error' });
        } else {
          // Continue polling
          attempts++;
          if (attempts < maxAttempts) {
            setTimeout(checkStatus, 10000); // Check every 10 seconds
          } else {
            updateScene(sceneId, { status: 'error' });
          }
        }
      } catch (error) {
        console.error('Status check error:', error);
        updateScene(sceneId, { status: 'error' });
      }
    };

    checkStatus();
  };

  const checkSceneStatus = async (sceneId: string, generationId: string) => {
    try {
      const response = await fetch(`/api/ai/video-status/${generationId}`);
      if (!response.ok) return;

      const result = await response.json();
      
      if (result.status === 'completed' && result.videoUrl) {
        updateScene(sceneId, { 
          status: 'completed',
          videoUrl: result.videoUrl,
          thumbnailUrl: result.thumbnailUrl
        });
        
        toast({
          title: "Video Complete",
          description: "Scene video has been generated successfully!",
        });
        
        // Check if all scenes are now completed
        setTimeout(() => {
          setProject(current => {
            const allCompleted = current.scenes.every(scene => scene.status === 'completed');
            if (allCompleted) {
              setCurrentStep('editing');
              toast({
                title: "All Videos Ready",
                description: "All scene videos have been generated successfully. Moving to editing step.",
              });
            }
            return current;
          });
        }, 100);
      } else if (result.status === 'failed') {
        updateScene(sceneId, { status: 'error' });
        toast({
          title: "Video Failed",
          description: "Scene video generation failed. Please try regenerating.",
          variant: "destructive"
        });
      } else {
        toast({
          title: "Still Processing",
          description: `Video is still ${result.status}. Please wait a bit longer.`,
        });
      }
    } catch (error) {
      console.error('Manual status check error:', error);
      toast({
        title: "Check Failed",
        description: "Failed to check video status. Please try again.",
        variant: "destructive"
      });
    }
  };

  const concatenateVideos = async () => {
    setIsGenerating(true);

    try {
      const completedScenes = project.scenes.filter(scene => 
        scene.status === 'completed' && scene.videoUrl
      );

      if (completedScenes.length === 0) {
        throw new Error('No completed videos to concatenate');
      }

      const response = await fetch('/api/ai/concatenate-videos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          videoUrls: completedScenes.map(scene => scene.videoUrl),
          includeSubtitles,
          includeTTS,
          backgroundMusic,
          voiceStyle,
          language: project.language,
          title: project.title,
          scenes: completedScenes.map(scene => ({
            dialogue: scene.dialogue,
            duration: scene.duration
          }))
        })
      });

      if (!response.ok) {
        throw new Error('Failed to concatenate videos');
      }

      const result = await response.json();
      
      setProject(prev => ({
        ...prev,
        finalVideoUrl: result.videoUrl,
        finalVideoStatus: 'completed'
      }));
      
      setCurrentStep('final');
      
      // Automatically save the project when final video is complete
      const videoData = {
        title: project.title,
        language: project.language,
        cefrLevel: project.cefrLevel,
        theme: project.theme,
        learningObjectives: project.learningObjectives,
        scenes: project.scenes,
        finalVideoUrl: result.videoUrl,
        totalDuration: project.scenes.reduce((sum, scene) => sum + scene.duration, 0),
        type: 'video-ci-comprehensive',
        videoStyle,
        includeSubtitles,
        includeTTS,
        backgroundMusic,
        voiceStyle,
        audioUrl: result.audioUrl
      };

      // Call the onGenerate callback to save to lesson
      onGenerate(videoData);
      
      // Auto-close the generator after successful save (longer delay to ensure saving completes)
      setTimeout(() => {
        onClose();
      }, 3000);
      
      toast({
        title: "Video Complete & Saved",
        description: "Your final CI video has been created and saved to the lesson!",
      });

    } catch (error) {
      console.error('Concatenation error:', error);
      toast({
        title: "Concatenation Failed",
        description: "Failed to create final video. Please try again.",
        variant: "destructive"
      });
      setProject(prev => ({ ...prev, finalVideoStatus: 'error' }));
    } finally {
      setIsGenerating(false);
    }
  };

  const saveProject = () => {
    const videoData = {
      title: project.title,
      language: project.language,
      cefrLevel: project.cefrLevel,
      theme: project.theme,
      learningObjectives: project.learningObjectives,
      scenes: project.scenes,
      finalVideoUrl: project.finalVideoUrl,
      totalDuration: project.scenes.reduce((sum, scene) => sum + scene.duration, 0),
      type: 'video-ci-comprehensive',
      videoStyle,
      includeSubtitles,
      includeTTS,
      backgroundMusic,
      voiceStyle,
      hasEmbeddedAudio: includeTTS // Audio is embedded in the video when TTS is enabled
    };

    onGenerate(videoData);
    onClose(); // Close the generator after saving
    
    toast({
      title: "Project Saved",
      description: "Your Video CI project has been saved to the lesson.",
    });
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 'setup':
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="title">Project Title</Label>
                <Input
                  id="title"
                  value={project.title}
                  onChange={(e) => updateProject({ title: e.target.value })}
                  placeholder="e.g., French - Day at the Bakery"
                />
              </div>
              <div>
                <Label htmlFor="language">Target Language</Label>
                <Select value={project.language} onValueChange={(value) => updateProject({ language: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select language" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="english">English</SelectItem>
                    <SelectItem value="spanish">Spanish</SelectItem>
                    <SelectItem value="french">French</SelectItem>
                    <SelectItem value="german">German</SelectItem>
                    <SelectItem value="italian">Italian</SelectItem>
                    <SelectItem value="portuguese">Portuguese</SelectItem>
                    <SelectItem value="polish">Polish</SelectItem>
                    <SelectItem value="russian">Russian</SelectItem>
                    <SelectItem value="chinese">Chinese</SelectItem>
                    <SelectItem value="japanese">Japanese</SelectItem>
                    <SelectItem value="korean">Korean</SelectItem>
                    <SelectItem value="arabic">Arabic</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="nativeLanguage">Native Language</Label>
                <Select value={project.nativeLanguage} onValueChange={(value) => updateProject({ nativeLanguage: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select native language" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="english">English</SelectItem>
                    <SelectItem value="spanish">Spanish</SelectItem>
                    <SelectItem value="french">French</SelectItem>
                    <SelectItem value="german">German</SelectItem>
                    <SelectItem value="polish">Polish</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="cefrLevel">CEFR Level</Label>
                <Select value={project.cefrLevel} onValueChange={(value: any) => updateProject({ cefrLevel: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select level" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="A1">A1 - Beginner</SelectItem>
                    <SelectItem value="A2">A2 - Elementary</SelectItem>
                    <SelectItem value="B1">B1 - Intermediate</SelectItem>
                    <SelectItem value="B2">B2 - Upper Intermediate</SelectItem>
                    <SelectItem value="C1">C1 - Advanced</SelectItem>
                    <SelectItem value="C2">C2 - Proficiency</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label htmlFor="theme">Theme/Topic</Label>
              <Input
                id="theme"
                value={project.theme}
                onChange={(e) => updateProject({ theme: e.target.value })}
                placeholder="e.g., Daily routines, Shopping, Restaurant visit"
              />
            </div>

            <div>
              <Label htmlFor="learningObjectives">Learning Objectives</Label>
              <Textarea
                id="learningObjectives"
                value={project.learningObjectives}
                onChange={(e) => updateProject({ learningObjectives: e.target.value })}
                placeholder="What should students learn from this video?"
                rows={3}
              />
            </div>

            {/* Advanced Settings */}
            <div className="border rounded-lg p-4">
              <Button
                type="button"
                variant="ghost"
                className="flex items-center gap-2 w-full justify-between p-0"
                onClick={() => setShowAdvanced(!showAdvanced)}
              >
                <span className="font-medium">Advanced Settings</span>
                {showAdvanced ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </Button>
              
              {showAdvanced && (
                <div className="mt-4 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="videoStyle">Video Style</Label>
                      <Select value={videoStyle} onValueChange={setVideoStyle}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select style" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="realistic">Realistic</SelectItem>
                          <SelectItem value="cartoon">Cartoon</SelectItem>
                          <SelectItem value="minimalist">Minimalist</SelectItem>
                          <SelectItem value="professional">Professional</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="voiceStyle">Voice Style</Label>
                      <Select value={voiceStyle} onValueChange={setVoiceStyle}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select voice" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="alloy">Alloy</SelectItem>
                          <SelectItem value="echo">Echo</SelectItem>
                          <SelectItem value="fable">Fable</SelectItem>
                          <SelectItem value="onyx">Onyx</SelectItem>
                          <SelectItem value="nova">Nova</SelectItem>
                          <SelectItem value="shimmer">Shimmer</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  {/* Style Consistency Section */}
                  <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-lg">
                    <div className="flex items-center gap-2 mb-3">
                      <Palette className="w-4 h-4 text-amber-600" />
                      <span className="font-medium text-amber-800">Style Consistency</span>
                    </div>
                    
                    <div className="space-y-3">
                      <div>
                        <Label htmlFor="styleAnchor" className="text-sm font-medium">
                          Style Anchor (Apply to all scenes)
                        </Label>
                        <Textarea
                          id="styleAnchor"
                          value={styleAnchor}
                          onChange={(e) => setStyleAnchor(e.target.value)}
                          placeholder="e.g., dark cinematic realism, overcast lighting, handheld camera, muted steel blue and ash gray colors, film grain"
                          rows={2}
                          className="text-sm"
                        />
                      </div>
                      
                      <div>
                        <Label htmlFor="characterConsistency" className="text-sm font-medium">
                          Character Description
                        </Label>
                        <Input
                          id="characterConsistency"
                          value={characterConsistency}
                          onChange={(e) => setCharacterConsistency(e.target.value)}
                          placeholder="e.g., A young woman with short brown hair, wearing a blue jacket"
                          className="text-sm"
                        />
                      </div>
                      
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <Label htmlFor="cinematicStyle" className="text-sm font-medium">
                            Camera Style
                          </Label>
                          <Input
                            id="cinematicStyle"
                            value={cinematicStyle}
                            onChange={(e) => setCinematicStyle(e.target.value)}
                            placeholder="e.g., tracking shots, medium close-ups"
                            className="text-sm"
                          />
                        </div>
                        <div>
                          <Label htmlFor="colorPalette" className="text-sm font-medium">
                            Color Palette
                          </Label>
                          <Input
                            id="colorPalette"
                            value={colorPalette}
                            onChange={(e) => setColorPalette(e.target.value)}
                            placeholder="e.g., warm earth tones, golden hour"
                            className="text-sm"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={includeSubtitles}
                        onChange={(e) => setIncludeSubtitles(e.target.checked)}
                      />
                      <span>Include Subtitles</span>
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={includeTTS}
                        onChange={(e) => setIncludeTTS(e.target.checked)}
                      />
                      <span>Include Voice-over</span>
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={backgroundMusic}
                        onChange={(e) => setBackgroundMusic(e.target.checked)}
                      />
                      <span>Background Music</span>
                    </label>
                  </div>
                </div>
              )}
            </div>

            {/* AI Scenario Generation Section */}
            <div className="mt-8 p-6 bg-gradient-to-br from-emerald-50 to-teal-50 rounded-lg border border-emerald-200">
              <div className="flex items-center gap-2 mb-4">
                <Sparkles className="w-5 h-5 text-emerald-600" />
                <h3 className="text-lg font-semibold text-emerald-800">AI Complete Scenario Generator</h3>
              </div>
              
              <p className="text-sm text-emerald-700 mb-4">
                Let AI create a complete educational video scenario with all scenes, dialogue, and visual contexts automatically generated for your project.
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <Label className="text-emerald-700">Number of Scenes</Label>
                  <Select value={scenesToGenerate.toString()} onValueChange={(value) => setScenestoGenerate(parseInt(value))}>
                    <SelectTrigger className="border-emerald-200">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="3">3 Scenes</SelectItem>
                      <SelectItem value="4">4 Scenes</SelectItem>
                      <SelectItem value="5">5 Scenes</SelectItem>
                      <SelectItem value="6">6 Scenes</SelectItem>
                      <SelectItem value="8">8 Scenes</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label className="text-emerald-700">Average Duration per Scene</Label>
                  <Select value={avgDurationPerScene.toString()} onValueChange={(value) => setAvgDurationPerScene(parseInt(value))}>
                    <SelectTrigger className="border-emerald-200">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="3">3 seconds</SelectItem>
                      <SelectItem value="5">5 seconds</SelectItem>
                      <SelectItem value="7">7 seconds</SelectItem>
                      <SelectItem value="10">10 seconds</SelectItem>
                      <SelectItem value="15">15 seconds</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <Button 
                type="button" 
                onClick={generateCompleteScenario} 
                disabled={isGeneratingScenario || !project.title || !project.language}
                className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white"
              >
                {isGeneratingScenario ? (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                    Generating Complete Scenario...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 mr-2" />
                    Generate Complete AI Scenario
                  </>
                )}
              </Button>
              
              <div className="text-xs text-emerald-600 mt-2 text-center">
                This will create {scenesToGenerate} connected scenes with natural dialogue, visual contexts, and educational progression
              </div>
            </div>

            <div className="flex justify-between">
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button type="button" onClick={() => setCurrentStep('scenes')}>
                Continue to Scenes
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>
        );

      case 'scenes':
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Configure Scenes</h3>
              <div className="flex gap-2">
                <Button 
                  type="button" 
                  onClick={generateCompleteScenario} 
                  disabled={isGeneratingScenario || !project.title || !project.language}
                  size="sm"
                  variant="outline"
                  className="text-emerald-600 border-emerald-200 hover:bg-emerald-50"
                >
                  {isGeneratingScenario ? (
                    <>
                      <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 mr-2" />
                      Auto-generate Scenes
                    </>
                  )}
                </Button>
                <Button type="button" onClick={addScene} size="sm">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Scene
                </Button>
              </div>
            </div>

            <div className="space-y-4">
              {project.scenes.map((scene, index) => (
                <Card key={scene.id} className="p-4">
                  <div className="flex items-center justify-between mb-4">
                    <span className="font-medium">Scene {index + 1}</span>
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setEditingSceneId(
                          editingSceneId === scene.id ? null : scene.id
                        )}
                      >
                        <Edit3 className="w-4 h-4" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteScene(scene.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>

                  {editingSceneId === scene.id ? (
                    <div className="space-y-4">
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <Label>Dialogue</Label>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => generateSceneDialogue(scene.id)}
                            disabled={isGenerating}
                            className="text-emerald-600 hover:text-emerald-700"
                          >
                            <Sparkles className="w-4 h-4 mr-1" />
                            AI Suggest
                          </Button>
                        </div>
                        <Textarea
                          value={scene.dialogue}
                          onChange={(e) => updateScene(scene.id, { dialogue: e.target.value })}
                          placeholder="What is said in this scene?"
                          rows={2}
                        />
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <Label>Mood</Label>
                          <Select 
                            value={scene.mood} 
                            onValueChange={(value: any) => updateScene(scene.id, { mood: value })}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="cheerful">Cheerful</SelectItem>
                              <SelectItem value="friendly">Friendly</SelectItem>
                              <SelectItem value="serious">Serious</SelectItem>
                              <SelectItem value="excited">Excited</SelectItem>
                              <SelectItem value="calm">Calm</SelectItem>
                              <SelectItem value="confident">Confident</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label>Camera Angle</Label>
                          <Select 
                            value={scene.camera} 
                            onValueChange={(value: any) => updateScene(scene.id, { camera: value })}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="close-up">Close-up</SelectItem>
                              <SelectItem value="medium-shot">Medium Shot</SelectItem>
                              <SelectItem value="wide-shot">Wide Shot</SelectItem>
                              <SelectItem value="side-angle">Side Angle</SelectItem>
                              <SelectItem value="over-shoulder">Over Shoulder</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label>Duration (seconds)</Label>
                          <Input
                            type="number"
                            value={scene.duration}
                            onChange={(e) => updateScene(scene.id, { duration: parseInt(e.target.value) || 5 })}
                            min={3}
                            max={30}
                          />
                        </div>
                      </div>
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <Label>Visual Context</Label>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => generateSceneVisualContext(scene.id)}
                            disabled={isGenerating}
                            className="text-emerald-600 hover:text-emerald-700"
                          >
                            <Sparkles className="w-4 h-4 mr-1" />
                            AI Suggest
                          </Button>
                        </div>
                        <Textarea
                          value={scene.visualContext}
                          onChange={(e) => updateScene(scene.id, { visualContext: e.target.value })}
                          placeholder="Describe the visual setting and context"
                          rows={2}
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="text-sm text-gray-600">
                      <p><strong>Dialogue:</strong> {scene.dialogue || 'Not set'}</p>
                      <p><strong>Mood:</strong> {scene.mood} | <strong>Camera:</strong> {scene.camera} | <strong>Duration:</strong> {scene.duration}s</p>
                      {scene.visualContext && <p><strong>Context:</strong> {scene.visualContext}</p>}
                    </div>
                  )}
                </Card>
              ))}
            </div>

            <div className="flex justify-between">
              <Button type="button" variant="outline" onClick={() => setCurrentStep('setup')}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
              <Button type="button" onClick={() => setCurrentStep('preview-prompts')} disabled={project.scenes.length === 0}>
                Preview Prompts
                <Eye className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>
        );

      case 'preview-prompts':
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h3 className="text-lg font-semibold mb-2">Style Preview</h3>
              <p className="text-gray-600">Review style consistency settings before generating videos</p>
            </div>

            {/* Style Anchor Summary */}
            <Card className="p-4 bg-amber-50 border-amber-200">
              <div className="flex items-center gap-2 mb-3">
                <Palette className="w-4 h-4 text-amber-600" />
                <h4 className="font-medium text-amber-800">Active Style Anchor</h4>
              </div>
              
              <div className="space-y-2 text-sm">
                {styleAnchor && (
                  <div>
                    <span className="font-medium">Style:</span> {styleAnchor}
                  </div>
                )}
                {characterConsistency && (
                  <div>
                    <span className="font-medium">Character:</span> {characterConsistency}
                  </div>
                )}
                {cinematicStyle && (
                  <div>
                    <span className="font-medium">Camera:</span> {cinematicStyle}
                  </div>
                )}
                {colorPalette && (
                  <div>
                    <span className="font-medium">Colors:</span> {colorPalette}
                  </div>
                )}
                {!styleAnchor && !characterConsistency && !cinematicStyle && !colorPalette && (
                  <p className="text-gray-600 italic">No style anchor set - videos will use default style</p>
                )}
              </div>
            </Card>

            {/* Scene Preview */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h4 className="font-medium">Scenes Overview</h4>
                <Badge variant="outline">{project.scenes.length} scenes</Badge>
              </div>
              
              <div className="space-y-3">
                {project.scenes.map((scene, index) => (
                  <Card key={scene.id} className="p-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium text-sm">Scene {index + 1}</span>
                          <Badge variant="secondary" className="text-xs">{scene.duration}s</Badge>
                        </div>
                        <p className="text-sm text-gray-600 mb-1">"{scene.dialogue}"</p>
                        <p className="text-xs text-gray-500">
                          {scene.mood} • {scene.camera} • {scene.visualContext}
                        </p>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </div>

            {/* Generation Settings Summary */}
            <Card className="p-4 bg-emerald-50 border-emerald-200">
              <div className="flex items-center gap-2 mb-3">
                <Settings className="w-4 h-4 text-emerald-600" />
                <h4 className="font-medium text-emerald-800">Generation Settings</h4>
              </div>
              
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-medium">Language:</span> {project.language}
                </div>
                <div>
                  <span className="font-medium">Level:</span> {project.cefrLevel}
                </div>
                <div>
                  <span className="font-medium">Style:</span> {videoStyle}
                </div>
                <div>
                  <span className="font-medium">Voice:</span> {voiceStyle}
                </div>
                <div>
                  <span className="font-medium">Subtitles:</span> {includeSubtitles ? 'Yes' : 'No'}
                </div>
                <div>
                  <span className="font-medium">TTS:</span> {includeTTS ? 'Yes' : 'No'}
                </div>
              </div>
            </Card>

            <div className="flex justify-between">
              <Button type="button" variant="outline" onClick={() => setCurrentStep('scenes')}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Scenes
              </Button>
              <Button type="button" onClick={generatePrompts} disabled={isGenerating}>
                {isGenerating ? 'Generating Prompts...' : 'Generate Video Prompts'}
                <Sparkles className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>
        );

      case 'generation':
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h3 className="text-lg font-semibold mb-2">Video Generation</h3>
              <p className="text-gray-600">AI is creating your video clips</p>
            </div>

            <div className="space-y-4">
              {project.scenes.map((scene, index) => (
                <Card key={scene.id} className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="font-medium">Scene {index + 1}</span>
                        <Badge variant={
                          scene.status === 'completed' ? 'default' :
                          scene.status === 'generating' ? 'secondary' :
                          scene.status === 'error' ? 'destructive' : 'outline'
                        }>
                          {scene.status}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">{scene.dialogue}</p>
                      {scene.prompt && (
                        <p className="text-xs text-gray-500 italic">
                          Prompt: {scene.prompt.substring(0, 100)}...
                        </p>
                      )}
                    </div>
                    {scene.thumbnailUrl && (
                      <div className="ml-4">
                        <img 
                          src={scene.thumbnailUrl} 
                          alt={`Scene ${index + 1} thumbnail`}
                          className="w-16 h-9 object-cover rounded"
                        />
                      </div>
                    )}
                  </div>
                </Card>
              ))}
            </div>

            <div className="flex justify-between">
              <Button type="button" variant="outline" onClick={() => setCurrentStep('scenes')}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
              <div className="flex gap-2">
                {project.scenes.every(scene => scene.status === 'completed') && (
                  <Button 
                    type="button" 
                    onClick={() => setCurrentStep('editing')}
                    variant="outline"
                  >
                    <ArrowRight className="w-4 h-4 mr-2" />
                    Proceed to Editing
                  </Button>
                )}
                <Button type="button" onClick={generateVideos} disabled={isGenerating}>
                  {isGenerating ? 'Generating Videos...' : 'Generate Videos'}
                  <Film className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </div>
          </div>
        );

      case 'editing':
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h3 className="text-lg font-semibold mb-2">Preview & Edit</h3>
              <p className="text-gray-600">Review your generated videos</p>
            </div>

            <div className="space-y-4">
              {project.scenes.map((scene, index) => (
                <Card key={scene.id} className="p-4">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">Scene {index + 1}</span>
                      <Badge variant={
                        scene.status === 'completed' ? 'default' :
                        scene.status === 'generating' ? 'secondary' :
                        scene.status === 'error' ? 'destructive' : 'outline'
                      }>
                        {scene.status}
                      </Badge>
                    </div>
                    <div className="flex gap-2">
                      {scene.status === 'generating' && scene.generationId && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => scene.generationId && checkSceneStatus(scene.id, scene.generationId)}
                          disabled={isGenerating}
                        >
                          <RefreshCw className="w-4 h-4" />
                        </Button>
                      )}
                      {scene.videoUrl && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setPreviewSceneId(
                            previewSceneId === scene.id ? null : scene.id
                          )}
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  </div>

                  {previewSceneId === scene.id && scene.videoUrl && (
                    <div className="mb-4">
                      <video
                        src={scene.videoUrl}
                        controls
                        className="w-full max-w-md mx-auto rounded-lg"
                      />
                    </div>
                  )}

                  <div className="text-sm text-gray-600">
                    <p><strong>Dialogue:</strong> {scene.dialogue}</p>
                    <p><strong>Duration:</strong> {scene.duration}s</p>
                  </div>
                </Card>
              ))}
            </div>

            <div className="text-center">
              <p className="text-sm text-gray-600 mb-4">
                Total duration: {project.scenes.reduce((sum, scene) => sum + scene.duration, 0)} seconds
              </p>
            </div>

            <div className="flex justify-between">
              <Button type="button" variant="outline" onClick={() => setCurrentStep('generation')}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
              <Button 
                type="button" 
                onClick={concatenateVideos} 
                disabled={isGenerating || !project.scenes.every(scene => scene.status === 'completed')}
              >
                {isGenerating ? 'Creating Final Video...' : 
                 project.scenes.every(scene => scene.status === 'completed') ? 'Create Final Video' :
                 `Waiting for ${project.scenes.filter(scene => scene.status !== 'completed').length} scenes...`}
                <Film className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>
        );

      case 'final':
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h3 className="text-lg font-semibold mb-2">Final Video</h3>
              <p className="text-gray-600">Your CI video is ready!</p>
            </div>

            {project.finalVideoUrl && (
              <div className="text-center">
                <video
                  src={project.finalVideoUrl}
                  controls
                  className="w-full max-w-2xl mx-auto rounded-lg shadow-lg"
                />
              </div>
            )}

            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="w-5 h-5 text-green-600" />
                <h4 className="font-medium text-green-900">Video Complete!</h4>
              </div>
              <p className="text-sm text-green-700">
                Your comprehensive CI video has been generated with all scenes, subtitles, and audio. 
                It's ready to be used in your language learning course.
              </p>
            </div>

            <div className="flex justify-between">
              <Button type="button" variant="outline" onClick={() => setCurrentStep('editing')}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
              <div className="flex gap-2">
                {project.finalVideoUrl && (
                  <Button type="button" variant="outline" asChild>
                    <a href={project.finalVideoUrl} download>
                      <Download className="w-4 h-4 mr-2" />
                      Download
                    </a>
                  </Button>
                )}
                <Button type="button" onClick={saveProject}>
                  <Save className="w-4 h-4 mr-2" />
                  Save to Lesson
                </Button>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Film className="w-5 h-5" />
              CI Video Generator
            </CardTitle>
            <Button type="button" variant="ghost" size="sm" onClick={onClose}>
              ×
            </Button>
          </div>
          
          {/* Progress bar */}
          <div className="mt-4">
            <div className="flex justify-between text-sm text-gray-600 mb-2">
              <span>Progress</span>
              <span>{progress}%</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>
          
          {/* Step indicators */}
          <div className="flex justify-between mt-4">
            {['setup', 'scenes', 'generation', 'editing', 'final'].map((step, index) => (
              <div key={step} className="flex flex-col items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                  currentStep === step ? 'bg-blue-600 text-white' :
                  ['setup', 'scenes', 'generation', 'editing', 'final'].indexOf(currentStep) > index ? 'bg-green-600 text-white' :
                  'bg-gray-200 text-gray-600'
                }`}>
                  {index + 1}
                </div>
                <span className="text-xs mt-1 capitalize">{step}</span>
              </div>
            ))}
          </div>
        </CardHeader>
        
        <CardContent>
          {renderStepContent()}
        </CardContent>
      </Card>
    </div>
  );
}