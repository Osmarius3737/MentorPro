import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  RefreshCw, 
  Clock, 
  Trophy, 
  CheckCircle, 
  XCircle, 
  Star,
  SkipForward
} from 'lucide-react';
import { GameData } from '../GameGenerator';
import { motion } from 'framer-motion';

interface QuizDuelGameProps {
  gameData: GameData;
}

interface Question {
  question: string;
  options: string[];
  correctIndex: number;
}

interface QuestionState extends Question {
  userAnswer: number | null;
  isCorrect: boolean;
  isSkipped: boolean;
}

export function QuizDuelGame({ gameData }: QuizDuelGameProps) {
  const [questions, setQuestions] = useState<QuestionState[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [gameStarted, setGameStarted] = useState(false);
  const [gameCompleted, setGameCompleted] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [gameTimer, setGameTimer] = useState<NodeJS.Timeout | null>(null);
  const [score, setScore] = useState(0);
  const [stats, setStats] = useState({ correct: 0, wrong: 0, skipped: 0 });
  const [streak, setStreak] = useState(0);

  // Initialize game from gameData
  useEffect(() => {
    if (gameData?.content?.questions) {
      const initialQuestions = gameData.content.questions.map((q: Question) => ({
        ...q,
        userAnswer: null,
        isCorrect: false,
        isSkipped: false
      }));
      
      setQuestions(initialQuestions);
    }
  }, [gameData]);

  // Handle timer
  useEffect(() => {
    if (gameStarted && !gameCompleted) {
      const timer = setInterval(() => {
        setElapsedTime(prev => prev + 1);
      }, 1000);
      setGameTimer(timer);

      return () => clearInterval(timer);
    }
  }, [gameStarted, gameCompleted]);

  // Start game
  const startGame = () => {
    setGameStarted(true);
    setGameCompleted(false);
    setElapsedTime(0);
    setScore(0);
    setStreak(0);
    setCurrentIndex(0);
    setStats({ correct: 0, wrong: 0, skipped: 0 });
    
    // Reset questions
    setQuestions(questions.map(q => ({
      ...q,
      userAnswer: null,
      isCorrect: false,
      isSkipped: false
    })));
  };

  // Reset game
  const resetGame = () => {
    if (gameTimer) {
      clearInterval(gameTimer);
    }
    setGameStarted(false);
    setGameCompleted(false);
    setElapsedTime(0);
    setScore(0);
    setStreak(0);
    setCurrentIndex(0);
    setStats({ correct: 0, wrong: 0, skipped: 0 });
    
    // Reset questions
    setQuestions(questions.map(q => ({
      ...q,
      userAnswer: null,
      isCorrect: false,
      isSkipped: false
    })));
  };

  // End game
  const endGame = () => {
    setGameCompleted(true);
    if (gameTimer) {
      clearInterval(gameTimer);
      setGameTimer(null);
    }
    
    // Calculate final score
    const accuracyBonus = Math.floor((stats.correct / questions.length) * 300);
    const timeBonus = Math.max(0, 300 - (elapsedTime * 0.5));
    const skippedPenalty = stats.skipped * 30;
    
    const finalScore = Math.max(0, score + accuracyBonus + timeBonus - skippedPenalty);
    setScore(finalScore);
  };

  // Handle answer selection
  const handleAnswer = (optionIndex: number) => {
    if (gameCompleted) return;
    
    // Start game if not started
    if (!gameStarted) {
      startGame();
    }
    
    const currentQuestion = questions[currentIndex];
    const isCorrect = optionIndex === currentQuestion.correctIndex;
    
    // Update question state
    const updatedQuestions = [...questions];
    updatedQuestions[currentIndex].userAnswer = optionIndex;
    updatedQuestions[currentIndex].isCorrect = isCorrect;
    setQuestions(updatedQuestions);
    
    // Update stats
    const newStats = { ...stats };
    if (isCorrect) {
      newStats.correct++;
      const newStreak = streak + 1;
      setStreak(newStreak);
      
      // Calculate score with streak bonus
      const streakBonus = Math.min(newStreak * 10, 50);
      setScore(prev => prev + 100 + streakBonus);
    } else {
      newStats.wrong++;
      setStreak(0);
    }
    setStats(newStats);
    
    // Move to next question after a delay
    setTimeout(() => {
      if (currentIndex < questions.length - 1) {
        setCurrentIndex(prev => prev + 1);
      } else {
        endGame();
      }
    }, 1500);
  };

  // Skip question
  const skipQuestion = () => {
    if (gameCompleted) return;
    
    // Start game if not started
    if (!gameStarted) {
      startGame();
    }
    
    // Update question state
    const updatedQuestions = [...questions];
    updatedQuestions[currentIndex].isSkipped = true;
    setQuestions(updatedQuestions);
    
    // Update stats
    const newStats = { ...stats };
    newStats.skipped++;
    setStats(newStats);
    setStreak(0);
    
    // Move to next question
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      endGame();
    }
  };

  // Format time
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (!questions || questions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center">
        <p>No quiz questions found.</p>
      </div>
    );
  }

  const currentQuestion = questions[currentIndex];

  return (
    <div className="quiz-duel-game">
      {/* Game status bar */}
      <div className="flex justify-between items-center mb-4">
        <div className="flex items-center gap-4">
          <Badge variant="outline" className="flex items-center">
            <Clock className="h-3 w-3 mr-1" />
            {formatTime(elapsedTime)}
          </Badge>
          
          <Badge variant="outline" className="flex items-center">
            Question {currentIndex + 1} of {questions.length}
          </Badge>
        </div>
        
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">Score: {score}</span>
          {streak > 1 && (
            <Badge className="bg-blue-500">
              <Star className="h-3 w-3 mr-1" />
              Streak: {streak}
            </Badge>
          )}
          {gameCompleted && (
            <Badge className="bg-green-500">
              <Trophy className="h-3 w-3 mr-1" />
              Complete!
            </Badge>
          )}
        </div>
      </div>
      
      {/* Progress bar */}
      <Progress 
        value={(currentIndex / questions.length) * 100} 
        className="mb-4"
      />
      
      {/* Game controls */}
      <div className="flex justify-between mb-6">
        <Button 
          variant="outline" 
          size="sm"
          onClick={resetGame}
        >
          <RefreshCw className="h-4 w-4 mr-1" />
          Restart
        </Button>
        
        {!gameStarted && !gameCompleted && (
          <Button size="sm" onClick={startGame}>
            Start Quiz
          </Button>
        )}
      </div>
      
      {/* Game completed message */}
      {gameCompleted && (
        <div className="bg-muted rounded-lg p-4 mb-6 text-center">
          <h4 className="font-bold flex items-center justify-center gap-2">
            <Trophy className="h-5 w-5 text-yellow-500" />
            Quiz Complete!
          </h4>
          <p className="text-sm mb-2">You've answered all the questions!</p>
          <div className="flex justify-center gap-6 mt-3">
            <div className="text-center">
              <div className="text-xl font-bold text-green-500">{stats.correct}</div>
              <div className="text-xs text-muted-foreground">Correct</div>
            </div>
            <div className="text-center">
              <div className="text-xl font-bold text-red-500">{stats.wrong}</div>
              <div className="text-xs text-muted-foreground">Wrong</div>
            </div>
            <div className="text-center">
              <div className="text-xl font-bold text-gray-500">{stats.skipped}</div>
              <div className="text-xs text-muted-foreground">Skipped</div>
            </div>
          </div>
          <div className="mt-3">
            <div className="text-xl font-bold">{score}</div>
            <div className="text-xs text-muted-foreground">Final Score</div>
          </div>
          <Button className="mt-4" onClick={resetGame}>
            Play Again
          </Button>
        </div>
      )}
      
      {/* Current question */}
      {!gameCompleted && currentQuestion && (
        <Card className="mb-6">
          <CardContent className="p-6">
            <h3 className="text-lg font-medium mb-6 text-center">
              {currentQuestion.question}
            </h3>
            
            <div className="flex flex-col gap-3 mt-4">
              {currentQuestion.options.map((option, index) => {
                const isSelected = currentQuestion.userAnswer === index;
                const isCorrect = index === currentQuestion.correctIndex;
                const showResult = currentQuestion.userAnswer !== null;
                
                return (
                  <motion.div
                    key={index}
                    whileHover={{ scale: !showResult ? 1.02 : 1 }}
                    whileTap={{ scale: !showResult ? 0.98 : 1 }}
                  >
                    <Button
                      variant={isSelected ? 'default' : 'outline'}
                      className={`w-full justify-start text-left p-4 h-auto ${
                        showResult && isCorrect ? 'bg-green-100 border-green-500 text-green-800' : ''
                      } ${
                        showResult && isSelected && !isCorrect ? 'bg-red-100 border-red-500 text-red-800' : ''
                      }`}
                      onClick={() => !showResult && handleAnswer(index)}
                      disabled={showResult}
                    >
                      <div className="flex items-center w-full">
                        <span className="mr-3 flex-none bg-muted w-6 h-6 rounded-full flex items-center justify-center text-sm">
                          {String.fromCharCode(65 + index)}
                        </span>
                        <span className="flex-1">{option}</span>
                        {showResult && isCorrect && (
                          <CheckCircle className="h-5 w-5 text-green-600 ml-2" />
                        )}
                        {showResult && isSelected && !isCorrect && (
                          <XCircle className="h-5 w-5 text-red-600 ml-2" />
                        )}
                      </div>
                    </Button>
                  </motion.div>
                );
              })}
            </div>
            
            {!currentQuestion.userAnswer && (
              <div className="text-center mt-4">
                <Button variant="ghost" size="sm" onClick={skipQuestion}>
                  <SkipForward className="h-4 w-4 mr-1" />
                  Skip
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}