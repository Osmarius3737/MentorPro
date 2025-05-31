import React, { useState, useEffect } from 'react';
import { useRoute, useLocation } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ArrowLeft, Star, Play, CheckCircle, Lock, Trophy, X } from 'lucide-react';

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
  type: 'text' | 'image' | 'video' | 'quiz' | 'flashcards';
  content: any;
  order: number;
}

interface PlanetNodeProps {
  block: ContentBlock;
  orbitIndex: number;
  totalBlocks: number;
  onClick: () => void;
  isCompleted?: boolean;
  isLocked?: boolean;
}

const PlanetNode = ({ block, orbitIndex, totalBlocks, onClick, isCompleted = false, isLocked = false }: PlanetNodeProps) => {
  const radius = 120 + (orbitIndex * 30);
  const angle = (orbitIndex / totalBlocks) * 360;
  const x = Math.cos((angle - 90) * Math.PI / 180) * radius;
  const y = Math.sin((angle - 90) * Math.PI / 180) * radius;
  
  const planetColors = {
    text: 'from-blue-400 to-blue-600',
    image: 'from-green-400 to-green-600',
    video: 'from-red-400 to-red-600',
    quiz: 'from-purple-400 to-purple-600',
    flashcards: 'from-yellow-400 to-yellow-600'
  };
  
  const planetColor = planetColors[block.type] || 'from-gray-400 to-gray-600';
  
  return (
    <motion.div
      className="absolute z-10"
      style={{
        left: `calc(50% + ${x}px)`,
        top: `calc(50% + ${y}px)`,
        transform: 'translate(-50%, -50%)'
      }}
      initial={{ scale: 0, opacity: 0 }}
      animate={{ 
        scale: 1, 
        opacity: 1,
        rotate: 360
      }}
      transition={{ 
        delay: orbitIndex * 0.2,
        duration: 0.6,
        rotate: { duration: 15 + orbitIndex * 5, repeat: Infinity, ease: "linear" }
      }}
      whileHover={{ scale: 1.2 }}
      whileTap={{ scale: 0.9 }}
    >
      <motion.div
        className={`relative w-12 h-12 rounded-full bg-gradient-to-br ${planetColor} cursor-pointer shadow-lg border-2 ${
          isCompleted ? 'border-green-300 shadow-green-400/70' :
          isLocked ? 'border-gray-400 shadow-gray-400/70' :
          'border-white shadow-blue-400/70'
        }`}
        onClick={onClick}
        whileHover={{ 
          boxShadow: '0 0 20px rgba(59, 130, 246, 0.8)',
          scale: 1.1
        }}
      >
        {/* Planet surface details */}
        <div className="absolute inset-1 rounded-full bg-black/10" />
        <div className="absolute top-1 left-2 w-1.5 h-1.5 rounded-full bg-white/40" />
        <div className="absolute bottom-2 right-1 w-1 h-1 rounded-full bg-white/20" />
        
        {/* Status icon */}
        <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-white flex items-center justify-center shadow-md">
          {isCompleted ? (
            <CheckCircle className="w-3 h-3 text-green-600" />
          ) : isLocked ? (
            <Lock className="w-2 h-2 text-gray-600" />
          ) : (
            <Play className="w-2 h-2 text-blue-600" />
          )}
        </div>
        
        {/* Content type indicator */}
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-white font-bold text-xs">
            {block.type === 'text' ? 'T' :
             block.type === 'image' ? 'I' :
             block.type === 'video' ? 'V' :
             block.type === 'quiz' ? 'Q' :
             block.type === 'flashcards' ? 'F' : '?'}
          </span>
        </div>
      </motion.div>
      
      {/* Planet name */}
      <motion.div 
        className="absolute top-16 left-1/2 transform -translate-x-1/2 text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: orbitIndex * 0.2 + 0.3 }}
      >
        <div className="bg-black/80 text-white px-2 py-0.5 rounded text-xs whitespace-nowrap">
          {block.type.charAt(0).toUpperCase() + block.type.slice(1)}
        </div>
      </motion.div>
    </motion.div>
  );
};

const StarField = () => {
  const stars = Array.from({ length: 80 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 2 + 1,
    delay: Math.random() * 3
  }));
  
  return (
    <div className="absolute inset-0 overflow-hidden">
      {stars.map(star => (
        <motion.div
          key={star.id}
          className="absolute bg-white rounded-full"
          style={{
            left: `${star.x}%`,
            top: `${star.y}%`,
            width: `${star.size}px`,
            height: `${star.size}px`
          }}
          animate={{ 
            opacity: [0.2, 1, 0.2],
            scale: [0.8, 1.2, 0.8]
          }}
          transition={{
            duration: 3 + Math.random() * 2,
            repeat: Infinity,
            delay: star.delay
          }}
        />
      ))}
    </div>
  );
};

const OrbitRing = ({ radius }: { radius: number }) => (
  <motion.div
    className="absolute border border-white/15 rounded-full pointer-events-none"
    style={{
      width: radius * 2,
      height: radius * 2,
      left: '50%',
      top: '50%',
      transform: 'translate(-50%, -50%)'
    }}
    initial={{ opacity: 0, scale: 0.8 }}
    animate={{ opacity: 1, scale: 1 }}
    transition={{ duration: 1, delay: 0.5 }}
  />
);

interface FlashcardComponentProps {
  flashcardData: any;
}

const FlashcardComponent = ({ flashcardData }: FlashcardComponentProps) => {
  // Handle both single flashcard and array of flashcards
  const flashcards = Array.isArray(flashcardData) ? flashcardData.map(f => f.content) : [flashcardData];
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const currentCard = flashcards[currentCardIndex];

  const handleNext = () => {
    if (currentCardIndex < flashcards.length - 1) {
      setCurrentCardIndex(currentCardIndex + 1);
      setIsFlipped(false);
    }
  };

  const handlePrevious = () => {
    if (currentCardIndex > 0) {
      setCurrentCardIndex(currentCardIndex - 1);
      setIsFlipped(false);
    }
  };

  const handleFlip = () => {
    setIsFlipped(!isFlipped);
  };

  if (!currentCard) {
    return <div className="text-white">No flashcard data available</div>;
  }

  return (
    <div className="space-y-6">
      {/* Flashcard progress indicator */}
      {flashcards.length > 1 && (
        <div className="bg-gray-800 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-gray-300 text-sm">Flashcard Progress</span>
            <span className="text-gray-300 text-sm">{currentCardIndex + 1} of {flashcards.length}</span>
          </div>
          <div className="w-full bg-gray-700 rounded-full h-2">
            <div 
              className="bg-purple-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${((currentCardIndex + 1) / flashcards.length) * 100}%` }}
            />
          </div>
        </div>
      )}

      {/* Flashcard */}
      <div className="perspective-1000">
        <motion.div
          className="relative w-full h-64 bg-gray-800 rounded-lg cursor-pointer transform-style-preserve-3d"
          animate={{ rotateY: isFlipped ? 180 : 0 }}
          transition={{ duration: 0.6 }}
          onClick={handleFlip}
        >
          {/* Front of card */}
          <div className="absolute inset-0 backface-hidden flex items-center justify-center p-6">
            <div className="text-center">
              <h3 className="text-xl font-semibold text-white mb-4">Question</h3>
              <p className="text-gray-300 text-lg">{currentCard.front || currentCard.question || 'Click to reveal answer'}</p>
            </div>
          </div>
          
          {/* Back of card */}
          <div className="absolute inset-0 backface-hidden rotate-y-180 flex items-center justify-center p-6 bg-purple-800">
            <div className="text-center">
              <h3 className="text-xl font-semibold text-white mb-4">Answer</h3>
              <p className="text-gray-100 text-lg">{currentCard.back || currentCard.answer || 'No answer provided'}</p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Instructions */}
      <div className="text-center">
        <p className="text-gray-400 text-sm">Click the card to flip it</p>
      </div>

      {/* Navigation */}
      {flashcards.length > 1 && (
        <div className="flex gap-2">
          <Button
            onClick={handlePrevious}
            disabled={currentCardIndex === 0}
            variant="outline"
            className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-700"
          >
            Previous
          </Button>
          <Button
            onClick={handleNext}
            disabled={currentCardIndex === flashcards.length - 1}
            className="flex-1 bg-purple-600 hover:bg-purple-700 text-white"
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
};

interface QuizComponentProps {
  quizData: any;
}

const QuizComponent = ({ quizData }: QuizComponentProps) => {
  // Handle both single quiz and array of quizzes
  const quizzes = Array.isArray(quizData) ? quizData.map(q => q.content) : [quizData];
  const [currentQuizIndex, setCurrentQuizIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [completedQuizzes, setCompletedQuizzes] = useState<boolean[]>(new Array(quizzes.length).fill(false));

  const currentQuiz = quizzes[currentQuizIndex];

  const handleAnswerSelect = (option: string) => {
    setSelectedAnswer(option);
  };

  const handleSubmit = () => {
    if (selectedAnswer && currentQuiz) {
      const correct = selectedAnswer === currentQuiz.correct_answer;
      setIsCorrect(correct);
      setShowResult(true);
      
      // Mark current quiz as completed
      const newCompleted = [...completedQuizzes];
      newCompleted[currentQuizIndex] = true;
      setCompletedQuizzes(newCompleted);
    }
  };

  const handleNextQuiz = () => {
    if (currentQuizIndex < quizzes.length - 1) {
      setCurrentQuizIndex(currentQuizIndex + 1);
      setSelectedAnswer(null);
      setShowResult(false);
      setIsCorrect(false);
    }
  };

  const handlePreviousQuiz = () => {
    if (currentQuizIndex > 0) {
      setCurrentQuizIndex(currentQuizIndex - 1);
      setSelectedAnswer(null);
      setShowResult(false);
      setIsCorrect(false);
    }
  };

  const handleReset = () => {
    setSelectedAnswer(null);
    setShowResult(false);
    setIsCorrect(false);
  };

  if (!currentQuiz) {
    return <div className="text-white">No quiz data available</div>;
  }

  return (
    <div className="space-y-6">
      {/* Quiz progress indicator */}
      {quizzes.length > 1 && (
        <div className="bg-gray-800 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-gray-300 text-sm">Quiz Progress</span>
            <span className="text-gray-300 text-sm">{currentQuizIndex + 1} of {quizzes.length}</span>
          </div>
          <div className="w-full bg-gray-700 rounded-full h-2">
            <div 
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${((currentQuizIndex + 1) / quizzes.length) * 100}%` }}
            />
          </div>
        </div>
      )}

      <div className="bg-gray-800 rounded-lg p-6">
        <h3 className="text-xl font-semibold text-white mb-4">{currentQuiz.question}</h3>
        
        <div className="space-y-3 mb-6">
          {currentQuiz.options?.map((option: string, index: number) => (
            <button
              key={index}
              onClick={() => handleAnswerSelect(option)}
              disabled={showResult}
              className={`w-full text-left p-4 rounded-lg border transition-all ${
                selectedAnswer === option
                  ? showResult
                    ? option === currentQuiz.correct_answer
                      ? 'bg-green-600 border-green-500 text-white'
                      : 'bg-red-600 border-red-500 text-white'
                    : 'bg-blue-600 border-blue-500 text-white'
                  : showResult && option === currentQuiz.correct_answer
                  ? 'bg-green-600 border-green-500 text-white'
                  : 'bg-gray-700 border-gray-600 text-gray-300 hover:bg-gray-600'
              }`}
            >
              {option}
            </button>
          ))}
        </div>

        {!showResult ? (
          <Button
            onClick={handleSubmit}
            disabled={!selectedAnswer}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white"
          >
            Submit Answer
          </Button>
        ) : (
          <div className="space-y-4">
            <div className={`p-4 rounded-lg ${isCorrect ? 'bg-green-900/50 border border-green-600' : 'bg-red-900/50 border border-red-600'}`}>
              <p className={`font-semibold ${isCorrect ? 'text-green-300' : 'text-red-300'}`}>
                {isCorrect ? '✓ Correct!' : '✗ Incorrect'}
              </p>
              {currentQuiz.explanation && (
                <p className="text-gray-300 mt-2">{currentQuiz.explanation}</p>
              )}
            </div>
            
            {/* Navigation buttons */}
            <div className="flex gap-2">
              {quizzes.length > 1 && (
                <>
                  <Button
                    onClick={handlePreviousQuiz}
                    disabled={currentQuizIndex === 0}
                    variant="outline"
                    className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-700"
                  >
                    Previous
                  </Button>
                  {currentQuizIndex < quizzes.length - 1 ? (
                    <Button
                      onClick={handleNextQuiz}
                      className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
                    >
                      Next Quiz
                    </Button>
                  ) : (
                    <Button
                      onClick={handleReset}
                      variant="outline"
                      className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-700"
                    >
                      Try Again
                    </Button>
                  )}
                </>
              )}
              {quizzes.length === 1 && (
                <Button
                  onClick={handleReset}
                  variant="outline"
                  className="w-full border-gray-600 text-gray-300 hover:bg-gray-700"
                >
                  Try Again
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default function GalaxyLessonView() {
  const [, params] = useRoute('/galaxy-lesson/:lessonId');
  const [, setLocation] = useLocation();
  const [currentBlockIndex, setCurrentBlockIndex] = useState(0);
  const [selectedBlock, setSelectedBlock] = useState<ContentBlock | null>(null);
  const [showContentModal, setShowContentModal] = useState(false);
  
  const lessonId = params?.lessonId ? parseInt(params.lessonId) : null;

  const { data: lesson, isLoading: lessonLoading } = useQuery<Lesson>({
    queryKey: [`/api/lessons/${lessonId}`],
    enabled: !!lessonId,
  });

  const { data: course, isLoading: courseLoading } = useQuery<Course>({
    queryKey: [`/api/courses/${lesson?.courseId}`],
    enabled: !!lesson?.courseId,
  });

  const allContentBlocks: ContentBlock[] = lesson?.content?.blocks || [];
  
  // Group content blocks by type for better organization
  const groupedBlocks = React.useMemo(() => {
    const groups: { [key: string]: ContentBlock[] } = {};
    const individual: ContentBlock[] = [];
    
    allContentBlocks.forEach(block => {
      if (block.type === 'quiz' || block.type === 'flashcards') {
        if (!groups[block.type]) {
          groups[block.type] = [];
        }
        groups[block.type].push(block);
      } else {
        individual.push(block);
      }
    });
    
    // Create grouped content blocks for display
    const contentBlocks: ContentBlock[] = [...individual];
    
    if (groups.quiz && groups.quiz.length > 0) {
      contentBlocks.push({
        id: 'grouped-quiz',
        type: 'quiz',
        content: groups.quiz,
        order: Math.max(...groups.quiz.map(q => q.order)) + 1
      });
    }
    
    if (groups.flashcards && groups.flashcards.length > 0) {
      contentBlocks.push({
        id: 'grouped-flashcards',
        type: 'flashcards',
        content: groups.flashcards,
        order: Math.max(...groups.flashcards.map(f => f.order)) + 1
      });
    }
    
    return contentBlocks.sort((a, b) => a.order - b.order);
  }, [allContentBlocks]);
  
  const contentBlocks = groupedBlocks;
  const completedBlocks = 0; // TODO: Get from user progress
  const progressPercentage = contentBlocks.length > 0 ? (completedBlocks / contentBlocks.length) * 100 : 0;

  const handleBlockClick = (blockIndex: number) => {
    setCurrentBlockIndex(blockIndex);
    setSelectedBlock(contentBlocks[blockIndex]);
    setShowContentModal(true);
  };

  const handleBackToGalaxy = () => {
    if (lesson) {
      setLocation(`/galaxy/${lesson.courseId}`);
    }
  };

  if (lessonLoading || courseLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-indigo-950 via-purple-900 to-black flex items-center justify-center">
        <motion.div
          className="text-white text-xl"
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          Navigating to star system...
        </motion.div>
      </div>
    );
  }

  if (!lesson || !course) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-indigo-950 via-purple-900 to-black flex items-center justify-center">
        <div className="text-white text-center">
          <h2 className="text-2xl font-bold mb-4">Star System Not Found</h2>
          <p className="text-gray-300 mb-6">This cosmic lesson doesn't exist in our galaxy.</p>
          <Button onClick={handleBackToGalaxy} variant="outline" className="border-white/20 text-white">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Return to Galaxy
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-screen bg-gradient-to-b from-indigo-950 via-purple-900 to-black overflow-hidden">
      {/* Star field background */}
      <StarField />
      
      {/* Central star (lesson) */}
      <motion.div
        className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 z-20"
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 1.2 }}
      >
        <div className="relative">
          {/* Star glow */}
          <motion.div
            className="absolute inset-0 w-32 h-32 rounded-full bg-yellow-300 opacity-40 blur-2xl"
            animate={{
              scale: [1, 1.3, 1],
              opacity: [0.4, 0.7, 0.4]
            }}
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
          
          {/* Star core */}
          <motion.div
            className="relative w-28 h-28 rounded-full bg-yellow-400 shadow-2xl flex items-center justify-center border-4 border-white/20"
            animate={{ 
              boxShadow: [
                '0 0 30px rgba(255, 235, 59, 0.8)',
                '0 0 50px rgba(255, 235, 59, 1)',
                '0 0 30px rgba(255, 235, 59, 0.8)'
              ]
            }}
            transition={{ duration: 4, repeat: Infinity }}
          >
            <Star className="w-12 h-12 text-white fill-white" />
            
            {/* Star rays */}
            {Array.from({ length: 12 }).map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-1 bg-white/80 origin-bottom"
                style={{
                  height: '20px',
                  left: '50%',
                  top: '50%',
                  transform: `translate(-50%, -50%) rotate(${i * 30}deg) translateY(-35px)`,
                }}
                animate={{
                  opacity: [0.4, 1, 0.4],
                  scaleY: [0.8, 1.4, 0.8]
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  delay: i * 0.1
                }}
              />
            ))}
          </motion.div>
          
          {/* Lesson info */}
          <motion.div
            className="absolute -bottom-20 left-1/2 transform -translate-x-1/2 text-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
          >
            <h2 className="text-white text-2xl font-bold mb-2">{lesson.title}</h2>
            <div className="flex items-center justify-center space-x-2 mb-3">
              <Trophy className="w-4 h-4 text-yellow-400" />
              <span className="text-yellow-400 text-sm font-medium">
                {completedBlocks}/{contentBlocks.length} Planets Explored
              </span>
            </div>
            <Progress value={progressPercentage} className="w-64" />
          </motion.div>
        </div>
      </motion.div>
      
      {/* Orbit rings */}
      {contentBlocks.map((_, index) => (
        <OrbitRing key={index} radius={120 + (index * 30)} />
      ))}
      
      {/* Planet content blocks */}
      {contentBlocks.map((block, index) => (
        <PlanetNode
          key={block.id}
          block={block}
          orbitIndex={index}
          totalBlocks={contentBlocks.length}
          onClick={() => handleBlockClick(index)}
          isCompleted={false} // TODO: Get from user progress
          isLocked={index > 0 && false} // TODO: Implement unlock logic
        />
      ))}
      
      {/* Navigation */}
      <motion.div
        className="absolute top-6 left-6 z-30"
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 1 }}
      >
        <Button
          onClick={handleBackToGalaxy}
          variant="outline"
          className="bg-black/50 border-white/20 text-white hover:bg-black/70 backdrop-blur-sm"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Galaxy
        </Button>
      </motion.div>
      
      {/* Lesson info panel */}
      <motion.div
        className="absolute top-6 right-6 z-30"
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 1 }}
      >
        <Card className="bg-black/50 border-white/20 backdrop-blur-sm">
          <CardContent className="p-4">
            <div className="text-white text-center">
              <h3 className="font-bold text-lg mb-1">{course.title}</h3>
              <p className="text-sm text-gray-300">Star System Explorer</p>
              <div className="mt-3 text-xs text-gray-400">
                Navigate through {contentBlocks.length} content planets
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Content Modal */}
      <Dialog open={showContentModal} onOpenChange={setShowContentModal}>
        <DialogContent className="max-w-4xl max-h-[80vh] bg-gray-900 border-gray-700 text-white overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-white">
              {selectedBlock?.type ? selectedBlock.type.charAt(0).toUpperCase() + selectedBlock.type.slice(1) : ''} Content
            </DialogTitle>
          </DialogHeader>
          <div className="mt-4">
            {selectedBlock && (
              <div className="space-y-4">
                {selectedBlock.type === 'text' && (
                  <div 
                    className="prose prose-invert max-w-none"
                    dangerouslySetInnerHTML={{ __html: selectedBlock.content?.text || selectedBlock.content || 'No content available' }}
                  />
                )}
                {selectedBlock.type === 'image' && (
                  <div className="text-center">
                    <img 
                      src={selectedBlock.content?.url || selectedBlock.content} 
                      alt="Content"
                      className="max-w-full h-auto rounded-lg"
                    />
                    {selectedBlock.content?.caption && (
                      <p className="mt-2 text-gray-400 text-sm">{selectedBlock.content.caption}</p>
                    )}
                  </div>
                )}
                {selectedBlock.type === 'video' && (
                  <div className="text-center">
                    <video 
                      controls 
                      className="max-w-full h-auto rounded-lg"
                      src={selectedBlock.content?.url || selectedBlock.content}
                    >
                      Your browser does not support the video tag.
                    </video>
                  </div>
                )}
                {selectedBlock.type === 'quiz' && (
                  <QuizComponent quizData={selectedBlock.content} />
                )}
                {selectedBlock.type === 'flashcards' && (
                  <FlashcardComponent flashcardData={selectedBlock.content} />
                )}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}