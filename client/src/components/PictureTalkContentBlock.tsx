import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Camera, 
  MessageCircle, 
  Volume2, 
  Trash2, 
  Edit3, 
  Upload,
  Sparkles,
  BookOpen,
  Eye,
  RefreshCw,
  Play,
  Pause
} from 'lucide-react';

interface PictureTalkData {
  id?: string;
  type: 'picture-talk';
  title: string;
  imageUrl?: string;
  imageName?: string;
  imagePrompt?: string;
  mode: 'describe' | 'qa' | 'story' | 'free-talk';
  language: string;
  level: string;
  focusArea: string;
  interactionStyle: 'socratic' | 'corrective' | 'encouraging';
  conversation?: Array<{
    role: 'ai' | 'user';
    content: string;
    timestamp: string;
  }>;
  vocabulary?: string[];
  summary?: string;
  audioUrl?: string;
  hasAudio?: boolean;
}

interface PictureTalkContentBlockProps {
  data?: PictureTalkData;
  isEditing?: boolean;
  onUpdate?: (data: PictureTalkData) => void;
  onDelete?: () => void;
}

export const PictureTalkContentBlock: React.FC<PictureTalkContentBlockProps> = ({
  data,
  isEditing = false,
  onUpdate,
  onDelete
}) => {
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentConversation, setCurrentConversation] = useState<Array<{role: 'ai' | 'user', content: string, timestamp: string}>>([]);
  const [userInput, setUserInput] = useState('');
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioElement, setAudioElement] = useState<HTMLAudioElement | null>(null);

  const [pictureTalkData, setPictureTalkData] = useState<PictureTalkData>(data || {
    type: 'picture-talk',
    title: 'Picture Talk Session',
    mode: 'describe',
    language: 'english',
    level: 'A2',
    focusArea: 'vocabulary',
    interactionStyle: 'encouraging',
    conversation: [],
    vocabulary: []
  });

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('image', file);

    try {
      setIsGenerating(true);
      const response = await fetch('/api/upload-image', {
        method: 'POST',
        body: formData,
        credentials: 'include'
      });

      if (!response.ok) {
        throw new Error('Failed to upload image');
      }

      const result = await response.json();
      setPictureTalkData(prev => ({
        ...prev,
        imageUrl: result.url,
        imageName: file.name
      }));
    } catch (error) {
      console.error('Image upload error:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const generateImage = async () => {
    if (!pictureTalkData.imagePrompt?.trim()) return;

    setIsGenerating(true);
    try {
      const response = await fetch('/api/ai/generate-image', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          prompt: pictureTalkData.imagePrompt,
          context: `Generate an image for language learning conversation practice. Focus: ${pictureTalkData.focusArea}, Level: ${pictureTalkData.level}`
        })
      });

      if (!response.ok) {
        throw new Error('Failed to generate image');
      }

      const result = await response.json();
      setPictureTalkData(prev => ({
        ...prev,
        imageUrl: result.url,
        imageName: `AI Generated: ${pictureTalkData.imagePrompt}`
      }));
    } catch (error) {
      console.error('Image generation error:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const startPictureTalk = async () => {
    if (!pictureTalkData.imageUrl) return;

    setIsGenerating(true);
    try {
      const response = await fetch('/api/ai/start-picture-talk', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          imageUrl: pictureTalkData.imageUrl,
          mode: pictureTalkData.mode,
          language: pictureTalkData.language,
          level: pictureTalkData.level,
          focusArea: pictureTalkData.focusArea,
          interactionStyle: pictureTalkData.interactionStyle
        })
      });

      if (!response.ok) {
        throw new Error('Failed to start picture talk');
      }

      const result = await response.json();
      const aiMessage = {
        role: 'ai' as const,
        content: result.message,
        timestamp: new Date().toISOString()
      };

      setCurrentConversation([aiMessage]);
      setPictureTalkData(prev => ({
        ...prev,
        conversation: [aiMessage],
        vocabulary: result.vocabulary || []
      }));
    } catch (error) {
      console.error('Picture talk error:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const sendMessage = async () => {
    if (!userInput.trim() || isGenerating) return;

    const userMessage = {
      role: 'user' as const,
      content: userInput,
      timestamp: new Date().toISOString()
    };

    const updatedConversation = [...currentConversation, userMessage];
    setCurrentConversation(updatedConversation);
    setUserInput('');

    try {
      setIsGenerating(true);
      const response = await fetch('/api/ai/continue-picture-talk', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          conversation: updatedConversation,
          imageUrl: pictureTalkData.imageUrl,
          mode: pictureTalkData.mode,
          language: pictureTalkData.language,
          level: pictureTalkData.level,
          focusArea: pictureTalkData.focusArea,
          interactionStyle: pictureTalkData.interactionStyle
        })
      });

      if (!response.ok) {
        throw new Error('Failed to continue conversation');
      }

      const result = await response.json();
      const aiMessage = {
        role: 'ai' as const,
        content: result.message,
        timestamp: new Date().toISOString()
      };

      const finalConversation = [...updatedConversation, aiMessage];
      setCurrentConversation(finalConversation);
      setPictureTalkData(prev => ({
        ...prev,
        conversation: finalConversation,
        vocabulary: [...(prev.vocabulary || []), ...(result.newVocabulary || [])]
      }));
    } catch (error) {
      console.error('Conversation error:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const generateAudio = async () => {
    if (!pictureTalkData.conversation || pictureTalkData.conversation.length === 0) return;

    try {
      setIsGenerating(true);
      const response = await fetch('/api/ai/generate-picture-talk-audio', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          conversation: pictureTalkData.conversation,
          language: pictureTalkData.language
        })
      });

      if (!response.ok) {
        throw new Error('Failed to generate audio');
      }

      const result = await response.json();
      setPictureTalkData(prev => ({
        ...prev,
        audioUrl: result.audioUrl,
        hasAudio: true
      }));
    } catch (error) {
      console.error('Audio generation error:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const playAudio = () => {
    if (!pictureTalkData.audioUrl) return;

    if (audioElement) {
      audioElement.pause();
      setAudioElement(null);
      setIsPlaying(false);
      return;
    }

    const audio = new Audio(pictureTalkData.audioUrl);
    audio.onended = () => {
      setIsPlaying(false);
      setAudioElement(null);
    };
    audio.play();
    setAudioElement(audio);
    setIsPlaying(true);
  };

  const saveSession = () => {
    if (onUpdate) {
      onUpdate(pictureTalkData);
    }
    setIsEditorOpen(false);
  };

  const modeLabels = {
    describe: 'Describe in Target Language',
    qa: 'Interactive Q&A',
    story: 'Narrate a Story',
    'free-talk': 'Free Talk'
  };

  if (isEditorOpen) {
    return (
      <Card className="w-full border-purple-200">
        <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50 border-b border-purple-200">
          <CardTitle className="flex items-center gap-2 text-purple-800">
            <Camera className="w-5 h-5" />
            Picture Talk Editor
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 space-y-6">
          {/* Basic Settings */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="title">Session Title</Label>
              <Input
                id="title"
                value={pictureTalkData.title}
                onChange={(e) => setPictureTalkData(prev => ({ ...prev, title: e.target.value }))}
                placeholder="e.g., Describing a City Scene"
              />
            </div>
            <div>
              <Label htmlFor="mode">Interaction Mode</Label>
              <Select value={pictureTalkData.mode} onValueChange={(value: any) => setPictureTalkData(prev => ({ ...prev, mode: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Select mode" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="describe">Describe in Target Language</SelectItem>
                  <SelectItem value="qa">Interactive Q&A</SelectItem>
                  <SelectItem value="story">Narrate a Story</SelectItem>
                  <SelectItem value="free-talk">Free Talk</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Language Settings */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="language">Target Language</Label>
              <Select value={pictureTalkData.language} onValueChange={(value) => setPictureTalkData(prev => ({ ...prev, language: value }))}>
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
            <div>
              <Label htmlFor="level">CEFR Level</Label>
              <Select value={pictureTalkData.level} onValueChange={(value) => setPictureTalkData(prev => ({ ...prev, level: value }))}>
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
            <div>
              <Label htmlFor="focusArea">Focus Area</Label>
              <Select value={pictureTalkData.focusArea} onValueChange={(value) => setPictureTalkData(prev => ({ ...prev, focusArea: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Select focus" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="vocabulary">Vocabulary</SelectItem>
                  <SelectItem value="grammar">Grammar</SelectItem>
                  <SelectItem value="culture">Culture</SelectItem>
                  <SelectItem value="pronunciation">Pronunciation</SelectItem>
                  <SelectItem value="conversation">Conversation</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Interaction Style */}
          <div>
            <Label htmlFor="interactionStyle">AI Teaching Style</Label>
            <Select value={pictureTalkData.interactionStyle} onValueChange={(value: any) => setPictureTalkData(prev => ({ ...prev, interactionStyle: value }))}>
              <SelectTrigger>
                <SelectValue placeholder="Select style" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="socratic">Socratic (More Questions)</SelectItem>
                <SelectItem value="corrective">Corrective (Active Feedback)</SelectItem>
                <SelectItem value="encouraging">Encouraging (Gentle Guidance)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Image Upload or Generate */}
          <div>
            <Label htmlFor="image">Image Source</Label>
            <div className="mt-2 space-y-3">
              <div className="flex items-center gap-4">
                <Input
                  id="image"
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={isGenerating}
                />
                {pictureTalkData.imageUrl && (
                  <Badge variant="secondary" className="bg-green-100 text-green-800">
                    Image uploaded
                  </Badge>
                )}
              </div>
              
              {/* AI Image Generation */}
              <div className="bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-200 rounded-lg p-4">
                <h4 className="font-medium text-purple-800 mb-3 flex items-center gap-2">
                  <Sparkles className="w-4 h-4" />
                  AI Image Generation
                </h4>
                <div className="space-y-3">
                  <div>
                    <Label htmlFor="imagePrompt">Describe the image you want to generate</Label>
                    <Input
                      id="imagePrompt"
                      placeholder="e.g., A busy street market, people walking in a park, family having dinner..."
                      value={pictureTalkData.imagePrompt || ''}
                      onChange={(e) => setPictureTalkData(prev => ({ ...prev, imagePrompt: e.target.value }))}
                      disabled={isGenerating}
                    />
                  </div>
                  <Button 
                    onClick={generateImage}
                    disabled={isGenerating || !pictureTalkData.imagePrompt?.trim()}
                    className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white"
                  >
                    {isGenerating ? (
                      <>
                        <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                        Generating Image...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4 mr-2" />
                        Generate AI Image
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* Image Preview */}
          {pictureTalkData.imageUrl && (
            <div className="bg-gray-50 rounded-lg p-4">
              <img 
                src={pictureTalkData.imageUrl} 
                alt="Picture Talk" 
                className="w-full max-w-md mx-auto rounded-lg shadow-sm"
              />
            </div>
          )}

          {/* Start Picture Talk */}
          {pictureTalkData.imageUrl && currentConversation.length === 0 && (
            <Button 
              onClick={startPictureTalk}
              disabled={isGenerating}
              className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white"
            >
              {isGenerating ? (
                <>
                  <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                  Starting Picture Talk...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 mr-2" />
                  Start Picture Talk Session
                </>
              )}
            </Button>
          )}

          {/* Conversation Interface */}
          {currentConversation.length > 0 && (
            <div className="space-y-4">
              <div className="bg-white border border-purple-200 rounded-lg p-4 max-h-80 overflow-y-auto">
                <h4 className="font-medium text-purple-900 mb-3 flex items-center gap-2">
                  <MessageCircle className="w-4 h-4" />
                  Conversation
                </h4>
                <div className="space-y-3">
                  {currentConversation.map((message, index) => (
                    <div 
                      key={index} 
                      className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div className={`max-w-xs px-3 py-2 rounded-lg ${
                        message.role === 'user' 
                          ? 'bg-purple-100 text-purple-800' 
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        <p className="text-sm">{message.content}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* User Input */}
              <div className="flex gap-2">
                <Input
                  value={userInput}
                  onChange={(e) => setUserInput(e.target.value)}
                  placeholder="Type your response..."
                  onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                  disabled={isGenerating}
                />
                <Button 
                  onClick={sendMessage}
                  disabled={isGenerating || !userInput.trim()}
                  className="bg-purple-600 hover:bg-purple-700"
                >
                  Send
                </Button>
              </div>
            </div>
          )}

          {/* Generate Audio */}
          {currentConversation.length > 0 && !pictureTalkData.hasAudio && (
            <Button 
              onClick={generateAudio}
              disabled={isGenerating}
              variant="outline"
              className="w-full border-purple-300 text-purple-700 hover:bg-purple-50"
            >
              <Volume2 className="w-4 h-4 mr-2" />
              Generate Audio Pronunciation
            </Button>
          )}

          {/* Vocabulary Display */}
          {pictureTalkData.vocabulary && pictureTalkData.vocabulary.length > 0 && (
            <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
              <h4 className="font-medium text-purple-900 mb-2">Key Vocabulary</h4>
              <div className="flex flex-wrap gap-2">
                {pictureTalkData.vocabulary.map((word, index) => (
                  <Badge key={index} variant="secondary" className="bg-purple-100 text-purple-800">
                    {word}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-2">
            <Button 
              onClick={saveSession}
              className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white"
            >
              Save Picture Talk Session
            </Button>
            <Button 
              onClick={() => setIsEditorOpen(false)}
              variant="outline"
              className="border-gray-300"
            >
              Cancel
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Camera className="w-5 h-5 text-purple-600" />
            <span>{pictureTalkData.title}</span>
          </div>
          <div className="flex items-center gap-2">
            {pictureTalkData.level && (
              <Badge variant="secondary" className="bg-purple-100 text-purple-800">
                {pictureTalkData.level}
              </Badge>
            )}
            {pictureTalkData.mode && (
              <Badge variant="secondary" className="bg-pink-100 text-pink-800">
                {modeLabels[pictureTalkData.mode]}
              </Badge>
            )}
            {isEditing && (
              <div className="flex gap-1">
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => setIsEditorOpen(true)}
                  className="text-purple-600 hover:text-purple-700"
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
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Image Display */}
        {pictureTalkData.imageUrl && (
          <div className="bg-gray-50 rounded-lg p-4">
            <img 
              src={pictureTalkData.imageUrl} 
              alt="Picture Talk" 
              className="w-full max-w-md mx-auto rounded-lg shadow-sm"
            />
          </div>
        )}

        {/* Audio Player */}
        {pictureTalkData.hasAudio && pictureTalkData.audioUrl && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Volume2 className="w-4 h-4 text-blue-600" />
                <span className="font-medium text-blue-900">Audio Pronunciation</span>
              </div>
              <Button
                onClick={playAudio}
                variant="outline"
                size="sm"
                className="border-blue-300 text-blue-700 hover:bg-blue-50"
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </Button>
            </div>
          </div>
        )}

        {/* Conversation Preview */}
        {pictureTalkData.conversation && pictureTalkData.conversation.length > 0 && (
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
            <h4 className="font-medium text-purple-900 mb-3 flex items-center gap-2">
              <MessageCircle className="w-4 h-4" />
              Conversation ({pictureTalkData.conversation.length} messages)
            </h4>
            <div className="space-y-2 max-h-40 overflow-y-auto">
              {pictureTalkData.conversation.slice(0, 3).map((message, index) => (
                <div key={index} className="text-sm">
                  <span className={`font-medium ${message.role === 'ai' ? 'text-purple-700' : 'text-blue-700'}`}>
                    {message.role === 'ai' ? 'AI: ' : 'User: '}
                  </span>
                  <span className="text-gray-800">{message.content}</span>
                </div>
              ))}
              {pictureTalkData.conversation.length > 3 && (
                <p className="text-xs text-gray-500 italic">
                  ...and {pictureTalkData.conversation.length - 3} more messages
                </p>
              )}
            </div>
          </div>
        )}

        {/* Vocabulary */}
        {pictureTalkData.vocabulary && pictureTalkData.vocabulary.length > 0 && (
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
            <h4 className="font-medium text-purple-900 mb-2">Key Vocabulary</h4>
            <div className="flex flex-wrap gap-2">
              {pictureTalkData.vocabulary.slice(0, 8).map((word, index) => (
                <Badge key={index} variant="secondary" className="bg-purple-100 text-purple-800">
                  {word}
                </Badge>
              ))}
              {pictureTalkData.vocabulary.length > 8 && (
                <Badge variant="secondary" className="bg-gray-100 text-gray-600">
                  +{pictureTalkData.vocabulary.length - 8} more
                </Badge>
              )}
            </div>
          </div>
        )}

        {/* Settings Summary */}
        <div className="bg-gray-50 rounded-lg p-4">
          <h4 className="font-medium text-gray-900 mb-2 flex items-center gap-2">
            <Eye className="w-4 h-4" />
            Session Settings
          </h4>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-600">Language:</span>
              <span className="ml-2 font-medium text-gray-800 capitalize">{pictureTalkData.language}</span>
            </div>
            <div>
              <span className="text-gray-600">Focus:</span>
              <span className="ml-2 font-medium text-gray-800 capitalize">{pictureTalkData.focusArea}</span>
            </div>
            <div>
              <span className="text-gray-600">Level:</span>
              <span className="ml-2 font-medium text-gray-800">{pictureTalkData.level}</span>
            </div>
            <div>
              <span className="text-gray-600">Style:</span>
              <span className="ml-2 font-medium text-gray-800 capitalize">{pictureTalkData.interactionStyle}</span>
            </div>
          </div>
        </div>

        {/* Generate Button for Empty State */}
        {!pictureTalkData.imageUrl && isEditing && (
          <Button 
            onClick={() => setIsEditorOpen(true)}
            className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white"
          >
            <Camera className="w-4 h-4 mr-2" />
            Create Picture Talk Session
          </Button>
        )}
      </CardContent>
    </Card>
  );
};

export default PictureTalkContentBlock;