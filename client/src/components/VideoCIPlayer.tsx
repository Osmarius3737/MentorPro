import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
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
  BookOpen
} from 'lucide-react';

interface VideoCIPlayerProps {
  videoData: any;
  isEditing?: boolean;
  onStatusUpdate?: (status: string, videoUrl?: string) => void;
}

export const VideoCIPlayer: React.FC<VideoCIPlayerProps> = ({ 
  videoData, 
  isEditing = false, 
  onStatusUpdate 
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [videoElement, setVideoElement] = useState<HTMLVideoElement | null>(null);
  const [pollingInterval, setPollingInterval] = useState<NodeJS.Timeout | null>(null);

  // Poll for video status if pending
  useEffect(() => {
    if (videoData?.generationId && videoData?.videoStatus === 'pending') {
      const pollStatus = async () => {
        try {
          const response = await fetch(`/api/ai/video-status/${videoData.generationId}`);
          if (response.ok) {
            const result = await response.json();
            
            if (result.status === 'completed' && result.videoUrl) {
              onStatusUpdate?.('completed', result.videoUrl);
              if (pollingInterval) {
                clearInterval(pollingInterval);
                setPollingInterval(null);
              }
            } else if (result.status === 'failed') {
              onStatusUpdate?.('failed');
              if (pollingInterval) {
                clearInterval(pollingInterval);
                setPollingInterval(null);
              }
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
  }, [videoData?.generationId, videoData?.videoStatus, onStatusUpdate]);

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

  const handleTimeUpdate = () => {
    if (videoElement) {
      setCurrentTime(videoElement.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (videoElement) {
      setDuration(videoElement.duration);
    }
  };

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const handleVideoRef = (ref: HTMLVideoElement | null) => {
    setVideoElement(ref);
    if (ref) {
      ref.addEventListener('timeupdate', handleTimeUpdate);
      ref.addEventListener('loadedmetadata', handleLoadedMetadata);
    }
  };

  const renderVideoStatus = () => {
    if (videoData?.videoUrl) {
      return (
        <div className="aspect-video bg-black rounded-lg overflow-hidden relative">
          <video
            ref={handleVideoRef}
            className="w-full h-full object-cover"
            poster={videoData.thumbnailUrl}
            controls
          >
            <source src={videoData.videoUrl} type="video/mp4" />
            Your browser does not support the video tag.
          </video>
          
          {/* Video Controls Overlay */}
          <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between bg-black bg-opacity-50 rounded-lg p-2">
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="bg-emerald-600 text-white">
                <CheckCircle className="w-3 h-3 mr-1" />
                Ready
              </Badge>
              <span className="text-white text-sm">
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={toggleMute}
                className="text-white hover:bg-white hover:bg-opacity-20"
              >
                {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </Button>
            </div>
          </div>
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
            <Badge variant="outline" className="border-red-300 text-red-700">
              <AlertCircle className="w-3 h-3 mr-1" />
              Failed
            </Badge>
          </div>
        </div>
      );
    }

    // Default state - no video yet
    return (
      <div className="aspect-video bg-gradient-to-br from-emerald-50 to-cyan-50 rounded-lg border-2 border-emerald-300 flex items-center justify-center">
        <div className="text-center">
          <Play className="w-16 h-16 mx-auto mb-4 text-emerald-400" />
          <h3 className="text-lg font-semibold text-emerald-800 mb-2">AI-Generated CI Video</h3>
          <p className="text-sm text-emerald-600 mb-4">
            {videoData?.sceneContext || 'Immersive language learning experience with natural conversation and visual context'}
          </p>
          <Badge variant="outline" className="border-emerald-300 text-emerald-700">
            <Video className="w-3 h-3 mr-1" />
            Ready to Generate
          </Badge>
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
            <span>{videoData?.title || 'Video CI Lesson'}</span>
          </div>
          {videoData?.level && (
            <Badge variant="secondary" className="bg-emerald-100 text-emerald-800">
              {videoData.level}
            </Badge>
          )}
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
      </CardContent>
    </Card>
  );
};