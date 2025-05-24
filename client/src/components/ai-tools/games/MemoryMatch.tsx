import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Shuffle, RotateCcw, Trophy, Clock3 } from 'lucide-react';
import confetti from 'canvas-confetti';

interface MemoryMatchProps {
  title: string;
  pairs: { id: string; term: string; definition: string }[];
}

const MemoryMatch: React.FC<MemoryMatchProps> = ({ title, pairs }) => {
  // Duplicate each pair to create cards (one for term, one for definition)
  const initialCards = pairs.flatMap(pair => [
    { id: `term-${pair.id}`, content: pair.term, pairId: pair.id, type: 'term', flipped: false, matched: false },
    { id: `def-${pair.id}`, content: pair.definition, pairId: pair.id, type: 'definition', flipped: false, matched: false }
  ]);
  
  const [cards, setCards] = useState(shuffleCards(initialCards));
  const [flippedCards, setFlippedCards] = useState<string[]>([]);
  const [matchedPairs, setMatchedPairs] = useState<string[]>([]);
  const [gameCompleted, setGameCompleted] = useState(false);
  const [moves, setMoves] = useState(0);
  const [timer, setTimer] = useState(0);
  const [isActive, setIsActive] = useState(false);
  
  // Start the timer when the game begins
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    
    if (isActive && !gameCompleted) {
      interval = setInterval(() => {
        setTimer(prevTime => prevTime + 1);
      }, 1000);
    } else if (!isActive && interval) {
      clearInterval(interval);
    }
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, gameCompleted]);
  
  // Check if game is completed
  useEffect(() => {
    if (matchedPairs.length === pairs.length && matchedPairs.length > 0) {
      setGameCompleted(true);
      setIsActive(false);
      
      // Trigger confetti celebration
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
    }
  }, [matchedPairs, pairs.length]);
  
  // Handle card flipping logic
  useEffect(() => {
    // If we have 2 cards flipped, check for a match
    if (flippedCards.length === 2) {
      setMoves(prevMoves => prevMoves + 1);
      
      const [firstCardId, secondCardId] = flippedCards;
      const firstCard = cards.find(card => card.id === firstCardId);
      const secondCard = cards.find(card => card.id === secondCardId);
      
      if (firstCard && secondCard && firstCard.pairId === secondCard.pairId) {
        // We have a match!
        setMatchedPairs(prev => [...prev, firstCard.pairId]);
        
        // Update cards to mark as matched
        setCards(prevCards => 
          prevCards.map(card => 
            card.pairId === firstCard.pairId 
              ? { ...card, matched: true } 
              : card
          )
        );
      }
      
      // After a short delay, flip back non-matched cards
      const timeout = setTimeout(() => {
        setCards(prevCards => 
          prevCards.map(card => 
            card.matched ? card : { ...card, flipped: false }
          )
        );
        setFlippedCards([]);
      }, 1000);
      
      return () => clearTimeout(timeout);
    }
  }, [flippedCards, cards]);
  
  // Handle card click
  const handleCardClick = (cardId: string) => {
    // Start the game timer on first card click
    if (!isActive) {
      setIsActive(true);
    }
    
    // Find the clicked card
    const clickedCard = cards.find(card => card.id === cardId);
    
    // Ignore click if card is already flipped or matched or if two cards are already flipped
    if (!clickedCard || clickedCard.flipped || clickedCard.matched || flippedCards.length >= 2) {
      return;
    }
    
    // Flip the card
    setCards(prevCards => 
      prevCards.map(card => 
        card.id === cardId ? { ...card, flipped: true } : card
      )
    );
    
    // Add to flipped cards
    setFlippedCards(prev => [...prev, cardId]);
  };
  
  // Restart the game
  const restartGame = () => {
    setCards(shuffleCards(initialCards));
    setFlippedCards([]);
    setMatchedPairs([]);
    setGameCompleted(false);
    setMoves(0);
    setTimer(0);
    setIsActive(false);
  };
  
  // Format timer display
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' + secs : secs}`;
  };
  
  return (
    <div className="w-full max-w-4xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-center mb-6">
        <h2 className="text-2xl font-bold mb-4 md:mb-0">{title}</h2>
        
        <div className="flex items-center space-x-4">
          <div className="flex items-center">
            <Clock3 className="h-5 w-5 mr-2 text-gray-500" />
            <span className="font-mono">{formatTime(timer)}</span>
          </div>
          
          <div className="flex items-center">
            <Shuffle className="h-5 w-5 mr-2 text-gray-500" />
            <span>{moves} Moves</span>
          </div>
          
          <Button variant="outline" size="sm" onClick={restartGame}>
            <RotateCcw className="h-4 w-4 mr-2" />
            Restart
          </Button>
        </div>
      </div>
      
      <div className="mb-4">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium">Progress</span>
          <span className="text-sm text-gray-500">
            {matchedPairs.length} of {pairs.length} pairs matched
          </span>
        </div>
        <Progress value={(matchedPairs.length / pairs.length) * 100} className="h-2" />
      </div>
      
      {gameCompleted ? (
        <Card className="mb-6 bg-green-50 border-green-200">
          <CardContent className="p-6 flex flex-col items-center">
            <Trophy className="h-16 w-16 text-yellow-500 mb-4" />
            <h3 className="text-xl font-bold mb-2">Congratulations!</h3>
            <p className="text-center mb-4">
              You completed the game in {moves} moves and {formatTime(timer)}!
            </p>
            <Button onClick={restartGame}>Play Again</Button>
          </CardContent>
        </Card>
      ) : null}
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {cards.map(card => (
          <div
            key={card.id}
            className={`aspect-[3/4] cursor-pointer transition-all duration-300 transform ${
              card.flipped || card.matched 
                ? 'rotate-y-180 shadow-lg' 
                : 'bg-gradient-to-br from-primary-50 to-primary-100 hover:shadow-md'
            } ${card.matched ? 'bg-green-50 border-green-200' : ''}`}
            onClick={() => handleCardClick(card.id)}
          >
            <div className="w-full h-full relative preserve-3d">
              {/* Card Back */}
              <div className={`absolute inset-0 w-full h-full flex items-center justify-center rounded-lg border ${
                card.flipped || card.matched ? 'backface-hidden' : 'z-10'
              }`}>
                <span className="text-2xl font-bold text-primary/40">?</span>
              </div>
              
              {/* Card Front */}
              <div className={`absolute inset-0 w-full h-full flex items-center justify-center p-4 rounded-lg border ${
                card.type === 'term' ? 'bg-blue-50 border-blue-200' : 'bg-amber-50 border-amber-200'
              } ${card.flipped || card.matched ? 'rotate-y-180 z-20' : 'backface-hidden'}`}>
                <div className="text-center overflow-auto text-sm">
                  {card.content}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// Utility to shuffle cards
function shuffleCards<T>(cards: T[]): T[] {
  const shuffled = [...cards];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export default MemoryMatch;