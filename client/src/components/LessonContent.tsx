import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { Lesson, LessonBlock, QuizQuestion } from '@/types';
import { 
  Card, 
  CardContent 
} from '@/components/ui/card';
import { 
  RadioGroup, 
  RadioGroupItem 
} from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/components/AuthProvider';
import { apiRequest } from '@/lib/queryClient';
import { Loader2 } from 'lucide-react';
import LessonThemeRenderer from '@/components/themes/implementations/LessonThemeRenderer';
import { LessonThemeType } from '@/components/LessonThemeSelector';

interface LessonContentProps {
  lessonId: number;
  onComplete?: () => void;
}

const LessonContent = ({ lessonId, onComplete }: LessonContentProps) => {
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizResults, setQuizResults] = useState<Record<number, boolean>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch lesson content
  const { data: lesson, isLoading, error } = useQuery<Lesson>({
    queryKey: [`/api/lessons/${lessonId}`],
  });

  // Fetch lesson progress if user is logged in
  const { 
    data: lessonProgress,
    isLoading: isLoadingProgress
  } = useQuery<any>({
    queryKey: [`/api/users/${user?.id}/lessons/${lessonId}/progress`],
    enabled: !!user,
  });
  
  // Fetch course data to get theme information
  const { data: course } = useQuery<any>({
    queryKey: [`/api/courses/${lesson?.courseId || 0}`],
    enabled: !!lesson?.courseId,
  });

  // Handle quiz answer selection
  const handleAnswerSelect = (questionIndex: number, answerIndex: number) => {
    setQuizAnswers(prev => ({
      ...prev,
      [questionIndex]: answerIndex
    }));
  };

  // Handle quiz submission
  const handleQuizSubmit = async (quizBlock: LessonBlock, blockIndex: number) => {
    if (quizBlock.type !== 'quiz') return;
    
    setIsSubmitting(true);
    const results: Record<number, boolean> = {};
    
    // Check answers
    quizBlock.questions.forEach((question, index) => {
      const userAnswer = quizAnswers[index];
      results[index] = userAnswer === question.correctOptionIndex;
    });
    
    setQuizResults(results);
    
    // Calculate score
    const totalQuestions = quizBlock.questions.length;
    const correctAnswers = Object.values(results).filter(v => v).length;
    const score = Math.round((correctAnswers / totalQuestions) * 100);
    
    // Show toast with score
    toast({
      title: `Quiz Result: ${score}%`,
      description: `You got ${correctAnswers} out of ${totalQuestions} questions correct.`,
      variant: score > 70 ? "default" : "destructive",
    });
    
    setIsSubmitting(false);
  };

  // Mark lesson as completed
  const markLessonAsCompleted = async () => {
    console.log("Marking lesson as complete", { 
      isAuthenticated, 
      user, 
      lessonProgress, 
      lessonId 
    });
    
    if (!isAuthenticated || !user) {
      toast({
        title: "Login Required",
        description: "Please log in to mark this lesson as complete.",
        variant: "destructive",
      });
      return;
    }
    
    try {
      setIsSubmitting(true);
      
      // Call the onComplete function which handles the enrollment progress update
      if (onComplete) {
        console.log("Calling onComplete callback directly");
        onComplete();
        
        toast({
          title: "Lesson completed!",
          description: "Your progress has been updated.",
        });
      } else {
        console.log("No onComplete callback provided");
        // Fallback if onComplete is not provided
        if (lessonProgress) {
          console.log("Updating existing progress", lessonProgress.id);
          await apiRequest(`/api/lesson-progress/${lessonProgress.id}`, {
            method: 'PUT',
            body: JSON.stringify({ completed: true })
          });
        } else {
          console.log("Creating new progress", user.id, lessonId);
          await apiRequest(`/api/lesson-progress`, {
            method: 'POST',
            body: JSON.stringify({
              userId: user.id,
              lessonId: lessonId,
              completed: true
            })
          });
        }
        
        toast({
          title: "Lesson completed!",
          description: "You've earned points for this lesson.",
        });
      }
    } catch (error) {
      console.error("Error marking lesson as complete:", error);
      toast({
        title: "Error",
        description: "Failed to mark lesson as completed. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Render a content block based on its type with enhanced styling
  const renderBlock = (block: any, index: number) => {
    switch (block.type) {
      case 'text':
        const textContent = block.content?.text || 
          (typeof block.content === 'string' ? block.content : 'No content available');
        
        // Clean up HTML tags from text content
        const cleanText = textContent.replace(/<[^>]*>/g, '').replace(/&[^;]+;/g, ' ');
        
        return (
          <div className="bg-background border border-border/50 rounded-xl shadow-sm overflow-hidden">
            <div className="prose prose-neutral max-w-none p-6">
              <div className="whitespace-pre-wrap">
                {cleanText}
              </div>
            </div>
          </div>
        );
        
      case 'image':
        return (
          <div className="bg-background border border-border/50 rounded-xl shadow-sm overflow-hidden">
            <div className="overflow-hidden">
              <img 
                src={block.url} 
                alt={block.alt || 'Lesson image'} 
                className="w-full h-auto object-cover hover:scale-[1.02] transition-transform duration-700" 
              />
              {block.alt && (
                <div className="p-4 bg-muted/20 text-sm text-muted-foreground italic">
                  {block.alt}
                </div>
              )}
            </div>
          </div>
        );
        
      case 'video':
        return (
          <div className="bg-background border border-border/50 rounded-xl shadow-sm overflow-hidden">
            <div className="aspect-video relative">
              <iframe 
                src={block.url} 
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                allowFullScreen
                className="absolute inset-0 w-full h-full"
              ></iframe>
            </div>
          </div>
        );
        
      case 'audio':
        return (
          <div className="bg-background border border-border/50 rounded-xl shadow-sm overflow-hidden">
            <div className="p-6">
              <div className="flex items-center space-x-4">
                <div className="bg-primary/10 rounded-full p-3">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15.536a5 5 0 01.001-7.072m8.485-8.485L20.9 3.808M3.1 20.2l3.828-3.829" />
                  </svg>
                </div>
                <div className="flex-1">
                  <audio controls className="w-full">
                    <source src={block.url} />
                    Your browser does not support the audio element.
                  </audio>
                </div>
              </div>
            </div>
          </div>
        );
        
      case 'quiz':
        // Handle different quiz content structures
        const quizQuestions = block.content?.questions || 
                             (Array.isArray(block.content) ? block.content : []) ||
                             block.questions || 
                             [];
        
        if (quizQuestions.length === 0) {
          return (
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200/50 rounded-xl shadow-sm overflow-hidden">
              <div className="p-6">
                <div className="flex items-center mb-6">
                  <div className="bg-blue-100 rounded-full p-2 mr-3">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-semibold text-blue-900">Quiz</h3>
                </div>
                <div className="space-y-4">
                  <div className="bg-white/80 rounded-lg p-4 shadow-sm">
                    <div className="text-sm text-gray-600">
                      {typeof block.content === 'string' ? block.content : 'Quiz content generated...'}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        }

        return (
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200/50 rounded-xl shadow-sm overflow-hidden">
            <div className="p-6">
              <div className="flex items-center mb-6">
                <div className="bg-blue-100 rounded-full p-2 mr-3">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-blue-900">Quiz ({quizQuestions.length} questions)</h3>
              </div>
              
              <div className="space-y-6">
                {quizQuestions.map((question: any, qIndex: number) => (
                  <div key={qIndex} className="bg-white/80 rounded-lg p-4 shadow-sm">
                    <h4 className="text-md font-medium mb-3 text-blue-900">
                      {qIndex + 1}. {question.question}
                    </h4>
                    <RadioGroup 
                      value={quizAnswers[qIndex]?.toString()} 
                      onValueChange={(value) => handleAnswerSelect(qIndex, parseInt(value))}
                      disabled={!!quizResults[qIndex]}
                      className="space-y-2"
                    >
                      {(question.options || []).map((option: any, oIndex: number) => (
                        <div 
                          key={oIndex} 
                          className={`flex items-center p-3 rounded-md transition-colors ${
                            quizResults[qIndex] !== undefined 
                              ? (oIndex === question.correctOptionIndex || option.isCorrect) 
                                ? 'bg-green-50 border border-green-200' 
                                : quizAnswers[qIndex] === oIndex && !(oIndex === question.correctOptionIndex || option.isCorrect)
                                  ? 'bg-red-50 border border-red-200' 
                                  : 'border border-transparent'
                              : 'hover:bg-blue-50 border border-transparent'
                          }`}
                        >
                          <RadioGroupItem 
                            value={oIndex.toString()} 
                            id={`q${qIndex}-o${oIndex}`}
                            className={
                              quizResults[qIndex] !== undefined && (oIndex === question.correctOptionIndex || option.isCorrect)
                                ? 'text-green-600 border-green-600'
                                : ''
                            }
                          />
                          <Label 
                            htmlFor={`q${qIndex}-o${oIndex}`}
                            className="ml-2 text-sm font-medium flex-1"
                          >
                            {option.text || option}
                          </Label>
                          {quizResults[qIndex] !== undefined && (oIndex === question.correctOptionIndex || option.isCorrect) && (
                            <span className="ml-2 text-green-600 text-sm flex items-center">
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                              </svg>
                              Correct
                            </span>
                          )}
                          {quizResults[qIndex] !== undefined && quizAnswers[qIndex] === oIndex && !(oIndex === question.correctOptionIndex || option.isCorrect) && (
                            <span className="ml-2 text-red-600 text-sm flex items-center">
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                              </svg>
                              Incorrect
                            </span>
                          )}
                        </div>
                      ))}
                    </RadioGroup>
                  </div>
                ))}
              </div>
              
              <Button
                onClick={() => handleQuizSubmit(block, index)}
                disabled={
                  Object.keys(quizAnswers).length !== block.questions.length || 
                  Object.keys(quizResults).length > 0 ||
                  isSubmitting
                }
                className="mt-6 bg-blue-600 hover:bg-blue-700"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Checking answers...
                  </>
                ) : (
                  <>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Submit Answers
                  </>
                )}
              </Button>
              
              {Object.keys(quizResults).length > 0 && (
                <div className="mt-4 text-sm text-blue-800">
                  <p>
                    {Object.values(quizResults).filter(v => v).length} out of {block.questions.length} correct
                  </p>
                </div>
              )}
            </div>
          </div>
        );
        
      case 'dictation':
        // Handle dictation practice content
        const dictationContent = block.content || {};
        const exercises = dictationContent.exercises || [];
        
        return (
          <div className="bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-200/50 rounded-xl shadow-sm overflow-hidden">
            <div className="p-6">
              <div className="flex items-center mb-6">
                <div className="bg-purple-100 rounded-full p-2 mr-3">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-purple-900">Dictation Practice</h3>
              </div>
              
              <div className="space-y-4">
                {exercises.length > 0 ? (
                  exercises.map((exercise: any, index: number) => (
                    <div key={index} className="bg-white/80 rounded-lg p-4 shadow-sm">
                      <div className="space-y-3">
                        <h4 className="font-medium text-purple-800">Exercise {index + 1}</h4>
                        {exercise.targetText && (
                          <div>
                            <label className="text-sm font-medium text-gray-700">Target Text:</label>
                            <p className="text-gray-900 mt-1">{exercise.targetText}</p>
                          </div>
                        )}
                        {exercise.difficulty && (
                          <div>
                            <label className="text-sm font-medium text-gray-700">Difficulty:</label>
                            <span className="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                              {exercise.difficulty}
                            </span>
                          </div>
                        )}
                        {exercise.hints && exercise.hints.length > 0 && (
                          <div>
                            <label className="text-sm font-medium text-gray-700">Hints:</label>
                            <ul className="mt-1 space-y-1">
                              {exercise.hints.map((hint: string, hintIndex: number) => (
                                <li key={hintIndex} className="text-sm text-gray-600 ml-4">
                                  • {hint}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {exercise.vocabulary && exercise.vocabulary.length > 0 && (
                          <div>
                            <label className="text-sm font-medium text-gray-700">Key Vocabulary:</label>
                            <div className="mt-1 flex flex-wrap gap-2">
                              {exercise.vocabulary.map((word: string, wordIndex: number) => (
                                <span key={wordIndex} className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-blue-100 text-blue-700">
                                  {word}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="bg-white/80 rounded-lg p-4 shadow-sm">
                    <div className="text-sm text-gray-600">
                      {typeof dictationContent === 'string' ? dictationContent : 'Dictation practice content generated...'}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
        
      case 'shadowing-practice':
        // Handle shadowing practice content
        const shadowingContent = block.content || {};
        const sentences = shadowingContent.sentences || [];
        
        return (
          <div className="bg-gradient-to-r from-green-50 to-teal-50 border border-green-200/50 rounded-xl shadow-sm overflow-hidden">
            <div className="p-6">
              <div className="flex items-center mb-6">
                <div className="bg-green-100 rounded-full p-2 mr-3">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-green-900">Shadowing Practice</h3>
              </div>
              
              <div className="space-y-4">
                {shadowingContent.sentences && Array.isArray(shadowingContent.sentences) ? (
                  shadowingContent.sentences.map((sentence: any, index: number) => (
                    <div key={index} className="bg-white/80 rounded-lg p-4 shadow-sm">
                      <div className="space-y-2">
                        <h4 className="font-medium text-green-800">Sentence {index + 1}</h4>
                        <p className="text-gray-900">{sentence.text || sentence}</p>
                      </div>
                    </div>
                  ))
                ) : shadowingContent.phrases && Array.isArray(shadowingContent.phrases) ? (
                  shadowingContent.phrases.map((phrase: any, index: number) => (
                    <div key={index} className="bg-white/80 rounded-lg p-4 shadow-sm">
                      <div className="space-y-2">
                        <h4 className="font-medium text-green-800">Phrase {index + 1}</h4>
                        <p className="text-gray-900">{phrase.text || phrase}</p>
                      </div>
                    </div>
                  ))
                ) : shadowingContent.targetText ? (
                  <div className="bg-white/80 rounded-lg p-4 shadow-sm">
                    <div className="space-y-2">
                      <h4 className="font-medium text-green-800">Target Text</h4>
                      <p className="text-gray-900">{shadowingContent.targetText}</p>
                      {shadowingContent.difficulty && (
                        <p className="text-sm text-green-700">Difficulty: {shadowingContent.difficulty}</p>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="bg-white/80 rounded-lg p-4 shadow-sm">
                    <div className="text-sm text-gray-600">
                      {typeof shadowingContent === 'string' ? shadowingContent : 'Shadowing practice content generated...'}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
        
      case 'rephrase-builder':
        // Handle rephrase builder content
        const rephraseContent = block.content || {};
        const challenges = rephraseContent.challenges || [];
        
        return (
          <div className="bg-gradient-to-r from-orange-50 to-yellow-50 border border-orange-200/50 rounded-xl shadow-sm overflow-hidden">
            <div className="p-6">
              <div className="flex items-center mb-6">
                <div className="bg-orange-100 rounded-full p-2 mr-3">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-orange-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-orange-900">Rephrase Builder</h3>
              </div>
              
              <div className="space-y-4">
                {challenges.length > 0 ? (
                  challenges.map((challenge: any, index: number) => (
                    <div key={index} className="bg-white/80 rounded-lg p-4 shadow-sm">
                      <div className="space-y-2">
                        <h4 className="font-medium text-orange-800">Challenge {index + 1}</h4>
                        <p className="text-gray-900">{challenge.text || challenge}</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="bg-white/80 rounded-lg p-4 shadow-sm">
                    <div className="text-sm text-gray-600">
                      {typeof rephraseContent === 'string' ? rephraseContent : 'Rephrase builder content generated...'}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
        
      default:
        return (
          <div className="bg-background border border-border/50 rounded-xl shadow-sm overflow-hidden">
            <div className="p-6">
              <div className="text-center text-muted-foreground">
                <p>Unsupported content type: {block.type}</p>
                <div className="mt-2 text-xs text-gray-500">
                  <details>
                    <summary className="cursor-pointer">Debug Info</summary>
                    <pre className="mt-2 text-left overflow-auto bg-gray-50 p-2 rounded text-xs">
                      {JSON.stringify(block.content, null, 2)}
                    </pre>
                  </details>
                </div>
              </div>
            </div>
          </div>
        );
    }
  };

  if (isLoading || isLoadingProgress) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !lesson) {
    return (
      <div className="flex flex-col items-center justify-center h-64">
        <h3 className="text-xl font-semibold text-red-600">Failed to load lesson content</h3>
        <p className="text-neutral-500">Please try again later</p>
      </div>
    );
  }

  // Get the lesson theme from the course data
  const lessonTheme = (course as any)?.lessonTheme as LessonThemeType || 'standard';
  
  // If the theme is 'galaxy', use our special galaxy theme renderer
  if (lessonTheme === 'galaxy') {
    return (
      <LessonThemeRenderer
        lesson={lesson}
        theme="galaxy"
        onComplete={markLessonAsCompleted}
      />
    );
  }
  
  // For other themes, use the theme renderer if available
  if (['pixelrpg', 'dna', 'modern', 'minimalist'].includes(lessonTheme)) {
    return (
      <LessonThemeRenderer
        lesson={lesson}
        theme={lessonTheme as LessonThemeType}
        onComplete={markLessonAsCompleted}
      />
    );
  }
  
  // Default standard theme (fallback)
  return (
    <div className="max-w-4xl mx-auto">
      {/* No need for the title since it's already in the parent component */}
      
      {/* Animated lesson content with improved spacing and transitions */}
      <div className="space-y-8">
        {lesson.content.blocks.map((block, index) => (
          <div 
            key={index}
            className="animate-in fade-in slide-in-from-bottom-3 duration-700" 
            style={{ animationDelay: `${index * 100}ms` }}
          >
            {renderBlock(block, index)}
          </div>
        ))}
      </div>
      
      {/* Enhanced completion button with animation and better feedback */}
      <div className="mt-12 mb-8">
        {lessonProgress?.completed ? (
          <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-center justify-between shadow-sm">
            <div className="flex items-center">
              <div className="bg-green-100 rounded-full p-2 mr-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <h3 className="font-semibold text-green-800">Lesson Completed!</h3>
                <p className="text-sm text-green-700">You've earned 10 currency points for this lesson.</p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="text-green-700 hover:text-green-800 hover:bg-green-100"
              disabled
            >
              Completed
            </Button>
          </div>
        ) : (
          <div className="relative">
            <Button
              onClick={markLessonAsCompleted}
              disabled={isSubmitting}
              variant="default"
              size="lg"
              className="w-full sm:w-auto shadow-md hover:shadow-lg transition-all duration-300 font-medium py-6 px-8"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                  Mark Lesson as Complete
                </>
              )}
            </Button>
            {!isSubmitting && (
              <div className="absolute -right-1 -top-1">
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary-foreground border-2 border-primary text-primary text-xs font-bold animate-pulse">
                  +10
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default LessonContent;
