import { useState, useEffect } from 'react';
import { useRoute, useLocation } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { 
  ArrowLeft, 
  ArrowRight, 
  CheckCircle, 
  Clock, 
  BookOpen,
  Play,
  Trophy,
  Star,
  Volume2,
  RotateCcw
} from 'lucide-react';
import { getIconByName } from '@/components/IconPicker';

interface Lesson {
  id: number;
  title: string;
  courseId: number;
  lessonOrder: number;
  content: any;
  icon?: string;
}

interface Course {
  id: number;
  title: string;
  description: string;
  categoryId: number;
}

interface ContentBlock {
  id: string;
  type: 'text' | 'image' | 'video' | 'quiz' | 'flashcards' | 'flashcard-pack' | 'interactive-quiz';
  content: any;
  order: number;
}

export default function LessonViewPage() {
  const [match, params] = useRoute('/courses/:courseId/lessons/:lessonId');
  const [, setLocation] = useLocation();
  
  const courseId = match ? parseInt(params.courseId) : null;
  const lessonId = match ? parseInt(params.lessonId) : null;
  
  const [currentBlockIndex, setCurrentBlockIndex] = useState(0);
  const [completedBlocks, setCompletedBlocks] = useState<Set<number>>(new Set());
  const [lessonStarted, setLessonStarted] = useState(false);

  // Fetch lesson data
  const { data: lesson, isLoading: lessonLoading } = useQuery({
    queryKey: ['lesson', lessonId],
    queryFn: async () => {
      const response = await fetch(`/api/lessons/${lessonId}`);
      if (!response.ok) throw new Error('Failed to fetch lesson');
      return response.json();
    },
    enabled: !!lessonId,
  });

  // Fetch course data
  const { data: course, isLoading: courseLoading } = useQuery({
    queryKey: ['course', courseId],
    queryFn: async () => {
      const response = await fetch(`/api/courses/${courseId}`);
      if (!response.ok) throw new Error('Failed to fetch course');
      return response.json();
    },
    enabled: !!courseId,
  });

  // Check if this is a language learning lesson and redirect
  useEffect(() => {
    if (lesson && lesson.content?.type === 'lesson' && lesson.content?.lessonText) {
      setLocation(`/lessons/${lesson.id}`);
      return;
    }
  }, [lesson, setLocation]);

  const blocks: ContentBlock[] = lesson?.content?.blocks || [];
  const totalBlocks = blocks.length;
  const progress = totalBlocks > 0 ? (completedBlocks.size / totalBlocks) * 100 : 0;

  const handleBlockComplete = () => {
    setCompletedBlocks(prev => new Set(Array.from(prev).concat([currentBlockIndex])));
    if (currentBlockIndex < totalBlocks - 1) {
      setCurrentBlockIndex(prev => prev + 1);
    }
  };

  const handlePrevBlock = () => {
    if (currentBlockIndex > 0) {
      setCurrentBlockIndex(prev => prev - 1);
    }
  };

  const handleNextBlock = () => {
    if (currentBlockIndex < totalBlocks - 1) {
      setCurrentBlockIndex(prev => prev + 1);
    }
  };

  const isLessonComplete = completedBlocks.size === totalBlocks && totalBlocks > 0;
  const currentBlock = blocks[currentBlockIndex];

  // Mark text blocks as completed automatically when viewed
  useEffect(() => {
    if (currentBlock?.type === 'text' && !completedBlocks.has(currentBlockIndex)) {
      // Auto-complete text blocks after a short delay to simulate reading time
      const timer = setTimeout(() => {
        setCompletedBlocks(prev => new Set(Array.from(prev).concat([currentBlockIndex])));
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [currentBlockIndex, currentBlock, completedBlocks]);

  const renderBlockContent = (block: ContentBlock) => {
    if (!block) return null;

    switch (block.type) {
      case 'text':
        return (
          <div className="prose prose-lg max-w-none">
            <div className="text-gray-800 leading-relaxed text-lg">
              {typeof block.content === 'string' 
                ? block.content 
                : block.content?.text || 'No content available'
              }
            </div>
            {completedBlocks.has(currentBlockIndex) && (
              <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-center text-green-700">
                  <CheckCircle className="w-4 h-4 mr-2" />
                  <span className="text-sm font-medium">Section completed</span>
                </div>
              </div>
            )}
          </div>
        );

      case 'quiz':
        return (
          <div className="space-y-6">
            <h3 className="text-2xl font-bold text-gray-800 mb-4">
              {block.content?.question || 'Quiz Question'}
            </h3>
            <div className="grid gap-3">
              {(block.content?.options || []).map((option: any, index: number) => (
                <Button
                  key={index}
                  variant="outline"
                  className="p-4 h-auto text-left justify-start hover:bg-blue-50 hover:border-blue-300"
                  onClick={() => handleBlockComplete()}
                >
                  <span className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 font-bold mr-3 flex items-center justify-center text-sm">
                    {String.fromCharCode(65 + index)}
                  </span>
                  {option.text || option}
                </Button>
              ))}
            </div>
          </div>
        );

      case 'flashcards':
        const FlashcardComponent = () => {
          const [currentCardIndex, setCurrentCardIndex] = useState(0);
          const [isFlipped, setIsFlipped] = useState(false);
          const [cardRatings, setCardRatings] = useState<Map<number, 'again' | 'hard' | 'good' | 'easy'>>(new Map());
          const [showRating, setShowRating] = useState(false);
          const [cardQueue, setCardQueue] = useState<number[]>([]);
          
          const cards = block.content?.cards || [];
          
          // Initialize card queue on first load
          useEffect(() => {
            if (cardQueue.length === 0 && cards.length > 0) {
              setCardQueue(Array.from({ length: cards.length }, (_, i) => i));
            }
          }, [cards.length, cardQueue.length]);
          
          const currentCard = cards[cardQueue[currentCardIndex]];
          
          const handleRating = (rating: 'again' | 'hard' | 'good' | 'easy') => {
            const cardId = cardQueue[currentCardIndex];
            setCardRatings(prev => new Map(prev).set(cardId, rating));
            
            // Handle spaced repetition logic
            if (rating === 'again' || rating === 'hard') {
              // Add card back to queue for review (spaced repetition)
              const newQueue = [...cardQueue];
              const reviewPosition = Math.min(currentCardIndex + 3, newQueue.length);
              newQueue.splice(reviewPosition, 0, cardId);
              setCardQueue(newQueue);
            }
            
            // Move to next card
            if (currentCardIndex < cardQueue.length - 1) {
              setCurrentCardIndex(prev => prev + 1);
            } else {
              // All cards reviewed
              handleBlockComplete();
            }
            
            setIsFlipped(false);
            setShowRating(false);
          };
          
          const handleRevealAnswer = () => {
            setIsFlipped(true);
            setShowRating(true);
          };
          
          const allCardsReviewed = cardRatings.size >= cards.length;
          
          if (!currentCard) return <div>No flashcards available</div>;
          
          return (
            <div className="space-y-6">
              <div className="text-center">
                <h3 className="text-2xl font-bold text-gray-800 mb-2">Active Recall Study</h3>
                <p className="text-gray-600">Card {currentCardIndex + 1} of {cardQueue.length}</p>
                <div className="text-sm text-gray-500">
                  {cardRatings.size} cards reviewed • {cardQueue.length - currentCardIndex - 1} remaining
                </div>
              </div>
              
              <div className="flex justify-center">
                <Card className="w-full max-w-lg h-80 border-2 border-gray-200 shadow-lg">
                  <CardContent className="h-full flex flex-col justify-between p-8">
                    {!isFlipped ? (
                      // Question side
                      <div className="flex-1 flex items-center justify-center">
                        <div className="text-center">
                          <div className="text-2xl font-bold text-gray-800 mb-6 leading-relaxed">
                            {currentCard.front}
                          </div>
                        </div>
                      </div>
                    ) : (
                      // Answer side
                      <div className="flex-1 flex items-center justify-center">
                        <div className="text-center">
                          <div className="text-lg text-gray-600 mb-4 leading-relaxed">
                            {currentCard.front}
                          </div>
                          <Separator className="my-4" />
                          <div className="text-xl font-semibold text-gray-800 leading-relaxed">
                            {currentCard.back}
                          </div>
                        </div>
                      </div>
                    )}
                    
                    <div className="mt-6">
                      {!isFlipped ? (
                        <Button 
                          onClick={handleRevealAnswer}
                          className="w-full bg-blue-600 hover:bg-blue-700 text-lg py-6"
                        >
                          Show Answer
                        </Button>
                      ) : showRating ? (
                        <div className="space-y-4">
                          <p className="text-center text-sm text-gray-600 font-medium">
                            How well did you know this?
                          </p>
                          <div className="grid grid-cols-2 gap-2">
                            <Button 
                              variant="outline"
                              className="border-red-300 text-red-700 hover:bg-red-50 py-4"
                              onClick={() => handleRating('again')}
                            >
                              <div className="text-center">
                                <div className="font-semibold">Again</div>
                                <div className="text-xs">Review soon</div>
                              </div>
                            </Button>
                            <Button 
                              variant="outline"
                              className="border-orange-300 text-orange-700 hover:bg-orange-50 py-4"
                              onClick={() => handleRating('hard')}
                            >
                              <div className="text-center">
                                <div className="font-semibold">Hard</div>
                                <div className="text-xs">Difficult</div>
                              </div>
                            </Button>
                            <Button 
                              variant="outline"
                              className="border-green-300 text-green-700 hover:bg-green-50 py-4"
                              onClick={() => handleRating('good')}
                            >
                              <div className="text-center">
                                <div className="font-semibold">Good</div>
                                <div className="text-xs">Remembered</div>
                              </div>
                            </Button>
                            <Button 
                              variant="outline"
                              className="border-blue-300 text-blue-700 hover:bg-blue-50 py-4"
                              onClick={() => handleRating('easy')}
                            >
                              <div className="text-center">
                                <div className="font-semibold">Easy</div>
                                <div className="text-xs">Too easy</div>
                              </div>
                            </Button>
                          </div>
                        </div>
                      ) : null}
                    </div>
                  </CardContent>
                </Card>
              </div>
              
              <div className="flex justify-center">
                <div className="flex space-x-1">
                  {Array.from({ length: Math.min(cardQueue.length, 20) }).map((_, index) => {
                    const cardId = cardQueue[index];
                    const rating = cardRatings.get(cardId);
                    return (
                      <div 
                        key={index} 
                        className={`w-3 h-3 rounded-full ${
                          index === currentCardIndex 
                            ? 'bg-blue-500 ring-2 ring-blue-200' 
                            : rating === 'again' || rating === 'hard'
                              ? 'bg-orange-400'
                              : rating === 'good' || rating === 'easy'
                                ? 'bg-green-400'
                                : 'bg-gray-300'
                        }`} 
                      />
                    );
                  })}
                  {cardQueue.length > 20 && (
                    <span className="text-xs text-gray-500 ml-2">
                      +{cardQueue.length - 20} more
                    </span>
                  )}
                </div>
              </div>
              
              {allCardsReviewed && (
                <div className="text-center p-6 bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-lg">
                  <div className="flex items-center justify-center text-green-700 mb-2">
                    <Trophy className="w-6 h-6 mr-2" />
                    <span className="text-lg font-bold">Study Session Complete!</span>
                  </div>
                  <p className="text-green-600">
                    You've reviewed all {cards.length} flashcards using active recall.
                  </p>
                </div>
              )}
            </div>
          );
        };
        
        return <FlashcardComponent />;

      case 'flashcard-pack':
        const FlashcardPackComponent = () => {
          const [currentCardIndex, setCurrentCardIndex] = useState(0);
          const [isFlipped, setIsFlipped] = useState(false);
          const [cardRatings, setCardRatings] = useState<Map<number, 'again' | 'hard' | 'good' | 'easy'>>(new Map());
          const [showRating, setShowRating] = useState(false);
          
          const packData = block.content;
          const cards = packData?.cards || [];
          const packTitle = packData?.title || 'Flashcard Pack';
          
          const currentCard = cards[currentCardIndex];
          
          const handleRating = (rating: 'again' | 'hard' | 'good' | 'easy') => {
            setCardRatings(prev => new Map(prev).set(currentCardIndex, rating));
            
            if (currentCardIndex < cards.length - 1) {
              setCurrentCardIndex(prev => prev + 1);
            } else {
              handleBlockComplete();
            }
            
            setIsFlipped(false);
            setShowRating(false);
          };
          
          const handleRevealAnswer = () => {
            setIsFlipped(true);
            setShowRating(true);
          };
          
          if (!currentCard || cards.length === 0) {
            return (
              <div className="text-center py-8">
                <p className="text-gray-600">No flashcards available</p>
                <Button onClick={handleBlockComplete} className="mt-4">Continue</Button>
              </div>
            );
          }
          
          return (
            <div className="space-y-6">
              <div className="text-center">
                <h3 className="text-2xl font-bold text-indigo-800 mb-2">{packTitle}</h3>
                <p className="text-gray-600">Card {currentCardIndex + 1} of {cards.length}</p>
                <Badge variant="outline" className="mt-2">Spaced Repetition Learning</Badge>
              </div>
              
              <div className="flex justify-center">
                <Card className="w-full max-w-lg h-80 border-2 border-indigo-200 shadow-lg">
                  <CardContent className="h-full flex flex-col justify-between p-8">
                    {!isFlipped ? (
                      <div className="flex-1 flex items-center justify-center">
                        <div className="text-center">
                          <div className="text-2xl font-bold text-gray-800 mb-6 leading-relaxed">
                            {currentCard.front}
                          </div>
                          <Button onClick={handleRevealAnswer} className="bg-indigo-600 hover:bg-indigo-700">
                            Reveal Answer
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex-1 flex flex-col justify-center">
                        <div className="text-center mb-6">
                          <div className="text-lg text-gray-600 mb-4">{currentCard.front}</div>
                          <Separator className="my-4" />
                          <div className="text-xl font-semibold text-gray-800">{currentCard.back}</div>
                        </div>
                        
                        {showRating && (
                          <div className="grid grid-cols-2 gap-3">
                            <Button variant="outline" onClick={() => handleRating('again')} className="border-red-300 text-red-700 hover:bg-red-50">
                              <div className="text-center">
                                <div className="font-semibold">Again</div>
                                <div className="text-xs">{'< 1 min'}</div>
                              </div>
                            </Button>
                            <Button variant="outline" onClick={() => handleRating('hard')} className="border-orange-300 text-orange-700 hover:bg-orange-50">
                              <div className="text-center">
                                <div className="font-semibold">Hard</div>
                                <div className="text-xs">{'< 6 min'}</div>
                              </div>
                            </Button>
                            <Button variant="outline" onClick={() => handleRating('good')} className="border-green-300 text-green-700 hover:bg-green-50">
                              <div className="text-center">
                                <div className="font-semibold">Good</div>
                                <div className="text-xs">{'< 10 min'}</div>
                              </div>
                            </Button>
                            <Button variant="outline" onClick={() => handleRating('easy')} className="border-blue-300 text-blue-700 hover:bg-blue-50">
                              <div className="text-center">
                                <div className="font-semibold">Easy</div>
                                <div className="text-xs">4 days</div>
                              </div>
                            </Button>
                          </div>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
              
              <div className="flex justify-center">
                <Progress value={(currentCardIndex / cards.length) * 100} className="w-full max-w-lg" />
              </div>
            </div>
          );
        };
        
        return <FlashcardPackComponent />;

      case 'interactive-quiz':
        const InteractiveQuizComponent = () => {
          const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
          const [selectedAnswers, setSelectedAnswers] = useState<Map<number, number>>(new Map());
          const [showResults, setShowResults] = useState(false);
          const [quizCompleted, setQuizCompleted] = useState(false);
          
          const quizData = block.content;
          const questions = quizData?.questions || [];
          const quizTitle = quizData?.title || 'Interactive Quiz';
          const passingScore = quizData?.passingScore || 70;
          
          const currentQuestion = questions[currentQuestionIndex];
          
          const handleAnswerSelect = (optionIndex: number) => {
            setSelectedAnswers(prev => new Map(prev).set(currentQuestionIndex, optionIndex));
          };
          
          const handleNextQuestion = () => {
            if (currentQuestionIndex < questions.length - 1) {
              setCurrentQuestionIndex(prev => prev + 1);
            } else {
              setShowResults(true);
              setQuizCompleted(true);
            }
          };
          
          const calculateScore = () => {
            let correct = 0;
            questions.forEach((question: any, index: number) => {
              const selectedAnswer = selectedAnswers.get(index);
              if (selectedAnswer === question.correctAnswer) {
                correct++;
              }
            });
            return Math.round((correct / questions.length) * 100);
          };
          
          const score = calculateScore();
          const passed = score >= passingScore;
          
          if (!currentQuestion || questions.length === 0) {
            return (
              <div className="text-center py-8">
                <p className="text-gray-600">No quiz questions available</p>
                <Button onClick={handleBlockComplete} className="mt-4">Continue</Button>
              </div>
            );
          }
          
          if (showResults) {
            return (
              <div className="space-y-6">
                <div className="text-center">
                  <h3 className="text-2xl font-bold text-green-800 mb-4">Quiz Results</h3>
                  <div className={`p-6 rounded-lg ${passed ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
                    <div className="text-4xl font-bold mb-2" style={{ color: passed ? '#16a34a' : '#dc2626' }}>
                      {score}%
                    </div>
                    <p className={`text-lg ${passed ? 'text-green-700' : 'text-red-700'}`}>
                      {passed ? '🎉 Congratulations! You passed!' : '😔 You need to study more.'}
                    </p>
                    <p className="text-gray-600 mt-2">
                      You got {selectedAnswers.size} out of {questions.length} questions correct
                    </p>
                  </div>
                </div>
                
                <div className="space-y-4">
                  {questions.map((question: any, index: number) => {
                    const selectedAnswer = selectedAnswers.get(index);
                    const isCorrect = selectedAnswer === question.correctAnswer;
                    
                    return (
                      <Card key={index} className="border">
                        <CardContent className="p-4">
                          <div className="flex items-start space-x-3">
                            <div className={`w-6 h-6 rounded-full flex items-center justify-center text-sm font-bold ${
                              isCorrect ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                            }`}>
                              {isCorrect ? '✓' : '✗'}
                            </div>
                            <div className="flex-1">
                              <h4 className="font-medium text-gray-800 mb-2">{question.question}</h4>
                              <p className="text-sm text-gray-600 mb-2">
                                Your answer: {selectedAnswer !== undefined && question.options ? question.options[selectedAnswer] : 'No answer'} 
                                {!isCorrect && question.options && (
                                  <span className="text-green-600 ml-2">
                                    (Correct: {question.options[question.correctAnswer]})
                                  </span>
                                )}
                              </p>
                              {question.explanation && (
                                <p className="text-xs text-gray-500 bg-gray-50 p-2 rounded">
                                  {question.explanation}
                                </p>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
                
                <div className="text-center">
                  <Button onClick={handleBlockComplete} className="bg-green-600 hover:bg-green-700">
                    Continue to Next Section
                  </Button>
                </div>
              </div>
            );
          }
          
          return (
            <div className="space-y-6">
              <div className="text-center">
                <h3 className="text-2xl font-bold text-green-800 mb-2">{quizTitle}</h3>
                <p className="text-gray-600">Question {currentQuestionIndex + 1} of {questions.length}</p>
                <Badge variant="outline" className="mt-2">Passing Score: {passingScore}%</Badge>
              </div>
              
              <Card className="border-2 border-green-200">
                <CardContent className="p-6">
                  <h4 className="text-xl font-semibold text-gray-800 mb-6">{currentQuestion.question}</h4>
                  
                  <div className="space-y-3">
                    {currentQuestion.options?.map((option: string, index: number) => (
                      <Button
                        key={index}
                        variant={selectedAnswers.get(currentQuestionIndex) === index ? "default" : "outline"}
                        className="w-full p-4 h-auto text-left justify-start hover:bg-green-50 hover:border-green-300"
                        onClick={() => handleAnswerSelect(index)}
                      >
                        <span className="w-8 h-8 rounded-full bg-green-100 text-green-700 font-bold mr-3 flex items-center justify-center text-sm">
                          {String.fromCharCode(65 + index)}
                        </span>
                        {option}
                      </Button>
                    ))}
                  </div>
                  
                  <div className="mt-6 flex justify-between items-center">
                    <Progress value={((currentQuestionIndex + 1) / questions.length) * 100} className="flex-1 mr-4" />
                    <Button 
                      onClick={handleNextQuestion}
                      disabled={!selectedAnswers.has(currentQuestionIndex)}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      {currentQuestionIndex === questions.length - 1 ? 'Finish Quiz' : 'Next Question'}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          );
        };
        
        return <InteractiveQuizComponent />;

      default:
        return (
          <div className="text-center py-8">
            <p className="text-gray-600">Content type not supported: {block.type}</p>
            <Button onClick={handleBlockComplete} className="mt-4">
              Continue
            </Button>
          </div>
        );
    }
  };

  if (lessonLoading || courseLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading lesson...</p>
        </div>
      </div>
    );
  }

  if (!lesson || !course) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="text-center py-8">
            <h2 className="text-xl font-semibold text-gray-800 mb-2">Lesson Not Found</h2>
            <p className="text-gray-600 mb-4">The lesson you're looking for doesn't exist.</p>
            <Button onClick={() => setLocation('/courses')}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Courses
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!lessonStarted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-2xl mx-auto">
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
              <Button 
                variant="ghost" 
                onClick={() => setLocation(`/courses/${courseId}`)}
                className="text-gray-600 hover:text-gray-800"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Course
              </Button>
            </div>

            {/* Lesson Introduction Card */}
            <Card className="bg-white/30 backdrop-blur-xl border border-white/20 shadow-2xl rounded-3xl overflow-hidden">
              <CardHeader className="text-center pb-6 bg-gradient-to-br from-white/10 to-transparent">
                <div className="flex items-center justify-center mb-4">
                  <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 flex items-center justify-center shadow-xl">
                    {lesson.icon ? (
                      (() => {
                        const IconComponent = getIconByName(lesson.icon);
                        return <IconComponent className="w-10 h-10 text-white" />;
                      })()
                    ) : (
                      <BookOpen className="w-10 h-10 text-white" />
                    )}
                  </div>
                </div>
                
                <CardTitle className="text-3xl font-bold tracking-tight text-gray-800 mb-2">
                  {lesson.title}
                </CardTitle>
                
                <div className="flex items-center justify-center gap-6 text-sm text-gray-600">
                  <div className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    <span>~10 min</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <BookOpen className="w-4 h-4" />
                    <span>{totalBlocks} sections</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Trophy className="w-4 h-4" />
                    <span>+10 XP</span>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent className="p-8">
                <div className="text-center">
                  <p className="text-gray-600 text-lg mb-8 leading-relaxed">
                    Ready to learn? This lesson contains {totalBlocks} interactive sections to help you master the topic.
                  </p>
                  
                  <Button 
                    size="lg"
                    onClick={() => setLessonStarted(true)}
                    className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white px-12 py-6 text-xl font-bold shadow-xl rounded-full transform hover:scale-105 transition-all duration-200"
                  >
                    <Play className="w-6 h-6 mr-3" />
                    Start Lesson
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  if (isLessonComplete) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-2xl mx-auto text-center">
            {/* Completion Celebration */}
            <Card className="bg-white/30 backdrop-blur-xl border border-white/20 shadow-2xl rounded-3xl overflow-hidden">
              <CardContent className="p-12">
                <div className="mb-8">
                  <div className="w-24 h-24 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6 animate-bounce">
                    <Trophy className="w-12 h-12 text-white" />
                  </div>
                  
                  <h1 className="text-4xl font-bold text-gray-800 mb-4">
                    Lesson Complete! 🎉
                  </h1>
                  
                  <p className="text-xl text-gray-600 mb-8">
                    Great job! You've successfully completed "{lesson.title}"
                  </p>
                  
                  <div className="flex items-center justify-center gap-8 mb-8">
                    <div className="text-center">
                      <div className="text-3xl font-bold text-green-600">+10</div>
                      <div className="text-sm text-gray-600">XP Earned</div>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-purple-600">100%</div>
                      <div className="text-sm text-gray-600">Complete</div>
                    </div>
                    <div className="text-center">
                      <div className="flex items-center justify-center">
                        {[1, 2, 3].map(i => (
                          <Star key={i} className="w-6 h-6 text-yellow-400 fill-current" />
                        ))}
                      </div>
                      <div className="text-sm text-gray-600">Perfect!</div>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <Button 
                    size="lg"
                    onClick={() => setLocation(`/courses/${courseId}`)}
                    className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
                  >
                    Continue to Next Lesson
                  </Button>
                  
                  <Button 
                    variant="outline"
                    onClick={() => {
                      setLessonStarted(false);
                      setCurrentBlockIndex(0);
                      setCompletedBlocks(new Set());
                    }}
                    className="w-full"
                  >
                    <RotateCcw className="w-4 h-4 mr-2" />
                    Retake Lesson
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <div className="container mx-auto px-4 py-6">
        <div className="max-w-4xl mx-auto">
          {/* Header with Progress */}
          <div className="flex items-center justify-between mb-6">
            <Button 
              variant="ghost" 
              onClick={() => setLocation(`/courses/${courseId}`)}
              className="text-gray-600 hover:text-gray-800"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Exit
            </Button>
            
            <div className="flex-1 mx-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-600">
                  {currentBlockIndex + 1} of {totalBlocks}
                </span>
                <span className="text-sm font-medium text-gray-600">
                  {Math.round(progress)}% Complete
                </span>
              </div>
              <Progress value={progress} className="h-2" />
            </div>
            
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Trophy className="w-4 h-4" />
              <span>+10 XP</span>
            </div>
          </div>

          {/* Main Content */}
          <Card className="bg-white/30 backdrop-blur-xl border border-white/20 shadow-2xl rounded-3xl overflow-hidden min-h-[600px]">
            <CardContent className="p-8">
              {currentBlock && renderBlockContent(currentBlock)}
              
              {/* Navigation */}
              <div className="flex items-center justify-between mt-8 pt-6 border-t border-gray-200">
                <Button
                  variant="outline"
                  onClick={handlePrevBlock}
                  disabled={currentBlockIndex === 0}
                  className="flex items-center gap-2"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Previous
                </Button>
                
                <div className="text-center">
                  <p className="text-sm text-gray-600">
                    Section {currentBlockIndex + 1} of {totalBlocks}
                  </p>
                </div>
                
                {currentBlockIndex === totalBlocks - 1 ? (
                  <Button
                    onClick={handleBlockComplete}
                    className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 flex items-center gap-2"
                  >
                    <CheckCircle className="w-4 h-4" />
                    Complete Lesson
                  </Button>
                ) : (
                  <Button
                    onClick={handleNextBlock}
                    disabled={!completedBlocks.has(currentBlockIndex)}
                    className="flex items-center gap-2"
                  >
                    Next
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}