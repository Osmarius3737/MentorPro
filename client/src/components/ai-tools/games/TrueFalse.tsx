import React, { useState } from 'react';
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
  ThumbsUp,
  ThumbsDown,
  HelpCircle
} from 'lucide-react';
import { GameData } from '../GameGenerator';
import { motion } from 'framer-motion';

interface TrueFalseGameProps {
  gameData: GameData;
}

interface Statement {
  statement: string;
  isTrue: boolean;
}

interface GameStats {
  correct: number;
  wrong: number;
  skipped: number;
}

export function TrueFalseGame({ gameData }: TrueFalseGameProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<(boolean | null)[]>([]);
  const [gameStarted, setGameStarted] = useState(false);
  const [gameCompleted, setGameCompleted] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [gameTimer, setGameTimer] = useState<NodeJS.Timeout | null>(null);
  const [score, setScore] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [stats, setStats] = useState<GameStats>({ correct: 0, wrong: 0, skipped: 0 });

  // Get statements from game data
  const statements: Statement[] = gameData?.content?.statements || [];

  // Start game
  const startGame = () => {
    setGameStarted(true);
    setGameCompleted(false);
    setElapsedTime(0);
    setScore(0);
    setUserAnswers(Array(statements.length).fill(null));
    setCurrentIndex(0);
    setShowAnswer(false);
    setStats({ correct: 0, wrong: 0, skipped: 0 });
    
    // Start timer
    const timer = setInterval(() => {
      setElapsedTime(prev => prev + 1);
    }, 1000);
    setGameTimer(timer);
  };

  // Reset game
  const resetGame = () => {
    if (gameTimer) {
      clearInterval(gameTimer);
    }
    setGameStarted(false);
    setGameCompleted(false);
    setUserAnswers(Array(statements.length).fill(null));
    setCurrentIndex(0);
    setElapsedTime(0);
    setScore(0);
    setShowAnswer(false);
    setStats({ correct: 0, wrong: 0, skipped: 0 });
  };

  // End game
  const endGame = () => {
    setGameCompleted(true);
    if (gameTimer) {
      clearInterval(gameTimer);
      setGameTimer(null);
    }
    
    // Calculate final score
    const timeBonus = Math.max(0, 500 - (elapsedTime * 2));
    setScore(prev => prev + timeBonus);
  };

  // Handle user answer
  const handleAnswer = (answer: boolean) => {
    if (!gameStarted) {
      startGame();
      return;
    }
    
    if (gameCompleted || showAnswer) return;
    
    const isCorrect = answer === statements[currentIndex].isTrue;
    const newUserAnswers = [...userAnswers];
    newUserAnswers[currentIndex] = answer;
    setUserAnswers(newUserAnswers);
    
    // Update stats
    const newStats = { ...stats };
    if (isCorrect) {
      newStats.correct++;
      setScore(prev => prev + 100);
    } else {
      newStats.wrong++;
    }
    setStats(newStats);
    
    setShowAnswer(true);
    
    // Auto-advance after a delay
    setTimeout(() => {
      if (currentIndex < statements.length - 1) {
        setCurrentIndex(prev => prev + 1);
        setShowAnswer(false);
      } else {
        endGame();
      }
    }, 1500);
  };

  // Skip current question
  const skipQuestion = () => {
    if (!gameStarted) {
      startGame();
      return;
    }
    
    if (gameCompleted) return;
    
    const newUserAnswers = [...userAnswers];
    newUserAnswers[currentIndex] = null;
    setUserAnswers(newUserAnswers);
    
    // Update stats
    const newStats = { ...stats };
    newStats.skipped++;
    setStats(newStats);
    
    // Move to next question
    if (currentIndex < statements.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setShowAnswer(false);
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

  if (!statements || statements.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center">
        <p>No true/false statements found.</p>
      </div>
    );
  }

  return (
    <div className="true-false-game">
      {/* Game status bar */}
      <div className="flex justify-between items-center mb-4">
        <div className="flex items-center gap-4">
          <Badge variant="outline" className="flex items-center">
            <Clock className="h-3 w-3 mr-1" />
            {formatTime(elapsedTime)}
          </Badge>
          
          <Badge variant="outline" className="flex items-center">
            Question {currentIndex + 1} of {statements.length}
          </Badge>
        </div>
        
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">Score: {score}</span>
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
        value={(currentIndex / statements.length) * 100} 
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
            Start Game
          </Button>
        )}
      </div>
      
      {/* Game completed message */}
      {gameCompleted && (
        <div className="bg-muted rounded-lg p-4 mb-6 text-center">
          <h4 className="font-bold flex items-center justify-center gap-2">
            <Trophy className="h-5 w-5 text-yellow-500" />
            Game Complete!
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
      {!gameCompleted && (
        <Card className="mb-6">
          <CardContent className="p-6">
            <h3 className="text-lg font-medium mb-4 text-center">
              {statements[currentIndex].statement}
            </h3>
            
            {showAnswer && (
              <div className={`text-center mb-4 ${statements[currentIndex].isTrue ? 'text-green-500' : 'text-red-500'}`}>
                <Badge className={statements[currentIndex].isTrue ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                  {statements[currentIndex].isTrue ? 'TRUE' : 'FALSE'}
                </Badge>
              </div>
            )}
            
            <div className="flex justify-center gap-4 mt-6">
              <motion.div 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Button 
                  variant={showAnswer 
                    ? statements[currentIndex].isTrue ? 'default' : 'outline'
                    : 'outline'
                  }
                  className={`px-8 py-6 ${showAnswer && statements[currentIndex].isTrue ? 'bg-green-500 hover:bg-green-600' : ''}`}
                  onClick={() => handleAnswer(true)}
                  disabled={showAnswer}
                >
                  <ThumbsUp className="h-6 w-6 mr-2" />
                  TRUE
                </Button>
              </motion.div>
              
              <motion.div 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Button 
                  variant={showAnswer 
                    ? !statements[currentIndex].isTrue ? 'default' : 'outline'
                    : 'outline'
                  }
                  className={`px-8 py-6 ${showAnswer && !statements[currentIndex].isTrue ? 'bg-green-500 hover:bg-green-600' : ''}`}
                  onClick={() => handleAnswer(false)}
                  disabled={showAnswer}
                >
                  <ThumbsDown className="h-6 w-6 mr-2" />
                  FALSE
                </Button>
              </motion.div>
            </div>
            
            {!showAnswer && (
              <div className="text-center mt-4">
                <Button variant="ghost" size="sm" onClick={skipQuestion}>
                  <HelpCircle className="h-4 w-4 mr-1" />
                  Skip
                </Button>
              </div>
            )}
            
            {showAnswer && userAnswers[currentIndex] !== null && (
              <div className="mt-4 text-center">
                {userAnswers[currentIndex] === statements[currentIndex].isTrue ? (
                  <div className="text-green-500 flex items-center justify-center gap-1">
                    <CheckCircle className="h-4 w-4" />
                    <span>Correct!</span>
                  </div>
                ) : (
                  <div className="text-red-500 flex items-center justify-center gap-1">
                    <XCircle className="h-4 w-4" />
                    <span>Incorrect!</span>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}