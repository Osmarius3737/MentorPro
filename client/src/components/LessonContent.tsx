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
import useAuthStore from '@/store/useAuthStore';
import { apiRequest } from '@/lib/queryClient';
import { Loader2, Info, LightbulbIcon } from 'lucide-react';
import ComplexityExplainer from '@/components/ai-tools/ComplexityExplainer';

interface LessonContentProps {
  lessonId: number;
  onComplete?: () => void;
}

const LessonContent = ({ lessonId, onComplete }: LessonContentProps) => {
  const { user } = useAuthStore();
  const { toast } = useToast();
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizResults, setQuizResults] = useState<Record<number, boolean>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showExplainer, setShowExplainer] = useState<number | null>(null);

  // Fetch lesson content
  const { data: lesson, isLoading, error } = useQuery<Lesson>({
    queryKey: [`/api/lessons/${lessonId}`],
  });

  // Fetch lesson progress if user is logged in
  const { 
    data: lessonProgress,
    isLoading: isLoadingProgress
  } = useQuery({
    queryKey: [`/api/users/${user?.id}/lessons/${lessonId}/progress`],
    enabled: !!user,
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
  
  // Toggle complexity explainer
  const toggleExplainer = (index: number) => {
    setShowExplainer(showExplainer === index ? null : index);
  };

  // Mark lesson as completed
  const markLessonAsCompleted = async () => {
    if (!user) return;
    
    try {
      setIsSubmitting(true);
      
      if (lessonProgress) {
        // Update existing progress
        await apiRequest('PUT', `/api/lesson-progress/${lessonProgress.id}`, {
          completed: true
        });
      } else {
        // Create new progress
        await apiRequest('POST', `/api/lesson-progress`, {
          userId: user.id,
          lessonId: lessonId,
          completed: true
        });
      }
      
      toast({
        title: "Lesson completed!",
        description: "You've earned 10 currency points.",
      });
      
      if (onComplete) {
        onComplete();
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to mark lesson as completed.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Render a content block based on its type
  const renderBlock = (block: LessonBlock, index: number) => {
    switch (block.type) {
      case 'text':
        return (
          <Card key={index} className="mb-6 relative">
            <div className="absolute top-4 right-4 z-10">
              <Button 
                variant="outline" 
                size="sm" 
                className="rounded-full w-8 h-8 p-0"
                onClick={() => setShowExplainer(showExplainer === index ? null : index)}
              >
                <LightbulbIcon className="h-4 w-4 text-amber-500" />
              </Button>
            </div>
            <CardContent className="prose prose-neutral max-w-none p-6">
              <div dangerouslySetInnerHTML={{ __html: block.content }} />
            </CardContent>
            {showExplainer === index && (
              <div className="px-6 pb-6">
                <ComplexityExplainer 
                  content={block.content} 
                  contentType="text" 
                />
              </div>
            )}
          </Card>
        );
        
      case 'image':
        return (
          <Card key={index} className="mb-6 overflow-hidden">
            <CardContent className="p-0">
              <img 
                src={block.url} 
                alt={block.alt} 
                className="w-full h-auto" 
              />
              {block.alt && (
                <p className="text-sm text-neutral-500 p-4">{block.alt}</p>
              )}
            </CardContent>
          </Card>
        );
        
      case 'video':
        return (
          <Card key={index} className="mb-6 overflow-hidden">
            <CardContent className="p-0">
              <div className="aspect-w-16 aspect-h-9">
                <iframe 
                  src={block.url} 
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                  allowFullScreen
                  className="w-full h-full"
                ></iframe>
              </div>
            </CardContent>
          </Card>
        );
        
      case 'audio':
        return (
          <Card key={index} className="mb-6">
            <CardContent className="p-6">
              <audio controls className="w-full">
                <source src={block.url} />
                Your browser does not support the audio element.
              </audio>
            </CardContent>
          </Card>
        );
        
      case 'code':
        return (
          <Card key={index} className="mb-6 relative">
            <div className="absolute top-4 right-4 z-10">
              <Button 
                variant="outline" 
                size="sm" 
                className="rounded-full w-8 h-8 p-0"
                onClick={() => toggleExplainer(index)}
              >
                <LightbulbIcon className="h-4 w-4 text-amber-500" />
              </Button>
            </div>
            <CardContent className="p-6">
              <pre className="bg-neutral-100 p-4 rounded-md overflow-x-auto">
                <code>{block.content}</code>
              </pre>
            </CardContent>
            {showExplainer === index && (
              <div className="px-6 pb-6">
                <ComplexityExplainer 
                  content={block.content} 
                  contentType="code" 
                />
              </div>
            )}
          </Card>
        );
        
      case 'quiz':
        return (
          <Card key={index} className="mb-6 relative">
            <div className="absolute top-4 right-4 z-10">
              <Button 
                variant="outline" 
                size="sm" 
                className="rounded-full w-8 h-8 p-0"
                onClick={() => toggleExplainer(index)}
              >
                <LightbulbIcon className="h-4 w-4 text-amber-500" />
              </Button>
            </div>
            <CardContent className="p-6">
              <h3 className="text-xl font-semibold mb-4">Quiz</h3>
              {block.questions.map((question: QuizQuestion, qIndex: number) => (
                <div key={qIndex} className="mb-6">
                  <h4 className="text-md font-medium mb-2">{qIndex + 1}. {question.question}</h4>
                  <RadioGroup 
                    value={quizAnswers[qIndex]?.toString()} 
                    onValueChange={(value) => handleAnswerSelect(qIndex, parseInt(value))}
                    disabled={!!quizResults[qIndex]}
                  >
                    {question.options.map((option, oIndex) => (
                      <div key={oIndex} className={`flex items-center space-x-2 p-2 rounded ${
                        quizResults[qIndex] !== undefined ? 
                          (oIndex === question.correctOptionIndex ? 'bg-green-50' : 
                           quizAnswers[qIndex] === oIndex && oIndex !== question.correctOptionIndex ? 'bg-red-50' : '')
                          : ''
                      }`}>
                        <RadioGroupItem value={oIndex.toString()} id={`q${qIndex}-o${oIndex}`} />
                        <Label htmlFor={`q${qIndex}-o${oIndex}`}>{option}</Label>
                        {quizResults[qIndex] !== undefined && oIndex === question.correctOptionIndex && (
                          <span className="ml-2 text-green-600 text-sm">✓ Correct</span>
                        )}
                        {quizResults[qIndex] !== undefined && quizAnswers[qIndex] === oIndex && oIndex !== question.correctOptionIndex && (
                          <span className="ml-2 text-red-600 text-sm">✗ Incorrect</span>
                        )}
                      </div>
                    ))}
                  </RadioGroup>
                </div>
              ))}
              <Button
                onClick={() => handleQuizSubmit(block, index)}
                disabled={
                  Object.keys(quizAnswers).length !== block.questions.length || 
                  Object.keys(quizResults).length > 0 ||
                  isSubmitting
                }
                className="mt-2"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  'Submit Answers'
                )}
              </Button>
            </CardContent>
            {showExplainer === index && (
              <div className="px-6 pb-6 mt-3">
                <ComplexityExplainer 
                  content={block.questions.map(q => q.question + '\n' + q.options.join('\n')).join('\n\n')} 
                  contentType="quiz" 
                />
              </div>
            )}
          </Card>
        );
        
      default:
        return null;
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

  return (
    <div className="max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold mb-6">{lesson.title}</h2>
      
      {lesson.content.blocks.map((block, index) => renderBlock(block, index))}
      
      <div className="mt-8 mb-12 flex justify-between">
        <Button
          onClick={markLessonAsCompleted}
          disabled={isSubmitting || lessonProgress?.completed}
          variant="default"
          size="lg"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Processing...
            </>
          ) : lessonProgress?.completed ? (
            "Lesson Completed ✓"
          ) : (
            "Mark as Completed"
          )}
        </Button>
        
        {lessonProgress?.completed && (
          <div className="flex items-center text-green-600">
            <span className="text-sm font-medium">You've completed this lesson</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default LessonContent;
