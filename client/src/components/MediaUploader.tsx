
import React, { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { 
  Upload, 
  Image, 
  Video, 
  File, 
  X, 
  CheckCircle, 
  AlertCircle,
  Loader2
} from 'lucide-react';

interface MediaFile {
  id: string;
  file: File;
  url?: string;
  type: 'image' | 'video' | 'document';
  uploadProgress: number;
  status: 'pending' | 'uploading' | 'completed' | 'error';
  error?: string;
}

interface MediaUploaderProps {
  onUpload: (files: { url: string; type: string; name: string }[]) => void;
  acceptedTypes?: string[];
  maxFileSize?: number; // in MB
  maxFiles?: number;
  className?: string;
}

const MediaUploader: React.FC<MediaUploaderProps> = ({
  onUpload,
  acceptedTypes = ['image/*', 'video/*', '.pdf', '.doc', '.docx'],
  maxFileSize = 50,
  maxFiles = 5,
  className = ""
}) => {
  const [files, setFiles] = useState<MediaFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const generateId = () => Math.random().toString(36).substr(2, 9);

  const getFileType = (file: File): 'image' | 'video' | 'document' => {
    if (file.type.startsWith('image/')) return 'image';
    if (file.type.startsWith('video/')) return 'video';
    return 'document';
  };

  const validateFile = (file: File): string | null => {
    if (file.size > maxFileSize * 1024 * 1024) {
      return `File size must be less than ${maxFileSize}MB`;
    }
    
    const fileType = file.type;
    const isValidType = acceptedTypes.some(type => {
      if (type.includes('*')) {
        return fileType.startsWith(type.replace('*', ''));
      }
      return fileType === type || file.name.toLowerCase().endsWith(type);
    });
    
    if (!isValidType) {
      return 'File type not supported';
    }
    
    return null;
  };

  const uploadFile = async (mediaFile: MediaFile): Promise<void> => {
    try {
      setFiles(prev => prev.map(f => 
        f.id === mediaFile.id 
          ? { ...f, status: 'uploading', uploadProgress: 0 }
          : f
      ));

      // Simulate upload progress (replace with actual upload logic)
      const formData = new FormData();
      formData.append('file', mediaFile.file);

      // Mock upload with progress
      for (let progress = 0; progress <= 100; progress += 10) {
        await new Promise(resolve => setTimeout(resolve, 100));
        setFiles(prev => prev.map(f => 
          f.id === mediaFile.id 
            ? { ...f, uploadProgress: progress }
            : f
        ));
      }

      // Mock successful upload (replace with actual API call)
      const mockUrl = URL.createObjectURL(mediaFile.file);
      
      setFiles(prev => prev.map(f => 
        f.id === mediaFile.id 
          ? { ...f, status: 'completed', url: mockUrl, uploadProgress: 100 }
          : f
      ));

      toast({
        title: "Upload successful",
        description: `${mediaFile.file.name} has been uploaded successfully.`,
      });

    } catch (error) {
      setFiles(prev => prev.map(f => 
        f.id === mediaFile.id 
          ? { ...f, status: 'error', error: 'Upload failed' }
          : f
      ));
      
      toast({
        title: "Upload failed",
        description: `Failed to upload ${mediaFile.file.name}`,
        variant: "destructive",
      });
    }
  };

  const handleFiles = (fileList: FileList) => {
    const newFiles = Array.from(fileList);
    
    if (files.length + newFiles.length > maxFiles) {
      toast({
        title: "Too many files",
        description: `You can only upload up to ${maxFiles} files.`,
        variant: "destructive",
      });
      return;
    }

    const validFiles: MediaFile[] = [];
    
    newFiles.forEach(file => {
      const error = validateFile(file);
      if (error) {
        toast({
          title: "Invalid file",
          description: `${file.name}: ${error}`,
          variant: "destructive",
        });
        return;
      }

      const mediaFile: MediaFile = {
        id: generateId(),
        file,
        type: getFileType(file),
        uploadProgress: 0,
        status: 'pending'
      };
      
      validFiles.push(mediaFile);
    });

    if (validFiles.length > 0) {
      setFiles(prev => [...prev, ...validFiles]);
      
      // Start uploading files
      validFiles.forEach(uploadFile);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const removeFile = (id: string) => {
    setFiles(prev => prev.filter(f => f.id !== id));
  };

  const handleUploadComplete = () => {
    const completedFiles = files
      .filter(f => f.status === 'completed' && f.url)
      .map(f => ({
        url: f.url!,
        type: f.type,
        name: f.file.name
      }));
    
    if (completedFiles.length > 0) {
      onUpload(completedFiles);
      setFiles([]);
      toast({
        title: "Media added",
        description: `${completedFiles.length} file(s) added to your content.`,
      });
    }
  };

  const getFileIcon = (type: string) => {
    switch (type) {
      case 'image': return <Image className="h-8 w-8" />;
      case 'video': return <Video className="h-8 w-8" />;
      default: return <File className="h-8 w-8" />;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'error': return <AlertCircle className="h-4 w-4 text-red-500" />;
      case 'uploading': return <Loader2 className="h-4 w-4 animate-spin text-blue-500" />;
      default: return null;
    }
  };

  return (
    <div className={`space-y-4 ${className}`}>
      <Card
        className={`border-2 border-dashed p-8 text-center transition-colors ${
          isDragging ? 'border-primary bg-primary/5' : 'border-gray-300'
        }`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
      >
        <Upload className="h-12 w-12 mx-auto mb-4 text-gray-400" />
        <p className="text-lg font-medium mb-2">
          Drop files here or click to upload
        </p>
        <p className="text-sm text-gray-500 mb-4">
          Support for images, videos, and documents up to {maxFileSize}MB
        </p>
        <Button 
          onClick={() => fileInputRef.current?.click()}
          variant="outline"
        >
          Choose Files
        </Button>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept={acceptedTypes.join(',')}
          onChange={(e) => e.target.files && handleFiles(e.target.files)}
          className="hidden"
        />
      </Card>

      {files.length > 0 && (
        <div className="space-y-2">
          <h3 className="font-medium">Uploading Files</h3>
          {files.map(file => (
            <Card key={file.id} className="p-4">
              <div className="flex items-center gap-3">
                <div className="text-gray-500">
                  {getFileIcon(file.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{file.file.name}</p>
                  <p className="text-sm text-gray-500">
                    {(file.file.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                  {file.status === 'uploading' && (
                    <Progress value={file.uploadProgress} className="mt-2" />
                  )}
                  {file.status === 'error' && file.error && (
                    <p className="text-sm text-red-500 mt-1">{file.error}</p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {getStatusIcon(file.status)}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeFile(file.id)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
          
          {files.some(f => f.status === 'completed') && (
            <Button 
              onClick={handleUploadComplete}
              className="w-full"
            >
              Add {files.filter(f => f.status === 'completed').length} file(s) to content
            </Button>
          )}
        </div>
      )}
    </div>
  );
};

export default MediaUploader;
