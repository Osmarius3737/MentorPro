import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { 
  Video, 
  Upload, 
  Link, 
  Play, 
  Settings, 
  Trash2,
  Eye,
  Edit3,
  Globe,
  FileVideo,
  Youtube,
  ExternalLink
} from 'lucide-react';

interface VideoUploadContentBlockProps {
  content?: {
    videoUrl?: string;
    videoFile?: string;
    title?: string;
    description?: string;
    sourceType?: 'upload' | 'url';
    source?: string;
    videoType?: 'youtube' | 'external' | 'upload';
  };
  onUpdate?: (content: any) => void;
  onDelete?: () => void;
  isEditing?: boolean;
  blockId?: string;
}

const VideoUploadContentBlock: React.FC<VideoUploadContentBlockProps> = ({
  content = {},
  onUpdate,
  onDelete,
  isEditing = false,
  blockId
}) => {
  const [isEditMode, setIsEditMode] = useState(!content.videoUrl && !content.videoFile);
  const [videoUrl, setVideoUrl] = useState(content.videoUrl || '');
  const [videoFile, setVideoFile] = useState(content.videoFile || '');
  const [title, setTitle] = useState(content.title || '');
  const [description, setDescription] = useState(content.description || '');
  const [sourceType, setSourceType] = useState<'upload' | 'url'>(content.sourceType || 'url');
  const [showPreview, setShowPreview] = useState(false);

  const handleSave = () => {
    const updatedContent = {
      videoUrl: sourceType === 'url' ? videoUrl : '',
      videoFile: sourceType === 'upload' ? videoFile : '',
      title,
      description,
      sourceType,
      source: sourceType === 'url' ? videoUrl : videoFile,
      videoType: getVideoType(sourceType === 'url' ? videoUrl : videoFile)
    };
    
    onUpdate?.(updatedContent);
    setIsEditMode(false);
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setVideoFile(url);
      if (!title) {
        setTitle(file.name.replace(/\.[^/.]+$/, ""));
      }
    }
  };

  const getVideoType = (url: string): 'youtube' | 'external' | 'upload' => {
    if (url.includes('youtube.com') || url.includes('youtu.be')) {
      return 'youtube';
    }
    if (url.startsWith('blob:')) {
      return 'upload';
    }
    return 'external';
  };

  const getEmbedUrl = (url: string): string => {
    if (url.includes('youtube.com/watch?v=')) {
      const videoId = url.split('v=')[1].split('&')[0];
      return `https://www.youtube.com/embed/${videoId}`;
    }
    if (url.includes('youtu.be/')) {
      const videoId = url.split('youtu.be/')[1].split('?')[0];
      return `https://www.youtube.com/embed/${videoId}`;
    }
    return url;
  };

  const renderVideoPlayer = () => {
    const activeSource = sourceType === 'url' ? videoUrl : videoFile;
    const videoType = getVideoType(activeSource);

    if (!activeSource) return null;

    if (videoType === 'youtube') {
      return (
        <div className="aspect-video bg-gray-100 rounded-lg overflow-hidden">
          <iframe
            src={getEmbedUrl(activeSource)}
            className="w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      );
    }

    return (
      <div className="aspect-video bg-gray-100 rounded-lg overflow-hidden">
        <video
          src={activeSource}
          controls
          className="w-full h-full object-cover"
        />
      </div>
    );
  };

  if (isEditMode) {
    return (
      <Card className="border-l-4 border-l-cyan-500 bg-cyan-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-cyan-800">
            <Video className="w-5 h-5" />
            Video CI Block - Setup
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Source Type Selection */}
          <div className="grid grid-cols-2 gap-3">
            <Button
              variant={sourceType === 'url' ? 'default' : 'outline'}
              onClick={() => setSourceType('url')}
              className="flex items-center gap-2"
            >
              <Link className="w-4 h-4" />
              URL/YouTube
            </Button>
            <Button
              variant={sourceType === 'upload' ? 'default' : 'outline'}
              onClick={() => setSourceType('upload')}
              className="flex items-center gap-2"
            >
              <Upload className="w-4 h-4" />
              Upload File
            </Button>
          </div>

          {/* URL Input */}
          {sourceType === 'url' && (
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">
                Video URL (YouTube, Vimeo, or direct video link)
              </label>
              <Input
                type="url"
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                placeholder="https://youtube.com/watch?v=... or https://example.com/video.mp4"
                className="w-full"
              />
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <Youtube className="w-3 h-3" />
                <span>YouTube</span>
                <span>•</span>
                <ExternalLink className="w-3 h-3" />
                <span>External URLs</span>
              </div>
            </div>
          )}

          {/* File Upload */}
          {sourceType === 'upload' && (
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">
                Upload Video File
              </label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-cyan-400 transition-colors">
                <input
                  type="file"
                  accept="video/*"
                  onChange={handleFileUpload}
                  className="hidden"
                  id="video-upload"
                />
                <label htmlFor="video-upload" className="cursor-pointer">
                  <FileVideo className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                  <p className="text-sm text-gray-600">
                    Click to upload video file
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    MP4, MOV, AVI, WebM (max 100MB)
                  </p>
                </label>
              </div>
              {videoFile && (
                <div className="text-sm text-green-600 bg-green-50 p-2 rounded">
                  ✓ Video file uploaded successfully
                </div>
              )}
            </div>
          )}

          {/* Title and Description */}
          <div className="space-y-3">
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">
                Video Title
              </label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter video title..."
                className="w-full"
              />
            </div>
            
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">
                Description (Optional)
              </label>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe what students will learn from this video..."
                className="min-h-[80px] resize-none"
              />
            </div>
          </div>

          {/* Preview */}
          {(videoUrl || videoFile) && (
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">
                Preview
              </label>
              {renderVideoPlayer()}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex justify-end space-x-2 pt-4">
            <Button
              variant="outline"
              onClick={() => setIsEditMode(false)}
              disabled={!content.videoUrl && !content.videoFile}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={!videoUrl && !videoFile}
              className="bg-cyan-600 hover:bg-cyan-700"
            >
              Save Video
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Display Mode
  const activeSource = content.videoUrl || content.videoFile;
  const videoType = content.videoType || getVideoType(activeSource || '');

  return (
    <Card className="border-l-4 border-l-cyan-500">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Video className="w-5 h-5 text-cyan-600" />
            <CardTitle className="text-cyan-800">
              {content.title || 'Video CI Block'}
            </CardTitle>
            <Badge variant="secondary" className="text-xs">
              {videoType === 'youtube' && 'YouTube'}
              {videoType === 'external' && 'External'}
              {videoType === 'upload' && 'Uploaded'}
            </Badge>
          </div>
          {isEditing && (
            <div className="flex items-center space-x-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsEditMode(true)}
              >
                <Edit3 className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={onDelete}
                className="text-red-500 hover:text-red-700"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {activeSource ? (
          <div className="space-y-4">
            {renderVideoPlayer()}
            
            {content.description && (
              <div className="bg-gray-50 rounded-lg p-3">
                <p className="text-sm text-gray-700">{content.description}</p>
              </div>
            )}
            
            <div className="flex items-center justify-between text-sm text-gray-500">
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1">
                  <Globe className="w-3 h-3" />
                  {videoType === 'youtube' && 'YouTube Video'}
                  {videoType === 'external' && 'External Video'}
                  {videoType === 'upload' && 'Uploaded Video'}
                </span>
              </div>
              <Dialog open={showPreview} onOpenChange={setShowPreview}>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm">
                    <Eye className="w-4 h-4 mr-1" />
                    Preview
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-4xl">
                  <DialogHeader>
                    <DialogTitle>{content.title || 'Video Preview'}</DialogTitle>
                  </DialogHeader>
                  <div className="mt-4">
                    {renderVideoPlayer()}
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            <Video className="w-12 h-12 mx-auto mb-3 text-gray-300" />
            <p className="text-sm">No video content added yet</p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsEditMode(true)}
              className="mt-2"
            >
              <Upload className="w-4 h-4 mr-1" />
              Add Video
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default VideoUploadContentBlock;