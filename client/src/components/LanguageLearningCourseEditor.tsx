import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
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
  Lightbulb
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

export default function LanguageLearningCourseEditor({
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
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-cyan-50">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={onCancel}
                className="text-emerald-600 hover:text-emerald-700"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">{course.title}</h1>
                <p className="text-gray-600">Language Learning Course Editor</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => onSave(course)}>
                <Eye className="w-4 h-4 mr-2" />
                Preview Course
              </Button>
            </div>
          </div>

          {/* Course Overview */}
          <Card className="mb-8">
            <CardHeader className="bg-gradient-to-r from-emerald-600 to-cyan-600 text-white rounded-t-lg">
              <CardTitle className="flex items-center gap-2">
                <Globe className="w-5 h-5" />
                Course Overview
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold text-lg mb-2">{course.title}</h3>
                  <p className="text-gray-600 mb-4">{course.description}</p>
                  <div className="flex flex-wrap gap-2">
                    {course.hashtags?.map((tag: string) => (
                      <Badge key={tag} variant="secondary">
                        #{tag}
                      </Badge>
                    ))}
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="bg-emerald-50 p-4 rounded-lg">
                    <h4 className="font-medium text-emerald-800 mb-2">Language Learning Features</h4>
                    <ul className="text-sm text-emerald-700 space-y-1">
                      <li>• Interactive reading with clickable vocabulary</li>
                      <li>• Automatic vocabulary tracking and review</li>
                      <li>• Comprehension questions for each lesson</li>
                      <li>• Progress tracking and learning analytics</li>
                    </ul>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Lessons Management */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5" />
                  Reading Lessons
                </CardTitle>
                <div className="flex gap-2">
                  <Button onClick={handleCreateNewLesson} className="bg-emerald-600 hover:bg-emerald-700">
                    <Plus className="w-4 h-4 mr-2" />
                    Create Reading Lesson
                  </Button>
                  <Button 
                    onClick={() => window.open(`/language-lesson-editor/${course?.id}`, '_blank')}
                    variant="outline" 
                    className="border-emerald-600 text-emerald-600 hover:bg-emerald-50"
                  >
                    <Brain className="w-4 h-4 mr-2" />
                    Analogical Lesson Editor
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {lessons.length === 0 ? (
                <div className="text-center py-12">
                  <BookOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No lessons yet</h3>
                  <p className="text-gray-600 mb-6">
                    Create your first interactive reading lesson to get started with comprehensible input methodology.
                  </p>
                  <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    <Button onClick={handleCreateNewLesson} className="bg-emerald-600 hover:bg-emerald-700">
                      <Plus className="w-4 h-4 mr-2" />
                      Create Reading Lesson
                    </Button>
                    <Button 
                      onClick={() => window.open(`/language-lesson-editor/${course?.id}`, '_blank')}
                      variant="outline" 
                      className="border-emerald-600 text-emerald-600 hover:bg-emerald-50"
                    >
                      <Brain className="w-4 h-4 mr-2" />
                      Analogical Lesson Editor
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {lessons.map((lesson: any) => (
                    <Card key={lesson.id} className="border-l-4 border-l-emerald-500">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <h3 className="font-semibold text-lg">{lesson.title}</h3>
                            <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
                              <span>📖 {lesson.content?.wordCount || 0} words</span>
                              <span>⏱️ {lesson.content?.estimatedReadingTime || 0} min</span>
                              <span>📝 {lesson.content?.vocabulary?.length || 0} vocabulary items</span>
                              <Badge variant="outline">{lesson.content?.difficulty || 'beginner'}</Badge>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => window.open(`/lessons/${lesson.id}`, '_blank')}
                            >
                              <Eye className="w-4 h-4" />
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
                            >
                              <Edit className="w-4 h-4" />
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