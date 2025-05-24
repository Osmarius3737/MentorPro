import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { 
  RefreshCw, 
  Clock, 
  Trophy, 
  CheckCircle, 
  XCircle,
  HelpCircle,
  Lightbulb
} from 'lucide-react';
import { GameData } from '../GameGenerator';
import { motion } from 'framer-motion';

interface WordBuilderGameProps {
  gameData: GameData;
}

interface Puzzle {
  word: string;
  clue: string;
}

interface PuzzleState {
  word: string;
  clue: string;
  userInput: string;
  isCorrect: boolean;
  hintShown: boolean;
  isSkipped: boolean;
}

export function WordBuilderGame({ gameData }: WordBuilderGameProps) {
  const [puzzles, setPuzzles] = useState<PuzzleState[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [gameStarted, setGameStarted] = useState(false);
  const [gameCompleted, setGameCompleted] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [gameTimer, setGameTimer] = useState<NodeJS.Timeout | null>(null);
  const [score, setScore] = useState(0);
  const [stats, setStats] = useState({ correct: 0, wrong: 0, skipped: 0 });

  // Initialize game from gameData
  useEffect(() => {
    if (gameData?.content?.puzzles) {
      const initialPuzzles = gameData.content.puzzles.map((puzzle: Puzzle) => ({
        word: puzzle.word.toUpperCase(),
        clue: puzzle.clue,
        userInput: '',
        isCorrect: false,
        hintShown: false,
        isSkipped: false
      }));
      
      setPuzzles(initialPuzzles);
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
    setCurrentIndex(0);
    setStats({ correct: 0, wrong: 0, skipped: 0 });
    
    // Reset puzzles
    setPuzzles(puzzles.map(puzzle => ({
      ...puzzle,
      userInput: '',
      isCorrect: false,
      hintShown: false,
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
    setCurrentIndex(0);
    setStats({ correct: 0, wrong: 0, skipped: 0 });
    
    // Reset puzzles
    setPuzzles(puzzles.map(puzzle => ({
      ...puzzle,
      userInput: '',
      isCorrect: false,
      hintShown: false,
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
    const correctCount = stats.correct;
    const totalPuzzles = puzzles.length;
    const accuracyBonus = Math.floor((correctCount / totalPuzzles) * 500);
    const timeBonus = Math.max(0, 500 - (elapsedTime * 0.5));
    const hintPenalty = puzzles.filter(p => p.hintShown).length * 50;
    
    const finalScore = Math.max(0, score + accuracyBonus + timeBonus - hintPenalty);
    setScore(finalScore);
  };

  // Handle input change
  const handleInputChange = (value: string) => {
    if (gameCompleted) return;
    
    // Start game if not started
    if (!gameStarted) {
      startGame();
    }
    
    // Update current puzzle input
    const updatedPuzzles = [...puzzles];
    updatedPuzzles[currentIndex].userInput = value.toUpperCase();
    setPuzzles(updatedPuzzles);
  };

  // Check answer
  const checkAnswer = () => {
    if (gameCompleted) return;
    
    const currentPuzzle = puzzles[currentIndex];
    const isCorrect = currentPuzzle.userInput.trim().toUpperCase() === currentPuzzle.word.toUpperCase();
    
    // Update puzzle state
    const updatedPuzzles = [...puzzles];
    updatedPuzzles[currentIndex].isCorrect = isCorrect;
    setPuzzles(updatedPuzzles);
    
    // Update stats
    const newStats = { ...stats };
    if (isCorrect) {
      newStats.correct++;
      setScore(prev => prev + 100);
    } else {
      newStats.wrong++;
    }
    setStats(newStats);
    
    // Move to next puzzle after a delay
    setTimeout(() => {
      if (currentIndex < puzzles.length - 1) {
        setCurrentIndex(prev => prev + 1);
      } else {
        endGame();
      }
    }, 1500);
  };

  // Skip puzzle
  const skipPuzzle = () => {
    if (gameCompleted) return;
    
    // Start game if not started
    if (!gameStarted) {
      startGame();
    }
    
    // Update puzzle state
    const updatedPuzzles = [...puzzles];
    updatedPuzzles[currentIndex].isSkipped = true;
    setPuzzles(updatedPuzzles);
    
    // Update stats
    const newStats = { ...stats };
    newStats.skipped++;
    setStats(newStats);
    
    // Move to next puzzle
    if (currentIndex < puzzles.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      endGame();
    }
  };

  // Show hint
  const showHint = () => {
    if (gameCompleted) return;
    
    // Start game if not started
    if (!gameStarted) {
      startGame();
    }
    
    // Update puzzle state
    const updatedPuzzles = [...puzzles];
    updatedPuzzles[currentIndex].hintShown = true;
    setPuzzles(updatedPuzzles);
    
    // Hint penalty
    setScore(prev => Math.max(0, prev - 25));
  };

  // Get hint text
  const getHintText = (word: string) => {
    const firstLetter = word.charAt(0);
    const lastLetter = word.charAt(word.length - 1);
    const length = word.length;
    
    return `Starts with "${firstLetter}", ends with "${lastLetter}", ${length} letters long`;
  };

  // Format time
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (!puzzles || puzzles.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center">
        <p>No word puzzles found.</p>
      </div>
    );
  }

  const currentPuzzle = puzzles[currentIndex];

  return (
    <div className="word-builder-game">
      {/* Game status bar */}
      <div className="flex justify-between items-center mb-4">
        <div className="flex items-center gap-4">
          <Badge variant="outline" className="flex items-center">
            <Clock className="h-3 w-3 mr-1" />
            {formatTime(elapsedTime)}
          </Badge>
          
          <Badge variant="outline" className="flex items-center">
            Puzzle {currentIndex + 1} of {puzzles.length}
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
        value={(currentIndex / puzzles.length) * 100} 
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
          <p className="text-sm mb-2">You've solved all the word puzzles!</p>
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
      
      {/* Current puzzle */}
      {!gameCompleted && currentPuzzle && (
        <Card className="mb-6">
          <CardContent className="p-6">
            <h3 className="text-lg font-medium mb-4 text-center">
              {currentPuzzle.clue}
            </h3>
            
            {currentPuzzle.hintShown && (
              <div className="text-center mb-4 bg-blue-50 p-2 rounded">
                <Badge variant="outline" className="bg-blue-100">
                  <Lightbulb className="h-3 w-3 mr-1 text-blue-500" />
                  Hint
                </Badge>
                <p className="text-sm mt-1">{getHintText(currentPuzzle.word)}</p>
              </div>
            )}
            
            <div className="flex flex-col items-center gap-4 mt-6">
              <div className="w-full max-w-md">
                <Input
                  value={currentPuzzle.userInput}
                  onChange={(e) => handleInputChange(e.target.value)}
                  placeholder="Type your answer here..."
                  className="text-center text-lg font-medium"
                  disabled={currentPuzzle.isCorrect || currentPuzzle.isSkipped}
                />
              </div>
              
              {currentPuzzle.isCorrect && (
                <div className="text-green-500 flex items-center justify-center gap-1">
                  <CheckCircle className="h-4 w-4" />
                  <span>Correct!</span>
                </div>
              )}
              
              {currentPuzzle.userInput && !currentPuzzle.isCorrect && (
                <div className="flex gap-2">
                  <Button onClick={checkAnswer}>
                    Check Answer
                  </Button>
                </div>
              )}
            </div>
            
            <div className="flex justify-center gap-4 mt-4">
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={skipPuzzle}
                disabled={currentPuzzle.isCorrect || currentPuzzle.isSkipped}
              >
                <HelpCircle className="h-4 w-4 mr-1" />
                Skip
              </Button>
              
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={showHint}
                disabled={currentPuzzle.hintShown || currentPuzzle.isCorrect || currentPuzzle.isSkipped}
              >
                <Lightbulb className="h-4 w-4 mr-1" />
                Hint (-25 pts)
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}