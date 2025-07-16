import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { 
  Mic, 
  MicOff, 
  Play, 
  Pause, 
  Volume2, 
  BarChart3, 
  MessageSquare,
  Target,
  BookOpen,
  Zap,
  CheckCircle,
  XCircle,
  Loader2
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface ConversationMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  audioUrl?: string;
  timestamp: Date;
  analysis?: {
    pronunciation: number;
    grammar: number;
    vocabulary: number;
    fluency: number;
    feedback: string;
  };
}

interface VoicePracticeSession {
  id: string;
  language: string;
  level: string;
  topic: string;
  conversationHistory: ConversationMessage[];
}

interface VoicePracticeProps {
  onClose?: () => void;
}

const VoicePracticeAssistant: React.FC<VoicePracticeProps> = ({ onClose }) => {
  const [session, setSession] = useState<VoicePracticeSession | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const [audioChunks, setAudioChunks] = useState<Blob[]>([]);
  const [currentAudio, setCurrentAudio] = useState<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [textInput, setTextInput] = useState('');
  const [analytics, setAnalytics] = useState<any>(null);
  
  // Settings
  const [language, setLanguage] = useState('english');
  const [level, setLevel] = useState('beginner');
  const [topic, setTopic] = useState('daily_conversation');
  const [mode, setMode] = useState('conversation');
  
  const { toast } = useToast();

  const startSession = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/voice-practice/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ language, level, topic, mode })
      });
      
      if (!response.ok) {
        throw new Error('Failed to start session');
      }
      
      const data = await response.json();
      if (data.session) {
        setSession(data.session);
        
        // Play initial AI message
        if (data.session.initialMessage?.audioUrl) {
          playAudio(data.session.initialMessage.audioUrl);
        }
      }
      
      toast({
        title: "Voice Practice Started",
        description: `Ready to practice ${language} at ${level} level`,
      });
    } catch (error) {
      console.error('Start session error:', error);
      toast({
        title: "Error",
        description: "Failed to start voice practice session",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          setAudioChunks(prev => [...prev, event.data]);
        }
      };
      
      recorder.onstop = () => {
        stream.getTracks().forEach(track => track.stop());
        processRecording();
      };
      
      setMediaRecorder(recorder);
      setAudioChunks([]);
      recorder.start();
      setIsRecording(true);
      
      toast({
        title: "Recording Started",
        description: "Speak clearly into your microphone",
      });
    } catch (error) {
      console.error('Recording error:', error);
      toast({
        title: "Error",
        description: "Failed to start recording. Please check microphone permissions.",
        variant: "destructive",
      });
    }
  };

  const stopRecording = () => {
    if (mediaRecorder) {
      mediaRecorder.stop();
      setIsRecording(false);
      setMediaRecorder(null);
    }
  };

  const processRecording = async () => {
    if (audioChunks.length === 0) return;
    
    try {
      setIsLoading(true);
      const audioBlob = new Blob(audioChunks, { type: 'audio/wav' });
      const formData = new FormData();
      formData.append('audio', audioBlob, 'recording.wav');
      formData.append('sessionId', session?.id || '');
      formData.append('language', language);
      formData.append('level', level);
      formData.append('topic', topic);
      formData.append('mode', mode);
      
      const response = await fetch('/api/voice-practice/process', {
        method: 'POST',
        body: formData
      });
      
      if (!response.ok) {
        throw new Error('Failed to process recording');
      }
      
      const data = await response.json();
      
      // Update conversation history
      if (session) {
        const updatedSession = await fetchSession(session.id);
        if (updatedSession) {
          setSession(updatedSession);
          
          // Play AI response
          const latestMessage = updatedSession.conversationHistory[updatedSession.conversationHistory.length - 1];
          if (latestMessage.role === 'assistant' && latestMessage.audioUrl) {
            playAudio(latestMessage.audioUrl);
          }
        }
      }
      
      setAudioChunks([]);
    } catch (error) {
      console.error('Process recording error:', error);
      toast({
        title: "Error",
        description: "Failed to process your recording",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const sendTextInput = async () => {
    if (!textInput.trim() || !session) return;
    
    try {
      setIsLoading(true);
      const response = await fetch('/api/voice-practice/process', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: session.id,
          textInput: textInput.trim(),
          language,
          level,
          topic,
          mode
        })
      });
      
      if (!response.ok) {
        throw new Error('Failed to process text input');
      }
      
      const data = await response.json();
      
      // Update conversation history
      const updatedSession = await fetchSession(session.id);
      if (updatedSession) {
        setSession(updatedSession);
        
        // Play AI response
        const latestMessage = updatedSession.conversationHistory[updatedSession.conversationHistory.length - 1];
        if (latestMessage.role === 'assistant' && latestMessage.audioUrl) {
          playAudio(latestMessage.audioUrl);
        }
      }
      
      setTextInput('');
    } catch (error) {
      console.error('Send text error:', error);
      toast({
        title: "Error",
        description: "Failed to send text message",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const fetchSession = async (sessionId: string): Promise<VoicePracticeSession | null> => {
    try {
      const response = await fetch(`/api/voice-practice/session/${sessionId}`);
      if (!response.ok) return null;
      
      const data = await response.json();
      return data.session;
    } catch (error) {
      console.error('Fetch session error:', error);
      return null;
    }
  };

  const playAudio = (audioUrl: string) => {
    if (currentAudio) {
      currentAudio.pause();
    }
    
    const audio = new Audio(audioUrl);
    audio.onplay = () => setIsPlaying(true);
    audio.onended = () => setIsPlaying(false);
    audio.onerror = () => {
      console.error('Audio playback error');
      setIsPlaying(false);
    };
    
    setCurrentAudio(audio);
    audio.play();
  };

  const fetchAnalytics = async () => {
    if (!session) return;
    
    try {
      const response = await fetch(`/api/voice-practice/analytics/${session.id}`);
      if (!response.ok) return;
      
      const data = await response.json();
      setAnalytics(data.analytics);
    } catch (error) {
      console.error('Fetch analytics error:', error);
    }
  };

  const endSession = async () => {
    if (!session) return;
    
    try {
      await fetch(`/api/voice-practice/session/${session.id}`, {
        method: 'DELETE'
      });
      
      setSession(null);
      setAnalytics(null);
      
      toast({
        title: "Session Ended",
        description: "Your voice practice session has been completed",
      });
    } catch (error) {
      console.error('End session error:', error);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreIcon = (score: number) => {
    if (score >= 80) return <CheckCircle className="w-4 h-4 text-green-600" />;
    if (score >= 60) return <Target className="w-4 h-4 text-yellow-600" />;
    return <XCircle className="w-4 h-4 text-red-600" />;
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Voice Practice Assistant</h1>
        {onClose && (
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        )}
      </div>

      {!session ? (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Mic className="w-5 h-5" />
              Start Voice Practice Session
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  Language
                </label>
                <Select value={language} onValueChange={setLanguage}>
                  <SelectTrigger>
                    <SelectValue />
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
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  Level
                </label>
                <Select value={level} onValueChange={setLevel}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="beginner">Beginner</SelectItem>
                    <SelectItem value="intermediate">Intermediate</SelectItem>
                    <SelectItem value="advanced">Advanced</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  Topic
                </label>
                <Select value={topic} onValueChange={setTopic}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="daily_conversation">Daily Conversation</SelectItem>
                    <SelectItem value="business">Business</SelectItem>
                    <SelectItem value="travel">Travel</SelectItem>
                    <SelectItem value="food">Food & Dining</SelectItem>
                    <SelectItem value="shopping">Shopping</SelectItem>
                    <SelectItem value="health">Health & Medical</SelectItem>
                    <SelectItem value="education">Education</SelectItem>
                    <SelectItem value="technology">Technology</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  Practice Mode
                </label>
                <Select value={mode} onValueChange={setMode}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="conversation">Conversation</SelectItem>
                    <SelectItem value="pronunciation">Pronunciation</SelectItem>
                    <SelectItem value="vocabulary">Vocabulary</SelectItem>
                    <SelectItem value="grammar">Grammar</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Button 
              onClick={startSession} 
              disabled={isLoading}
              className="w-full"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Starting Session...
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 mr-2" />
                  Start Practice Session
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {/* Session Header */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <MessageSquare className="w-5 h-5" />
                    {session.language.charAt(0).toUpperCase() + session.language.slice(1)} Practice
                  </CardTitle>
                  <div className="flex items-center gap-2 mt-2">
                    <Badge variant="secondary">{session.level}</Badge>
                    <Badge variant="outline">{session.topic}</Badge>
                    <Badge variant="outline">{mode}</Badge>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" onClick={fetchAnalytics}>
                    <BarChart3 className="w-4 h-4 mr-2" />
                    Analytics
                  </Button>
                  <Button variant="outline" size="sm" onClick={endSession}>
                    End Session
                  </Button>
                </div>
              </div>
            </CardHeader>
          </Card>

          {/* Conversation History */}
          <Card>
            <CardHeader>
              <CardTitle>Conversation</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {session?.conversationHistory?.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <MessageSquare className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                    <p>Start practicing by recording your voice or typing a message!</p>
                  </div>
                ) : (
                  session?.conversationHistory?.map((message) => (
                    <div
                    key={message.id}
                    className={`p-4 rounded-lg ${
                      message.role === 'user' 
                        ? 'bg-blue-50 border-l-4 border-blue-500' 
                        : 'bg-gray-50 border-l-4 border-gray-500'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <Badge variant={message.role === 'user' ? 'default' : 'secondary'}>
                        {message.role === 'user' ? 'You' : 'AI Assistant'}
                      </Badge>
                      {message.audioUrl && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => playAudio(message.audioUrl!)}
                        >
                          <Volume2 className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                    <p className="text-gray-900">{message.content}</p>
                    
                    {message.analysis && (
                      <div className="mt-3 p-3 bg-white rounded border">
                        <div className="grid grid-cols-2 gap-4 mb-2">
                          <div className="flex items-center gap-2">
                            {getScoreIcon(message.analysis.pronunciation)}
                            <span className="text-sm">Pronunciation:</span>
                            <span className={`font-medium ${getScoreColor(message.analysis.pronunciation)}`}>
                              {message.analysis.pronunciation}%
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            {getScoreIcon(message.analysis.grammar)}
                            <span className="text-sm">Grammar:</span>
                            <span className={`font-medium ${getScoreColor(message.analysis.grammar)}`}>
                              {message.analysis.grammar}%
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            {getScoreIcon(message.analysis.vocabulary)}
                            <span className="text-sm">Vocabulary:</span>
                            <span className={`font-medium ${getScoreColor(message.analysis.vocabulary)}`}>
                              {message.analysis.vocabulary}%
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            {getScoreIcon(message.analysis.fluency)}
                            <span className="text-sm">Fluency:</span>
                            <span className={`font-medium ${getScoreColor(message.analysis.fluency)}`}>
                              {message.analysis.fluency}%
                            </span>
                          </div>
                        </div>
                        <p className="text-sm text-gray-600 mt-2">{message.analysis.feedback}</p>
                      </div>
                    )}
                  </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>

          {/* Input Controls */}
          <Card>
            <CardHeader>
              <CardTitle>Your Response</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-4">
                <Button
                  variant={isRecording ? "destructive" : "default"}
                  onClick={isRecording ? stopRecording : startRecording}
                  disabled={isLoading}
                >
                  {isRecording ? (
                    <>
                      <MicOff className="w-4 h-4 mr-2" />
                      Stop Recording
                    </>
                  ) : (
                    <>
                      <Mic className="w-4 h-4 mr-2" />
                      Start Recording
                    </>
                  )}
                </Button>
                
                {isLoading && (
                  <div className="flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span className="text-sm text-gray-600">Processing...</span>
                  </div>
                )}
                
                {isPlaying && (
                  <div className="flex items-center gap-2">
                    <Volume2 className="w-4 h-4" />
                    <span className="text-sm text-gray-600">Playing...</span>
                  </div>
                )}
              </div>

              <Separator />

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">
                  Or type your response:
                </label>
                <div className="flex gap-2">
                  <Textarea
                    value={textInput}
                    onChange={(e) => setTextInput(e.target.value)}
                    placeholder="Type your response here..."
                    className="flex-1"
                    rows={3}
                  />
                  <Button
                    onClick={sendTextInput}
                    disabled={!textInput.trim() || isLoading}
                  >
                    <Zap className="w-4 h-4 mr-2" />
                    Send
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Analytics */}
          {analytics && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5" />
                  Session Analytics
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-medium mb-4">Performance Scores</h4>
                    <div className="space-y-3">
                      {Object.entries(analytics.averageScores).map(([key, score]) => (
                        <div key={key} className="flex items-center gap-3">
                          <span className="w-24 text-sm capitalize">{key}:</span>
                          <div className="flex-1">
                            <Progress value={score as number} className="h-2" />
                          </div>
                          <span className={`font-medium ${getScoreColor(score as number)}`}>
                            {score}%
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-medium mb-4">Session Stats</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm">Messages:</span>
                        <span className="font-medium">{analytics.messageCount}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Duration:</span>
                        <span className="font-medium">
                          {Math.round(analytics.duration / 60000)}min
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Overall Score:</span>
                        <span className={`font-medium ${getScoreColor(analytics.overallScore)}`}>
                          {analytics.overallScore}%
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
};

export default VoicePracticeAssistant;