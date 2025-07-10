import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { VideoGeneratorModal } from './VideoGeneratorModal';
import { useToast } from '@/hooks/use-toast';
import { 
  Video, 
  Play, 
  Pause, 
  Volume2, 
  VolumeX, 
  Maximize, 
  RotateCcw,
  AlertCircle,
  CheckCircle,
  Loader2,
  RefreshCw,
  Clock,
  Eye,
  BookOpen,
  Wand2,
  Trash2,
  Edit3
} from 'lucide-react';

interface VideoCIContentBlockProps {
  content?: any;
  onUpdate?: (content: any) => void;
  onDelete?: () => void;
  isEditing?: boolean;
  blockId?: string;
}

export const VideoCIContentBlock: React.FC<VideoCIContentBlockProps> = ({ 
  content, 
  onUpdate, 
  onDelete, 
  isEditing = false,
  blockId
}) => {
  const [isGeneratorOpen, setIsGeneratorOpen] = useState(false);
  const [videoData, setVideoData] = useState(content || null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [videoElement, setVideoElement] = useState<HTMLVideoElement | null>(null);
  const [pollingInterval, setPollingInterval] = useState<NodeJS.Timeout | null>(null);
  
  const { toast } = useToast();

  // Poll for video status if pending
  useEffect(() => {
    if (videoData?.generationId && videoData?.videoStatus === 'pending') {
      const pollStatus = async () => {
        try {
          const response = await fetch(`/api/ai/video-status/${videoData.generationId}`);
          if (response.ok) {
            const result = await response.json();
            
            if (result.status === 'completed' && result.videoUrl) {
              const updatedData = {
                ...videoData,
                videoStatus: 'completed',
                videoUrl: result.videoUrl,
                thumbnailUrl: result.thumbnailUrl
              };
              setVideoData(updatedData);
              onUpdate?.(updatedData);
              
              if (pollingInterval) {
                clearInterval(pollingInterval);
                setPollingInterval(null);
              }
              
              toast({
                title: "Video Ready!",
                description: "Your AI video has been generated successfully.",
              });
            } else if (result.status === 'failed') {
              const updatedData = {
                ...videoData,
                videoStatus: 'failed'
              };
              setVideoData(updatedData);
              onUpdate?.(updatedData);
              
              if (pollingInterval) {
                clearInterval(pollingInterval);
                setPollingInterval(null);
              }
              
              toast({
                title: "Generation Failed",
                description: "Video generation failed. Please try again.",
                variant: "destructive"
              });
            }
          }
        } catch (error) {
          console.error('Status polling error:', error);
        }
      };

      // Start polling every 10 seconds
      const interval = setInterval(pollStatus, 10000);
      setPollingInterval(interval);

      return () => {
        if (interval) clearInterval(interval);
      };
    }
  }, [videoData?.generationId, videoData?.videoStatus, onUpdate]);

  const handleVideoGenerated = (newVideoData: any) => {
    setVideoData(newVideoData);
    onUpdate?.(newVideoData);
    setIsGeneratorOpen(false);
  };

  const handleRegenerateVideo = () => {
    setIsGeneratorOpen(true);
  };

  const togglePlayPause = () => {
    if (videoElement) {
      if (isPlaying) {
        videoElement.pause();
      } else {
        videoElement.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const toggleMute = () => {
    if (videoElement) {
      videoElement.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const handleVideoRef = (ref: HTMLVideoElement | null) => {
    setVideoElement(ref);
  };

  const renderVideoStatus = () => {
    // Handle both regular video data and comprehensive video data
    const videoUrl = videoData?.videoUrl || videoData?.finalVideoUrl;
    const isComprehensive = videoData?.type === 'video-ci-comprehensive';
    
    if (videoUrl) {
      return (
        <div className="aspect-video bg-black rounded-lg overflow-hidden relative">
          <video
            ref={handleVideoRef}
            className="w-full h-full object-cover"
            poster={videoData.thumbnailUrl}
            controls
          >
            <source src={videoUrl} type="video/mp4" />
            Your browser does not support the video tag.
          </video>
          
          {/* Video Status Badge */}
          <div className="absolute top-4 right-4">
            <Badge variant="secondary" className="bg-emerald-600 text-white">
              <CheckCircle className="w-3 h-3 mr-1" />
              {isComprehensive ? 'CI Video Ready' : 'Ready'}
            </Badge>
          </div>
          
          {/* Audio notice for comprehensive videos with TTS */}
          {isComprehensive && videoData?.audioUrl && (
            <div className="absolute bottom-4 left-4">
              <Badge variant="secondary" className="bg-blue-600 text-white">
                <Volume2 className="w-3 h-3 mr-1" />
                Audio Available
              </Badge>
            </div>
          )}
        </div>
      );
    }

    if (videoData?.videoStatus === 'pending') {
      return (
        <div className="aspect-video bg-gradient-to-br from-emerald-50 to-cyan-50 rounded-lg border-2 border-emerald-300 flex items-center justify-center">
          <div className="text-center">
            <div className="w-16 h-16 mx-auto mb-4 border-4 border-emerald-300 border-t-emerald-600 rounded-full animate-spin"></div>
            <h3 className="text-lg font-semibold text-emerald-800 mb-2">Generating Video with Luma Labs</h3>
            <p className="text-sm text-emerald-600 mb-4">
              AI is creating your educational video. This may take 2-5 minutes...
            </p>
            <Badge variant="outline" className="border-emerald-300 text-emerald-700">
              <Clock className="w-3 h-3 mr-1" />
              Processing
            </Badge>
          </div>
        </div>
      );
    }

    if (videoData?.videoStatus === 'failed') {
      return (
        <div className="aspect-video bg-gradient-to-br from-red-50 to-orange-50 rounded-lg border-2 border-red-300 flex items-center justify-center">
          <div className="text-center">
            <AlertCircle className="w-16 h-16 mx-auto mb-4 text-red-400" />
            <h3 className="text-lg font-semibold text-red-800 mb-2">Video Generation Failed</h3>
            <p className="text-sm text-red-600 mb-4">
              Unable to generate video with Luma Labs. Please try again.
            </p>
            <Button 
              onClick={handleRegenerateVideo}
              variant="outline"
              className="border-red-300 text-red-700 hover:bg-red-50"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Try Again
            </Button>
          </div>
        </div>
      );
    }

    // No video generated yet
    return (
      <div className="aspect-video bg-gradient-to-br from-emerald-50 to-cyan-50 rounded-lg border-2 border-emerald-300 flex items-center justify-center">
        <div className="text-center">
          <Play className="w-16 h-16 mx-auto mb-4 text-emerald-400" />
          <h3 className="text-lg font-semibold text-emerald-800 mb-2">AI-Generated CI Video</h3>
          <p className="text-sm text-emerald-600 mb-4">
            {videoData?.sceneContext || 'Generate immersive language learning videos with AI'}
          </p>
          <Button 
            onClick={() => setIsGeneratorOpen(true)}
            className="bg-emerald-600 hover:bg-emerald-700 text-white"
          >
            <Wand2 className="w-4 h-4 mr-2" />
            Generate Video Content
          </Button>
        </div>
      </div>
    );
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Video className="w-5 h-5 text-emerald-600" />
            <span>{videoData?.title || 'Comprehensible Input Video'}</span>
          </div>
          <div className="flex items-center gap-2">
            {videoData?.level && (
              <Badge variant="secondary" className="bg-emerald-100 text-emerald-800">
                {videoData.level}
              </Badge>
            )}
            {isEditing && (
              <div className="flex gap-1">
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => setIsGeneratorOpen(true)}
                  className="text-blue-600 hover:text-blue-700"
                >
                  <Edit3 className="w-4 h-4" />
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={onDelete}
                  className="text-red-600 hover:text-red-700"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            )}
          </div>
        </CardTitle>
        {videoData?.duration && (
          <p className="text-sm text-gray-600 flex items-center gap-1">
            <Clock className="w-4 h-4" />
            {videoData.duration}
          </p>
        )}
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Video Player */}
        {renderVideoStatus()}

        {/* Separate Audio Player for Comprehensive Videos */}
        {videoData?.type === 'video-ci-comprehensive' && videoData?.audioUrl && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-medium text-blue-900 mb-3 flex items-center gap-2">
              <Volume2 className="w-4 h-4" />
              Narration Audio (TTS)
            </h4>
            <p className="text-sm text-blue-800 mb-3">
              Listen to the AI-generated voice narration that includes all dialogue from the scenes. 
              You can play this alongside the video for enhanced comprehension.
            </p>
            <audio controls className="w-full">
              <source src={videoData.audioUrl} type="audio/mpeg" />
              Your browser does not support the audio element.
            </audio>
          </div>
        )}

        {/* Video Information */}
        {videoData?.script && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-medium text-blue-900 mb-2 flex items-center gap-2">
              <BookOpen className="w-4 h-4" />
              Script
            </h4>
            <p className="text-sm text-blue-800">{videoData.script}</p>
          </div>
        )}

        {/* Scene Context */}
        {videoData?.sceneContext && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4">
            <h4 className="font-medium text-emerald-900 mb-2 flex items-center gap-2">
              <Eye className="w-4 h-4" />
              Scene Context
            </h4>
            <p className="text-sm text-emerald-800">{videoData.sceneContext}</p>
          </div>
        )}

        {/* Comprehensive Video Scenes */}
        {videoData?.type === 'video-ci-comprehensive' && videoData?.scenes && (
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
            <h4 className="font-medium text-purple-900 mb-3 flex items-center gap-2">
              <Video className="w-4 h-4" />
              Scene Details ({videoData.scenes.length} scenes)
            </h4>
            <div className="space-y-3">
              {videoData.scenes.map((scene: any, index: number) => (
                <div key={scene.id || index} className="bg-white rounded-lg p-3 border border-purple-200">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-purple-900">Scene {index + 1}</span>
                    <Badge variant="secondary" className="bg-purple-100 text-purple-800">
                      {scene.duration}s
                    </Badge>
                  </div>
                  {scene.dialogue && (
                    <p className="text-sm text-purple-800 mb-1">
                      <strong>Dialogue:</strong> {scene.dialogue}
                    </p>
                  )}
                  {scene.visualContext && (
                    <p className="text-xs text-purple-600">
                      <strong>Context:</strong> {scene.visualContext}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Learning Objectives for Comprehensive Videos */}
        {videoData?.type === 'video-ci-comprehensive' && videoData?.learningObjectives && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <h4 className="font-medium text-yellow-900 mb-2 flex items-center gap-2">
              <BookOpen className="w-4 h-4" />
              Learning Objectives
            </h4>
            <p className="text-sm text-yellow-800">{videoData.learningObjectives}</p>
          </div>
        )}

        {/* Vocabulary */}
        {videoData?.vocabulary && videoData.vocabulary.length > 0 && (
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
            <h4 className="font-medium text-purple-900 mb-2">Key Vocabulary</h4>
            <div className="flex flex-wrap gap-2">
              {videoData.vocabulary.map((word: string, index: number) => (
                <Badge key={index} variant="secondary" className="bg-purple-100 text-purple-800">
                  {word}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Learning Goals */}
        {videoData?.learningGoals && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <h4 className="font-medium text-yellow-900 mb-2">Learning Goals</h4>
            <p className="text-sm text-yellow-800">{videoData.learningGoals}</p>
          </div>
        )}

        {/* Action Buttons for Editing */}
        {isEditing && videoData && (
          <div className="flex gap-2 justify-center pt-4">
            <Button
              onClick={handleRegenerateVideo}
              variant="outline"
              className="border-emerald-300 text-emerald-700 hover:bg-emerald-50"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Regenerate Video
            </Button>
          </div>
        )}
      </CardContent>

      {/* Video Generator Modal */}
      <VideoGeneratorModal
        isOpen={isGeneratorOpen}
        onClose={() => setIsGeneratorOpen(false)}
        onVideoGenerated={handleVideoGenerated}
      />
    </Card>
  );
};