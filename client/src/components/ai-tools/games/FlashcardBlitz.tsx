import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  RefreshCw, 
  Clock, 
  Trophy, 
  ChevronRight,
  RotateCcw,
  Lightbulb,
  Timer
} from 'lucide-react';
import { GameData } from '../GameGenerator';
import { motion } from 'framer-motion';

interface FlashcardBlitzGameProps {
  gameData: GameData;
}

interface FlashCard {
  id: string;
  question: string;
  answer: string;
}

export function FlashcardBlitzGame({ gameData }: FlashcardBlitzGameProps) {
  const [cards, setCards] = useState<FlashCard[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);
  const [gameCompleted, setGameCompleted] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [gameTimer, setGameTimer] = useState<NodeJS.Timeout | null>(null);
  const [score, setScore] = useState(0);
  const [remainingTime, setRemainingTime] = useState(10);
  const [timerActive, setTimerActive] = useState(false);
  const [countdownTimer, setCountdownTimer] = useState<NodeJS.Timeout | null>(null);
  const [cardsReviewed, setCardsReviewed] = useState(0);
  const [knownCards, setKnownCards] = useState<string[]>([]);
  const [reviewingAgain, setReviewingAgain] = useState(false);
  
  // Initialize cards from game data
  useEffect(() => {
    if (gameData?.content?.cards) {
      console.log("Flashcard Blitz received data:", gameData);
      
      // Format cards properly
      const formattedCards = gameData.content.cards.map((card: any, index: number) => ({
        id: card.id || `card_${index}`,
        question: card.question || card.front || "Question not available",
        answer: card.answer || card.back || "Answer not available"
      }));
      
      setCards(formattedCards);
      console.log("Formatted cards:", formattedCards);
    }
  }, [gameData]);
  
  // Handle game timer
  useEffect(() => {
    if (gameStarted && !gameCompleted) {
      const timer = setInterval(() => {
        setElapsedTime(prev => prev + 1);
      }, 1000);
      setGameTimer(timer);
      
      return () => clearInterval(timer);
    }
  }, [gameStarted, gameCompleted]);
  
  // Handle countdown timer for each card
  useEffect(() => {
    if (timerActive && remainingTime > 0) {
      const timer = setInterval(() => {
        setRemainingTime(prev => prev - 1);
      }, 1000);
      setCountdownTimer(timer);
      
      return () => clearInterval(timer);
    } else if (remainingTime === 0 && timerActive) {
      // Time's up for this card, move to next
      moveToNextCard();
    }
  }, [timerActive, remainingTime]);
  
  // Start game
  const startGame = () => {
    setGameStarted(true);
    setGameCompleted(false);
    setElapsedTime(0);
    setScore(0);
    setCurrentIndex(0);
    setIsFlipped(false);
    setCardsReviewed(0);
    setKnownCards([]);
    setReviewingAgain(false);
    
    // Start timer for first card
    startCardTimer();
  };
  
  // Reset game
  const resetGame = () => {
    if (gameTimer) {
      clearInterval(gameTimer);
    }
    if (countdownTimer) {
      clearInterval(countdownTimer);
    }
    
    setGameStarted(false);
    setGameCompleted(false);
    setElapsedTime(0);
    setScore(0);
    setCurrentIndex(0);
    setIsFlipped(false);
    setRemainingTime(10);
    setTimerActive(false);
    setCardsReviewed(0);
    setKnownCards([]);
    setReviewingAgain(false);
  };
  
  // End game
  const endGame = () => {
    setGameCompleted(true);
    if (gameTimer) {
      clearInterval(gameTimer);
      setGameTimer(null);
    }
    if (countdownTimer) {
      clearInterval(countdownTimer);
      setCountdownTimer(null);
    }
    setTimerActive(false);
    
    // Calculate final score
    const timeBonus = Math.max(0, 500 - (elapsedTime * 2));
    const knownCardsBonus = knownCards.length * 50;
    const finalScore = score + timeBonus + knownCardsBonus;
    
    setScore(finalScore);
  };
  
  // Start timer for current card
  const startCardTimer = () => {
    setRemainingTime(10);
    setTimerActive(true);
  };
  
  // Reset timer for current card
  const resetCardTimer = () => {
    if (countdownTimer) {
      clearInterval(countdownTimer);
    }
    setRemainingTime(10);
    setTimerActive(true);
  };
  
  // Flip current card
  const flipCard = () => {
    // Pause timer when flipping to answer side
    if (!isFlipped) {
      if (countdownTimer) {
        clearInterval(countdownTimer);
      }
      setTimerActive(false);
    }
    
    setIsFlipped(!isFlipped);
  };
  
  // Mark card as known
  const markAsKnown = () => {
    const currentCard = cards[currentIndex];
    setKnownCards(prev => [...prev, currentCard.id]);
    setScore(prev => prev + 25);
    moveToNextCard();
  };
  
  // Mark card as still learning
  const markAsLearning = () => {
    moveToNextCard();
  };
  
  // Move to next card
  const moveToNextCard = () => {
    // Increment reviewed cards count
    setCardsReviewed(prev => prev + 1);
    
    // Check if we've gone through all cards
    if (currentIndex < cards.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setIsFlipped(false);
      resetCardTimer();
    } else if (!reviewingAgain) {
      // First pass completed, review unknown cards again
      const unknownCardIds = cards
        .map(card => card.id)
        .filter(id => !knownCards.includes(id));
      
      if (unknownCardIds.length > 0) {
        // Review unknown cards again
        setReviewingAgain(true);
        const firstUnknownIndex = cards.findIndex(card => !knownCards.includes(card.id));
        setCurrentIndex(firstUnknownIndex >= 0 ? firstUnknownIndex : 0);
        setIsFlipped(false);
        resetCardTimer();
      } else {
        // All cards are known, end game
        endGame();
      }
    } else {
      // Already reviewing unknown cards, find next unknown card
      const currentUnknownCards = cards
        .map((card, index) => ({ card, index }))
        .filter(({ card }) => !knownCards.includes(card.id))
        .filter(({ index }) => index > currentIndex);
      
      if (currentUnknownCards.length > 0) {
        // Move to next unknown card
        setCurrentIndex(currentUnknownCards[0].index);
        setIsFlipped(false);
        resetCardTimer();
      } else {
        // No more unknown cards, end game
        endGame();
      }
    }
  };
  
  // Format time
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };
  
  if (!cards || cards.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center">
        <p>No flashcards found.</p>
      </div>
    );
  }
  
  const currentCard = cards[currentIndex];
  const progressPercentage = (cardsReviewed / (cards.length + (reviewingAgain ? knownCards.length : 0))) * 100;
  
  return (
    <div className="flashcard-blitz-game">
      {/* Game status bar */}
      <div className="flex justify-between items-center mb-4">
        <div className="flex items-center gap-4">
          <Badge variant="outline" className="flex items-center">
            <Clock className="h-3 w-3 mr-1" />
            {formatTime(elapsedTime)}
          </Badge>
          
          {timerActive && (
            <Badge variant="outline" className="flex items-center bg-orange-100">
              <Timer className="h-3 w-3 mr-1" />
              {remainingTime}s
            </Badge>
          )}
          
          <Badge variant="outline" className="flex items-center">
            Card {currentIndex + 1} of {cards.length}
          </Badge>
        </div>
        
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="flex items-center bg-green-100">
            <Lightbulb className="h-3 w-3 mr-1 text-green-600" />
            {knownCards.length} Known
          </Badge>
          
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
        value={progressPercentage} 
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
            Blitz Complete!
          </h4>
          <p className="text-sm mb-2">You've reviewed all flashcards!</p>
          <div className="flex justify-center gap-6 mt-3">
            <div className="text-center">
              <div className="text-xl font-bold text-green-500">{knownCards.length}</div>
              <div className="text-xs text-muted-foreground">Known Cards</div>
            </div>
            <div className="text-center">
              <div className="text-xl font-bold text-orange-500">{cards.length - knownCards.length}</div>
              <div className="text-xs text-muted-foreground">Still Learning</div>
            </div>
            <div className="text-center">
              <div className="text-xl font-bold">{formatTime(elapsedTime)}</div>
              <div className="text-xs text-muted-foreground">Time</div>
            </div>
          </div>
          <div className="mt-3">
            <div className="text-xl font-bold">{score}</div>
            <div className="text-xs text-muted-foreground">Final Score</div>
          </div>
          <Button className="mt-4" onClick={resetGame}>
            Practice Again
          </Button>
        </div>
      )}
      
      {/* Flashcard */}
      {!gameCompleted && currentCard && (
        <div className="mb-6">
          <motion.div
            className="w-full perspective-card"
            initial={false}
            animate={{ rotateY: isFlipped ? 180 : 0 }}
            transition={{ duration: 0.6, type: 'spring', stiffness: 80 }}
            style={{ transformStyle: 'preserve-3d', minHeight: '200px' }}
          >
            {/* Front side (Question) */}
            <Card 
              className={`absolute inset-0 p-6 flex flex-col items-center justify-center ${isFlipped ? 'backface-hidden' : ''}`}
              style={{ backfaceVisibility: 'hidden' }}
            >
              <CardContent className="p-0 text-center">
                <div className="mb-4">
                  <Badge variant="outline">Question</Badge>
                </div>
                <h3 className="text-lg font-medium">{currentCard.question}</h3>
                
                <div className="mt-6">
                  <Button onClick={flipCard}>
                    Reveal Answer
                  </Button>
                </div>
              </CardContent>
            </Card>
            
            {/* Back side (Answer) */}
            <Card 
              className={`absolute inset-0 p-6 flex flex-col items-center justify-center ${!isFlipped ? 'backface-hidden' : ''}`}
              style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
            >
              <CardContent className="p-0 text-center">
                <div className="mb-4">
                  <Badge variant="outline">Answer</Badge>
                </div>
                <div className="text-lg">{currentCard.answer}</div>
                
                <div className="flex gap-4 mt-6 justify-center">
                  <Button variant="outline" onClick={markAsLearning}>
                    Still Learning
                  </Button>
                  <Button variant="default" onClick={markAsKnown}>
                    I Know This
                  </Button>
                </div>
                
                <div className="mt-4">
                  <Button variant="ghost" size="sm" onClick={flipCard}>
                    <RotateCcw className="h-4 w-4 mr-1" />
                    Flip Back
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
          
          {/* Skip button */}
          {!isFlipped && (
            <div className="text-center mt-4">
              <Button variant="ghost" size="sm" onClick={moveToNextCard}>
                <ChevronRight className="h-4 w-4 mr-1" />
                Skip
              </Button>
            </div>
          )}
        </div>
      )}
      
      {/* Instructions */}
      {!gameStarted && !gameCompleted && (
        <div className="text-sm text-muted-foreground text-center">
          <p>Review flashcards quickly and mark each one as "I Know This" or "Still Learning".</p>
          <p className="mt-1">Cards you're still learning will be shown again for additional practice.</p>
        </div>
      )}
    </div>
  );
}