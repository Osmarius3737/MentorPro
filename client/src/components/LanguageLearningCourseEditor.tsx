import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  ArrowLeft, 
  Plus, 
  Save, 
  Eye, 
  Globe, 
  BookOpen, 
  Target,
  Edit,
  Trash2,
  Languages,
  Wand2,
  Sparkles,
  Bot,
  Zap,
  RefreshCw,
  Brain,
  MessageCircle,
  Lightbulb,
  Map,
  Users,
  Coffee,
  Music,
  Camera,
  Compass,
  Heart,
  Star,
  Crown,
  Flame,
  Clock
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';

interface LanguageLearningCourseEditorProps {
  course: any;
  lessons: any[];
  onSave: (course: any) => void;
  onCancel: () => void;
  onEditLesson: (lessonId: number) => void;
  onCreateLesson: () => void;
}

interface VocabularyItem {
  word: string;
  translation: string;
  definition: string;
}

interface ComprehensionQuestion {
  question: string;
  options: string[];
  correctAnswer: number;
}

interface LessonForm {
  title: string;
  lessonText: string;
  vocabulary: VocabularyItem[];
  targetWords: string[];
  comprehensionQuestions: ComprehensionQuestion[];
  difficulty: 'beginner' | 'intermediate' | 'advanced';
}

function LanguageLearningCourseEditor({
  course,
  lessons,
  onSave,
  onCancel,
  onEditLesson,
  onCreateLesson
}: LanguageLearningCourseEditorProps) {
  const { toast } = useToast();
  const [showLessonForm, setShowLessonForm] = useState(false);
  const [editingLesson, setEditingLesson] = useState<any>(null);
  const [lessonForm, setLessonForm] = useState<LessonForm>({
    title: '',
    lessonText: '',
    vocabulary: [],
    targetWords: [],
    comprehensionQuestions: [],
    difficulty: 'beginner'
  });
  const [newVocabWord, setNewVocabWord] = useState('');
  const [newVocabTranslation, setNewVocabTranslation] = useState('');
  const [newVocabDefinition, setNewVocabDefinition] = useState('');
  const [isGeneratingLesson, setIsGeneratingLesson] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [targetLanguage, setTargetLanguage] = useState('');
  const [lessonTopic, setLessonTopic] = useState('');

  const handleAddVocabulary = () => {
    if (newVocabWord.trim() && newVocabTranslation.trim()) {
      const newVocab: VocabularyItem = {
        word: newVocabWord.trim(),
        translation: newVocabTranslation.trim(),
        definition: newVocabDefinition.trim() || `Definition for ${newVocabWord}`
      };
      
      setLessonForm(prev => ({
        ...prev,
        vocabulary: [...prev.vocabulary, newVocab],
        targetWords: [...prev.targetWords, newVocab.word]
      }));
      
      setNewVocabWord('');
      setNewVocabTranslation('');
      setNewVocabDefinition('');
    }
  };

  const handleRemoveVocabulary = (index: number) => {
    const wordToRemove = lessonForm.vocabulary[index].word;
    setLessonForm(prev => ({
      ...prev,
      vocabulary: prev.vocabulary.filter((_, i) => i !== index),
      targetWords: prev.targetWords.filter(word => word !== wordToRemove)
    }));
  };

  const handleAddComprehensionQuestion = () => {
    const newQuestion: ComprehensionQuestion = {
      question: '',
      options: ['', '', '', ''],
      correctAnswer: 0
    };
    
    setLessonForm(prev => ({
      ...prev,
      comprehensionQuestions: [...prev.comprehensionQuestions, newQuestion]
    }));
  };

  const handleUpdateComprehensionQuestion = (index: number, field: string, value: any) => {
    setLessonForm(prev => ({
      ...prev,
      comprehensionQuestions: prev.comprehensionQuestions.map((q, i) => 
        i === index ? { ...q, [field]: value } : q
      )
    }));
  };

  const handleRemoveComprehensionQuestion = (index: number) => {
    setLessonForm(prev => ({
      ...prev,
      comprehensionQuestions: prev.comprehensionQuestions.filter((_, i) => i !== index)
    }));
  };

  const handleSaveLesson = async () => {
    try {
      const lessonData = {
        title: lessonForm.title,
        content: {
          type: 'lesson',
          lessonText: lessonForm.lessonText,
          vocabulary: lessonForm.vocabulary,
          targetWords: lessonForm.targetWords,
          comprehensionQuestions: lessonForm.comprehensionQuestions,
          difficulty: lessonForm.difficulty,
          wordCount: lessonForm.lessonText.split(' ').length,
          estimatedReadingTime: Math.ceil(lessonForm.lessonText.split(' ').length / 200 * 60) // words per minute
        },
        courseId: course.id
      };

      if (editingLesson) {
        await apiRequest('PUT', `/api/lessons/${editingLesson.id}`, lessonData);
        toast({
          title: "Lesson Updated",
          description: "Your language learning lesson has been updated successfully."
        });
      } else {
        await apiRequest('POST', '/api/lessons', lessonData);
        toast({
          title: "Lesson Created",
          description: "Your language learning lesson has been created successfully."
        });
      }

      // Reset form and close
      setLessonForm({
        title: '',
        lessonText: '',
        vocabulary: [],
        targetWords: [],
        comprehensionQuestions: [],
        difficulty: 'beginner'
      });
      setShowLessonForm(false);
      setEditingLesson(null);
      
      // Refresh the page to show updated lessons
      window.location.reload();
      
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save lesson. Please try again.",
        variant: "destructive"
      });
    }
  };

  const handleGenerateAILesson = async () => {
    if (!lessonTopic.trim() || !targetLanguage.trim()) {
      toast({
        title: "Missing Information",
        description: "Please specify both the lesson topic and target language.",
        variant: "destructive"
      });
      return;
    }

    setIsGeneratingLesson(true);
    try {
      const response = await apiRequest('POST', '/api/ai/generate-language-lesson', {
        topic: lessonTopic,
        language: targetLanguage,
        difficulty: lessonForm.difficulty,
        prompt: aiPrompt
      });

      const generatedLesson = await response.json();

      setLessonForm(prev => ({
        ...prev,
        title: generatedLesson.title || `${lessonTopic} - ${targetLanguage}`,
        lessonText: generatedLesson.text || '',
        vocabulary: generatedLesson.vocabulary || [],
        targetWords: generatedLesson.targetWords || [],
        comprehensionQuestions: generatedLesson.comprehensionQuestions || []
      }));

      toast({
        title: "Lesson Generated",
        description: "AI has created your language lesson with vocabulary and comprehension questions."
      });
    } catch (error) {
      toast({
        title: "Generation Failed",
        description: "Failed to generate lesson. Please try again or create manually.",
        variant: "destructive"
      });
    } finally {
      setIsGeneratingLesson(false);
    }
  };

  const handleCreateNewLesson = () => {
    setEditingLesson(null);
    setLessonForm({
      title: '',
      lessonText: '',
      vocabulary: [],
      targetWords: [],
      comprehensionQuestions: [],
      difficulty: 'beginner'
    });
    setShowLessonForm(true);
  };

  if (showLessonForm) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-cyan-50">
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center gap-4 mb-8">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowLessonForm(false)}
                className="text-emerald-600 hover:text-emerald-700"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Course
              </Button>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  {editingLesson ? 'Edit Lesson' : 'Create New Lesson'}
                </h1>
                <p className="text-gray-600">Design an interactive reading lesson with vocabulary and comprehension</p>
              </div>
            </div>

            <div className="space-y-8">
              {/* AI Lesson Generator */}
              <Card className="border-2 border-emerald-200 bg-gradient-to-r from-emerald-50 to-cyan-50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-emerald-700">
                    <Sparkles className="w-5 h-5" />
                    AI Lesson Generator
                    <Badge variant="outline" className="ml-2 text-emerald-600 border-emerald-300">
                      <Bot className="w-3 h-3 mr-1" />
                      Powered by Mentor AI
                    </Badge>
                  </CardTitle>
                  <p className="text-emerald-600 text-sm">
                    Generate complete lessons with reading text, vocabulary, and comprehension questions using AI
                  </p>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="target-language" className="text-emerald-700">Target Language</Label>
                      <Input
                        id="target-language"
                        value={targetLanguage}
                        onChange={(e) => setTargetLanguage(e.target.value)}
                        placeholder="e.g., Spanish, French, German"
                        className="border-emerald-200 focus:border-emerald-400"
                      />
                    </div>
                    <div>
                      <Label htmlFor="lesson-topic" className="text-emerald-700">Lesson Topic</Label>
                      <Input
                        id="lesson-topic"
                        value={lessonTopic}
                        onChange={(e) => setLessonTopic(e.target.value)}
                        placeholder="e.g., At the Restaurant, Family Life, Travel"
                        className="border-emerald-200 focus:border-emerald-400"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor="ai-prompt" className="text-emerald-700">Additional Instructions (optional)</Label>
                    <Textarea
                      id="ai-prompt"
                      value={aiPrompt}
                      onChange={(e) => setAiPrompt(e.target.value)}
                      placeholder="Any specific requirements or style preferences for the lesson..."
                      rows={3}
                      className="border-emerald-200 focus:border-emerald-400"
                    />
                  </div>

                  <div className="flex gap-4">
                    <Button 
                      onClick={handleGenerateAILesson}
                      disabled={isGeneratingLesson || !targetLanguage.trim() || !lessonTopic.trim()}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white flex-1"
                    >
                      {isGeneratingLesson ? (
                        <>
                          <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                          Generating Lesson...
                        </>
                      ) : (
                        <>
                          <Wand2 className="w-4 h-4 mr-2" />
                          Generate AI Lesson
                        </>
                      )}
                    </Button>
                    <Button 
                      variant="outline" 
                      onClick={() => {
                        setLessonForm({
                          title: '',
                          lessonText: '',
                          vocabulary: [],
                          targetWords: [],
                          comprehensionQuestions: [],
                          difficulty: 'beginner'
                        });
                        setTargetLanguage('');
                        setLessonTopic('');
                        setAiPrompt('');
                      }}
                      className="border-emerald-300 text-emerald-700 hover:bg-emerald-50"
                    >
                      <RefreshCw className="w-4 h-4 mr-2" />
                      Reset Form
                    </Button>
                  </div>

                  {isGeneratingLesson && (
                    <div className="flex items-center gap-2 p-4 bg-emerald-100 rounded-lg">
                      <Brain className="w-5 h-5 text-emerald-600 animate-pulse" />
                      <span className="text-emerald-700 font-medium">
                        AI is creating your lesson with vocabulary and comprehension questions...
                      </span>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Lesson Basics */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BookOpen className="w-5 h-5" />
                    Lesson Basics
                    {lessonForm.title && (
                      <Badge variant="outline" className="ml-2">
                        <Lightbulb className="w-3 h-3 mr-1" />
                        {lessonForm.lessonText ? 'AI Generated' : 'Manual Entry'}
                      </Badge>
                    )}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="lesson-title">Lesson Title</Label>
                    <Input
                      id="lesson-title"
                      value={lessonForm.title}
                      onChange={(e) => setLessonForm(prev => ({ ...prev, title: e.target.value }))}
                      placeholder="e.g., At the Restaurant - Au Restaurant"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="difficulty">Difficulty Level</Label>
                    <select
                      id="difficulty"
                      value={lessonForm.difficulty}
                      onChange={(e) => setLessonForm(prev => ({ ...prev, difficulty: e.target.value as any }))}
                      className="w-full p-2 border border-gray-300 rounded-md"
                    >
                      <option value="beginner">Beginner</option>
                      <option value="intermediate">Intermediate</option>
                      <option value="advanced">Advanced</option>
                    </select>
                  </div>

                  <div>
                    <Label htmlFor="lesson-text">Reading Text</Label>
                    <Textarea
                      id="lesson-text"
                      value={lessonForm.lessonText}
                      onChange={(e) => setLessonForm(prev => ({ ...prev, lessonText: e.target.value }))}
                      placeholder="Enter the text that students will read. Make it engaging and appropriate for the difficulty level."
                      rows={8}
                    />
                    <p className="text-sm text-gray-600 mt-2">
                      Word count: {lessonForm.lessonText.split(' ').filter(w => w.length > 0).length}
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Vocabulary */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Languages className="w-5 h-5" />
                    Vocabulary
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <Label htmlFor="vocab-word">Word</Label>
                      <Input
                        id="vocab-word"
                        value={newVocabWord}
                        onChange={(e) => setNewVocabWord(e.target.value)}
                        placeholder="palabra"
                      />
                    </div>
                    <div>
                      <Label htmlFor="vocab-translation">Translation</Label>
                      <Input
                        id="vocab-translation"
                        value={newVocabTranslation}
                        onChange={(e) => setNewVocabTranslation(e.target.value)}
                        placeholder="word"
                      />
                    </div>
                    <div>
                      <Label htmlFor="vocab-definition">Definition (optional)</Label>
                      <Input
                        id="vocab-definition"
                        value={newVocabDefinition}
                        onChange={(e) => setNewVocabDefinition(e.target.value)}
                        placeholder="A term or expression..."
                      />
                    </div>
                  </div>
                  
                  <Button onClick={handleAddVocabulary} className="w-full">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Vocabulary Item
                  </Button>

                  {lessonForm.vocabulary.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="font-medium">Vocabulary List</h4>
                      <div className="space-y-2">
                        {lessonForm.vocabulary.map((vocab, index) => (
                          <div key={index} className="flex items-center justify-between bg-gray-50 p-3 rounded-lg">
                            <div>
                              <span className="font-medium">{vocab.word}</span>
                              <span className="text-gray-600 ml-2">→ {vocab.translation}</span>
                              {vocab.definition && (
                                <p className="text-sm text-gray-500 mt-1">{vocab.definition}</p>
                              )}
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleRemoveVocabulary(index)}
                              className="text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Comprehension Questions */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="w-5 h-5" />
                    Comprehension Questions
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Button onClick={handleAddComprehensionQuestion} className="w-full">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Comprehension Question
                  </Button>

                  {lessonForm.comprehensionQuestions.map((question, qIndex) => (
                    <Card key={qIndex} className="border-l-4 border-l-emerald-500">
                      <CardContent className="p-4 space-y-4">
                        <div className="flex items-center justify-between">
                          <h4 className="font-medium">Question {qIndex + 1}</h4>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRemoveComprehensionQuestion(qIndex)}
                            className="text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                        
                        <div>
                          <Label>Question</Label>
                          <Input
                            value={question.question}
                            onChange={(e) => handleUpdateComprehensionQuestion(qIndex, 'question', e.target.value)}
                            placeholder="What is the main character's name?"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label>Answer Options</Label>
                          {question.options.map((option, oIndex) => (
                            <div key={oIndex} className="flex items-center gap-2">
                              <input
                                type="radio"
                                name={`question-${qIndex}`}
                                checked={question.correctAnswer === oIndex}
                                onChange={() => handleUpdateComprehensionQuestion(qIndex, 'correctAnswer', oIndex)}
                              />
                              <Input
                                value={option}
                                onChange={(e) => {
                                  const newOptions = [...question.options];
                                  newOptions[oIndex] = e.target.value;
                                  handleUpdateComprehensionQuestion(qIndex, 'options', newOptions);
                                }}
                                placeholder={`Option ${oIndex + 1}`}
                              />
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </CardContent>
              </Card>

              {/* Save Actions */}
              <div className="flex justify-end gap-4">
                <Button variant="outline" onClick={() => setShowLessonForm(false)}>
                  Cancel
                </Button>
                <Button onClick={handleSaveLesson} className="bg-emerald-600 hover:bg-emerald-700">
                  <Save className="w-4 h-4 mr-2" />
                  {editingLesson ? 'Update Lesson' : 'Create Lesson'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-orange-50 to-amber-50">
      {/* Cultural Header with World Map Pattern */}
      <div className="bg-gradient-to-r from-rose-500 via-orange-500 to-amber-500 text-white">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <Button
                variant="ghost"
                size="sm"
                onClick={onCancel}
                className="text-white hover:bg-white/20 border border-white/30"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Courses
              </Button>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                  <Globe className="w-6 h-6" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold">{course.title}</h1>
                  <p className="text-white/90 flex items-center gap-2">
                    <Languages className="w-4 h-4" />
                    Immersive Language Learning Studio
                  </p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Badge variant="secondary" className="bg-white/20 text-white border-white/30">
                <Star className="w-3 h-3 mr-1" />
                Premium Course
              </Badge>
              <Button variant="ghost" onClick={() => onSave(course)} className="text-white hover:bg-white/20 border border-white/30">
                <Eye className="w-4 h-4 mr-2" />
                Preview Course
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto">{/* Course Navigation & Overview */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
            {/* Course Stats Card */}
            <Card className="bg-gradient-to-br from-rose-100 to-orange-100 border-rose-200">
              <CardHeader className="pb-3">
                <CardTitle className="text-rose-800 flex items-center gap-2">
                  <Target className="w-5 h-5" />
                  Learning Journey
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-rose-700">Lessons Created</span>
                    <Badge variant="secondary" className="bg-rose-200 text-rose-800">
                      {lessons.length}
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-rose-700">Course Progress</span>
                    <Badge variant="secondary" className="bg-orange-200 text-orange-800">
                      {lessons.length > 0 ? 'Active' : 'Draft'}
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-rose-700">Learning Type</span>
                    <Badge variant="secondary" className="bg-amber-200 text-amber-800">
                      Interactive
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Cultural Theme Card */}
            <Card className="bg-gradient-to-br from-orange-100 to-amber-100 border-orange-200">
              <CardHeader className="pb-3">
                <CardTitle className="text-orange-800 flex items-center gap-2">
                  <Map className="w-5 h-5" />
                  Cultural Immersion
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-orange-800">
                    <Coffee className="w-4 h-4" />
                    <span className="text-sm">Real-world contexts</span>
                  </div>
                  <div className="flex items-center gap-2 text-orange-800">
                    <Music className="w-4 h-4" />
                    <span className="text-sm">Cultural insights</span>
                  </div>
                  <div className="flex items-center gap-2 text-orange-800">
                    <Camera className="w-4 h-4" />
                    <span className="text-sm">Visual storytelling</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Learning Features Card */}
            <Card className="bg-gradient-to-br from-amber-100 to-yellow-100 border-amber-200">
              <CardHeader className="pb-3">
                <CardTitle className="text-amber-800 flex items-center gap-2">
                  <Crown className="w-5 h-5" />
                  Premium Features
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-amber-800">
                    <Brain className="w-4 h-4" />
                    <span className="text-sm">AI-powered lessons</span>
                  </div>
                  <div className="flex items-center gap-2 text-amber-800">
                    <Lightbulb className="w-4 h-4" />
                    <span className="text-sm">Smart vocabulary</span>
                  </div>
                  <div className="flex items-center gap-2 text-amber-800">
                    <Flame className="w-4 h-4" />
                    <span className="text-sm">Interactive content</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Course Details Overview */}
          <Card className="mb-8 bg-gradient-to-r from-rose-50 to-orange-50 border-rose-200">
            <CardHeader>
              <CardTitle className="text-rose-800 flex items-center gap-2">
                <Compass className="w-5 h-5" />
                Course Details & Description
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold text-xl mb-3 text-rose-900">{course.title}</h3>
                  <p className="text-gray-700 mb-4 leading-relaxed">{course.description}</p>
                  <div className="flex flex-wrap gap-2">
                    {course.hashtags?.map((tag: string) => (
                      <Badge key={tag} className="bg-rose-200 text-rose-800 hover:bg-rose-300">
                        #{tag}
                      </Badge>
                    ))}
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="bg-gradient-to-br from-orange-100 to-amber-100 p-5 rounded-xl border border-orange-200">
                    <h4 className="font-semibold text-orange-800 mb-3 flex items-center gap-2">
                      <Heart className="w-4 h-4" />
                      Language Learning Features
                    </h4>
                    <ul className="text-sm text-orange-800 space-y-2">
                      <li className="flex items-center gap-2">
                        <MessageCircle className="w-3 h-3" />
                        Interactive reading with clickable vocabulary
                      </li>
                      <li className="flex items-center gap-2">
                        <Brain className="w-3 h-3" />
                        Automatic vocabulary tracking and review
                      </li>
                      <li className="flex items-center gap-2">
                        <Target className="w-3 h-3" />
                        Comprehension questions for each lesson
                      </li>
                      <li className="flex items-center gap-2">
                        <Star className="w-3 h-3" />
                        Progress tracking and learning analytics
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Main Lessons Management Section */}
          <Card className="bg-gradient-to-br from-amber-50 to-yellow-50 border-amber-200">
            <CardHeader className="bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-t-lg">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold">Language Learning Studio</h2>
                    <p className="text-amber-100 text-sm">Create immersive reading experiences</p>
                  </div>
                </CardTitle>
                <div className="flex gap-3">
                  <Button 
                    onClick={handleCreateNewLesson} 
                    className="bg-white/20 hover:bg-white/30 text-white border border-white/30"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Create Reading Lesson
                  </Button>
                  <Button 
                    onClick={() => window.open(`/language-lesson-editor/${course?.id}`, '_blank')}
                    className="bg-white/20 hover:bg-white/30 text-white border border-white/30"
                  >
                    <Wand2 className="w-4 h-4 mr-2" />
                    Analogical Editor
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              {lessons.length === 0 ? (
                <div className="text-center py-16">
                  <div className="w-24 h-24 bg-gradient-to-br from-amber-200 to-orange-200 rounded-full flex items-center justify-center mx-auto mb-6">
                    <BookOpen className="w-12 h-12 text-amber-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-4">Begin Your Language Journey</h3>
                  <p className="text-gray-600 mb-8 max-w-md mx-auto leading-relaxed">
                    Create your first immersive reading lesson and start building an engaging language learning experience with comprehensible input methodology.
                  </p>
                  <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <Button 
                      onClick={handleCreateNewLesson} 
                      className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white px-8 py-3 rounded-xl font-semibold shadow-lg"
                    >
                      <Plus className="w-5 h-5 mr-2" />
                      Create Reading Lesson
                    </Button>
                    <Button 
                      onClick={() => window.open(`/language-lesson-editor/${course?.id}`, '_blank')}
                      className="bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 text-white px-8 py-3 rounded-xl font-semibold shadow-lg"
                    >
                      <Wand2 className="w-5 h-5 mr-2" />
                      Analogical Editor
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  {lessons.map((lesson: any, index: number) => (
                    <Card key={lesson.id} className="bg-gradient-to-r from-white to-amber-50 border-l-4 border-l-amber-400 shadow-md hover:shadow-lg transition-shadow">
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-3">
                              <div className="w-8 h-8 bg-gradient-to-br from-amber-400 to-orange-400 rounded-full flex items-center justify-center text-white font-bold text-sm">
                                {index + 1}
                              </div>
                              <h3 className="font-bold text-xl text-gray-900">{lesson.title}</h3>
                            </div>
                            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
                              <div className="bg-amber-100 p-3 rounded-lg">
                                <div className="flex items-center gap-2 text-amber-800">
                                  <BookOpen className="w-4 h-4" />
                                  <span className="font-medium">{lesson.content?.wordCount || 0}</span>
                                </div>
                                <p className="text-xs text-amber-700 mt-1">Words</p>
                              </div>
                              <div className="bg-orange-100 p-3 rounded-lg">
                                <div className="flex items-center gap-2 text-orange-800">
                                  <Clock className="w-4 h-4" />
                                  <span className="font-medium">{lesson.content?.estimatedReadingTime || 0}</span>
                                </div>
                                <p className="text-xs text-orange-700 mt-1">Minutes</p>
                              </div>
                              <div className="bg-rose-100 p-3 rounded-lg">
                                <div className="flex items-center gap-2 text-rose-800">
                                  <MessageCircle className="w-4 h-4" />
                                  <span className="font-medium">{lesson.content?.vocabulary?.length || 0}</span>
                                </div>
                                <p className="text-xs text-rose-700 mt-1">Vocabulary</p>
                              </div>
                              <div className="bg-purple-100 p-3 rounded-lg">
                                <div className="flex items-center gap-2 text-purple-800">
                                  <Target className="w-4 h-4" />
                                  <span className="font-medium capitalize">{lesson.content?.difficulty || 'beginner'}</span>
                                </div>
                                <p className="text-xs text-purple-700 mt-1">Level</p>
                              </div>
                            </div>
                          </div>
                          <div className="flex gap-2 ml-4">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => window.open(`/lessons/${lesson.id}`, '_blank')}
                              className="border-amber-300 text-amber-700 hover:bg-amber-50"
                            >
                              <Eye className="w-4 h-4 mr-1" />
                              Preview
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setEditingLesson(lesson);
                                setLessonForm({
                                  title: lesson.title,
                                  lessonText: lesson.content?.lessonText || '',
                                  vocabulary: lesson.content?.vocabulary || [],
                                  targetWords: lesson.content?.targetWords || [],
                                  comprehensionQuestions: lesson.content?.comprehensionQuestions || [],
                                  difficulty: lesson.content?.difficulty || 'beginner'
                                });
                                setShowLessonForm(true);
                              }}
                              className="border-orange-300 text-orange-700 hover:bg-orange-50"
                            >
                              <Edit className="w-4 h-4 mr-1" />
                              Edit
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default LanguageLearningCourseEditor;