import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { RefreshCw, Clock, Trophy, Star } from 'lucide-react';
import { GameData } from '../GameGenerator';
import { motion } from 'framer-motion';

interface MemoryMatchGameProps {
  gameData: GameData;
}

interface MemoryCard {
  id: string;
  content: string;
  type: 'term' | 'definition';
  isFlipped: boolean;
  isMatched: boolean;
  matchId: string;
}

export function MemoryMatchGame({ gameData }: MemoryMatchGameProps) {
  const [cards, setCards] = useState<MemoryCard[]>([]);
  const [flippedCards, setFlippedCards] = useState<string[]>([]);
  const [matchedPairs, setMatchedPairs] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [gameStarted, setGameStarted] = useState(false);
  const [gameCompleted, setGameCompleted] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [gameTimer, setGameTimer] = useState<NodeJS.Timeout | null>(null);
  const [score, setScore] = useState(0);

  // Initialize game data when component mounts
  useEffect(() => {
    if (gameData?.content?.pairs) {
      console.log("Memory Match received game data:", gameData);
      const pairs = gameData.content.pairs;
      console.log("Pairs:", pairs);
      
      // Create cards directly
      const newCards: MemoryCard[] = [];
      
      pairs.forEach((pair: { term: string; definition: string }, index: number) => {
        const matchId = `pair_${index}`;
        
        // Term card
        newCards.push({
          id: `term_${index}`,
          content: pair.term,
          type: 'term',
          isFlipped: false,
          isMatched: false,
          matchId
        });
        
        // Definition card
        newCards.push({
          id: `def_${index}`,
          content: pair.definition,
          type: 'definition',
          isFlipped: false,
          isMatched: false,
          matchId
        });
      });
      
      // Shuffle and set cards
      const shuffled = [...newCards].sort(() => Math.random() - 0.5);
      setCards(shuffled);
    }
  }, [gameData]);

  useEffect(() => {
    // Check for matches when two cards are flipped
    if (flippedCards.length === 2) {
      const [firstId, secondId] = flippedCards;
      const firstCard = cards.find(card => card.id === firstId);
      const secondCard = cards.find(card => card.id === secondId);

      if (firstCard && secondCard && firstCard.matchId === secondCard.matchId) {
        // Match found
        setMatchedPairs(prev => [...prev, firstCard.matchId]);
        setScore(prev => prev + 100);
        // Reset flipped cards after a delay
        setTimeout(() => {
          setFlippedCards([]);
        }, 1000);
      } else {
        // No match
        setTimeout(() => {
          setFlippedCards([]);
        }, 1500);
      }

      setMoves(prev => prev + 1);
    }
  }, [flippedCards, cards]);

  useEffect(() => {
    // Check if game is completed
    if (matchedPairs.length > 0 && gameData?.content?.pairs && matchedPairs.length === gameData.content.pairs.length) {
      endGame();
    }
  }, [matchedPairs, gameData]);

  useEffect(() => {
    // Timer for the game
    if (gameStarted && !gameCompleted) {
      const timer = setInterval(() => {
        setElapsedTime(prev => prev + 1);
      }, 1000);
      setGameTimer(timer);

      return () => clearInterval(timer);
    }
  }, [gameStarted, gameCompleted]);

  const initializeGame = () => {
    if (!gameData?.content?.pairs || gameData.content.pairs.length === 0) {
      console.error("No pairs found in game data", gameData);
      return;
    }
    
    const { pairs } = gameData.content;
    console.log("Initializing memory match game with pairs:", pairs);
    
    // Create cards from pairs
    const newCards: MemoryCard[] = [];
    
    pairs.forEach((pair: { term: string; definition: string }, index: number) => {
      const matchId = `pair_${index}`;
      
      // Term card
      newCards.push({
        id: `term_${index}`,
        content: pair.term,
        type: 'term',
        isFlipped: false,
        isMatched: false,
        matchId
      });
      
      // Definition card
      newCards.push({
        id: `def_${index}`,
        content: pair.definition,
        type: 'definition',
        isFlipped: false,
        isMatched: false,
        matchId
      });
    });
    
    console.log("Created cards:", newCards);
    
    // Shuffle cards and set them
    setCards(shuffleArray([...newCards]));
    resetGame();
  };
  
  // Shuffle array using Fisher-Yates algorithm
  const shuffleArray = (array: any[]) => {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  };

  const shuffleCards = (cardsToShuffle: MemoryCard[] = cards) => {
    const shuffled = [...cardsToShuffle].sort(() => Math.random() - 0.5);
    setCards(shuffled);
    resetGame();
  };

  const startGame = () => {
    setGameStarted(true);
    setGameCompleted(false);
    setElapsedTime(0);
    setMoves(0);
    setScore(0);
    setFlippedCards([]);
    setMatchedPairs([]);
  };

  const resetGame = () => {
    if (gameTimer) {
      clearInterval(gameTimer);
    }
    setGameStarted(false);
    setGameCompleted(false);
    setElapsedTime(0);
    setMoves(0);
    setScore(0);
    setFlippedCards([]);
    setMatchedPairs([]);
  };

  const endGame = () => {
    setGameCompleted(true);
    if (gameTimer) {
      clearInterval(gameTimer);
      setGameTimer(null);
    }
    
    // Calculate final score based on time and moves
    const timeBonus = Math.max(0, 1000 - (elapsedTime * 5));
    const movesPenalty = moves * 10;
    setScore(prev => prev + timeBonus - movesPenalty);
  };

  const handleCardClick = (cardId: string) => {
    // Start game on first card click
    if (!gameStarted) {
      startGame();
    }
    
    // Ignore click if game is completed or if two cards are already flipped
    if (gameCompleted || flippedCards.length >= 2) {
      return;
    }
    
    const clickedCard = cards.find(card => card.id === cardId);
    
    // Ignore if card is already flipped or matched
    if (!clickedCard || flippedCards.includes(cardId) || matchedPairs.includes(clickedCard.matchId)) {
      return;
    }
    
    // Flip the card
    setFlippedCards(prev => [...prev, cardId]);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (!gameData?.content?.pairs) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center">
        <p>No memory match game data found.</p>
      </div>
    );
  }

  return (
    <div className="memory-match-game">
      {/* Game status bar */}
      <div className="flex justify-between items-center mb-4">
        <div className="flex items-center gap-4">
          <Badge variant="outline" className="flex items-center">
            <Clock className="h-3 w-3 mr-1" />
            {formatTime(elapsedTime)}
          </Badge>
          
          <Badge variant="outline" className="flex items-center">
            <RefreshCw className="h-3 w-3 mr-1" />
            {moves} Moves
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
        value={(matchedPairs.length / gameData.content.pairs.length) * 100} 
        className="mb-4"
      />
      
      {/* Game controls */}
      <div className="flex justify-between mb-6">
        <Button 
          variant="outline" 
          size="sm"
          onClick={() => shuffleCards()}
        >
          <RefreshCw className="h-4 w-4 mr-1" />
          Shuffle & Restart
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
            Congratulations!
          </h4>
          <p className="text-sm mb-2">You completed the memory match game!</p>
          <div className="flex justify-center gap-6 mt-3">
            <div className="text-center">
              <div className="text-xl font-bold">{moves}</div>
              <div className="text-xs text-muted-foreground">Moves</div>
            </div>
            <div className="text-center">
              <div className="text-xl font-bold">{formatTime(elapsedTime)}</div>
              <div className="text-xs text-muted-foreground">Time</div>
            </div>
            <div className="text-center">
              <div className="text-xl font-bold">{score}</div>
              <div className="text-xs text-muted-foreground">Score</div>
            </div>
          </div>
          <Button className="mt-4" onClick={() => shuffleCards()}>
            Play Again
          </Button>
        </div>
      )}
      
      {/* Game board */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {cards.map((card) => {
          const isFlipped = flippedCards.includes(card.id);
          const isMatched = matchedPairs.includes(card.matchId);
          
          return (
            <motion.div
              key={card.id}
              className={`
                memory-card 
                ${isFlipped ? 'flipped' : ''} 
                ${isMatched ? 'matched' : ''}
              `}
              initial={{ rotateY: 0 }}
              animate={{ rotateY: isFlipped || isMatched ? 180 : 0 }}
              transition={{ duration: 0.4 }}
              onClick={() => handleCardClick(card.id)}
            >
              <Card className={`
                h-28 sm:h-32 w-full cursor-pointer perspective-card relative
                ${isMatched ? 'border-green-500 border-2' : ''}
                ${isFlipped ? 'bg-primary/10' : 'bg-muted'}
              `}>
                <div className="absolute inset-0 flex items-center justify-center p-2 backface-hidden transform-style-3d">
                  {!isFlipped && !isMatched && (
                    <div className="flex flex-col items-center justify-center">
                      <Star className="h-6 w-6 text-primary/40" />
                      <span className="text-xs text-center mt-1 text-muted-foreground">Click to reveal</span>
                    </div>
                  )}
                </div>
                
                <div className={`
                  absolute inset-0 flex items-center justify-center p-2 text-center
                  backface-hidden transform-style-3d rotate-y-180
                  ${card.type === 'term' ? 'bg-primary/10' : 'bg-secondary/10'}
                `}>
                  <div className="overflow-auto max-h-full">
                    <div className="text-sm font-medium">
                      {card.content}
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">
                      {card.type === 'term' ? 'Term' : 'Definition'}
                    </div>
                  </div>
                </div>
              </Card>
            </motion.div>
          );
        })}
      </div>
      
      <style>{`
        .perspective-card {
          perspective: 1000px;
        }
        
        .backface-hidden {
          backface-visibility: hidden;
        }
        
        .transform-style-3d {
          transform-style: preserve-3d;
        }
        
        .rotate-y-180 {
          transform: rotateY(180deg);
        }
      `}</style>
    </div>
  );
}