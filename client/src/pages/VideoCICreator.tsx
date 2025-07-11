import React, { useState } from 'react';
import { useRoute, useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import VideoCIComprehensiveGenerator from '@/components/VideoCIComprehensiveGenerator';
import { VideoCIPlayer } from '@/components/VideoCIPlayer';
import { 
  ArrowLeft, 
  Save, 
  Video, 
  Sparkles,
  CheckCircle,
  AlertCircle
} from 'lucide-react';

export default function VideoCICreator() {
  const [, navigate] = useLocation();
  const [match, params] = useRoute('/courses/:courseId/video-ci-creator');
  const courseId = params?.courseId;
  
  const [videoData, setVideoData] = useState<any>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const { toast } = useToast();

  const handleGenerate = async (generatedData: any) => {
    setIsGenerating(true);
    setVideoData(generatedData);
    
    // The generation process continues in the background
    // The VideoCIPlayer will handle polling for completion
    setTimeout(() => {
      setIsGenerating(false);
    }, 2000);
  };

  const handleStatusUpdate = (status: string, videoUrl?: string) => {
    if (videoData) {
      setVideoData(prev => ({
        ...prev,
        videoStatus: status,
        videoUrl: videoUrl || prev.videoUrl
      }));
    }
  };

  const handleSaveLesson = async () => {
    if (!videoData || !courseId) {
      toast({
        title: "Cannot Save",
        description: "Please generate video content first",
        variant: "destructive"
      });
      return;
    }

    setIsSaving(true);
    
    try {
      const lessonData = {
        title: videoData.title || 'Video CI Lesson',
        description: videoData.sceneContext || 'AI-generated comprehensible input video',
        courseId: parseInt(courseId),
        content: {
          blocks: [{
            id: `video-ci-${Date.now()}`,
            type: 'video-ci',
            title: videoData.title || 'Video CI Lesson',
            content: videoData
          }]
        }
      };

      const response = await fetch('/api/lessons', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(lessonData),
      });

      if (!response.ok) {
        throw new Error('Failed to save lesson');
      }

      const savedLesson = await response.json();
      
      toast({
        title: "Lesson Saved",
        description: "Your Video CI lesson has been saved successfully!",
      });

      // Navigate back to course
      navigate(`/courses/${courseId}`);
      
    } catch (error: any) {
      console.error('Save lesson error:', error);
      toast({
        title: "Save Failed",
        description: error.message || "Failed to save lesson. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-cyan-50 to-blue-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate(`/courses/${courseId}`)}
                className="text-gray-600 hover:text-gray-900"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Course
              </Button>
              
              <div className="flex items-center gap-2">
                <Video className="w-6 h-6 text-emerald-600" />
                <h1 className="text-xl font-semibold text-gray-900">Video CI Creator</h1>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              {videoData && (
                <Button
                  onClick={handleSaveLesson}
                  disabled={isSaving}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  {isSaving ? (
                    <>
                      <div className="w-4 h-4 mr-2 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2" />
                      Save Lesson
                    </>
                  )}
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Generator Panel */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-emerald-600" />
                  Create Video CI
                </CardTitle>
                <p className="text-sm text-gray-600">
                  Generate AI-powered Comprehensible Input videos using Luma Labs
                </p>
              </CardHeader>
              <CardContent>
                <VideoCIComprehensiveGenerator 
                  onGenerate={handleGenerate}
                  onClose={() => navigate('/courses')}
                  language="english"
                />
              </CardContent>
            </Card>

            {/* Status Panel */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-blue-600" />
                  Generation Status
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {!videoData && (
                    <div className="flex items-center gap-2 text-gray-600">
                      <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                      <span className="text-sm">Ready to generate</span>
                    </div>
                  )}
                  
                  {videoData && (
                    <>
                      <div className="flex items-center gap-2 text-green-600">
                        <CheckCircle className="w-4 h-4" />
                        <span className="text-sm">Content generated</span>
                      </div>
                      
                      {videoData.videoStatus === 'pending' && (
                        <div className="flex items-center gap-2 text-blue-600">
                          <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                          <span className="text-sm">Video generating with Luma Labs...</span>
                        </div>
                      )}
                      
                      {videoData.videoStatus === 'completed' && (
                        <div className="flex items-center gap-2 text-green-600">
                          <CheckCircle className="w-4 h-4" />
                          <span className="text-sm">Video generation complete!</span>
                        </div>
                      )}
                      
                      {videoData.videoStatus === 'failed' && (
                        <div className="flex items-center gap-2 text-red-600">
                          <AlertCircle className="w-4 h-4" />
                          <span className="text-sm">Video generation failed</span>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Preview Panel */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Video className="w-5 h-5 text-emerald-600" />
                  Video Preview
                </CardTitle>
                <p className="text-sm text-gray-600">
                  Preview your generated Video CI lesson
                </p>
              </CardHeader>
              <CardContent>
                {videoData ? (
                  <VideoCIPlayer 
                    videoData={videoData}
                    isEditing={true}
                    onStatusUpdate={handleStatusUpdate}
                  />
                ) : (
                  <div className="aspect-video bg-gray-100 rounded-lg flex items-center justify-center">
                    <div className="text-center text-gray-500">
                      <Video className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                      <p className="text-sm">Generate content to see preview</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Instructions */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-blue-600" />
              How to Create Video CI
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-emerald-600 font-semibold">1</span>
                </div>
                <h3 className="font-medium text-gray-900 mb-2">Set Parameters</h3>
                <p className="text-sm text-gray-600">
                  Choose language, topic, scenario, and educational settings
                </p>
              </div>
              
              <div className="text-center">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-blue-600 font-semibold">2</span>
                </div>
                <h3 className="font-medium text-gray-900 mb-2">Generate Content</h3>
                <p className="text-sm text-gray-600">
                  AI creates script, vocabulary, and sends to Luma Labs for video
                </p>
              </div>
              
              <div className="text-center">
                <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-purple-600 font-semibold">3</span>
                </div>
                <h3 className="font-medium text-gray-900 mb-2">Save & Use</h3>
                <p className="text-sm text-gray-600">
                  Save the complete lesson to your course for students
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}