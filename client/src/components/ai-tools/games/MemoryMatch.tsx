import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Sparkles, RefreshCw } from 'lucide-react';
import confetti from 'canvas-confetti';
import './MemoryMatch.css';

interface Pair {
  term: string;
  definition: string;
}

interface MemoryMatchProps {
  title?: string;
  pairs?: Pair[] | any[];
}

// Create shuffled array of cards from pairs
function createCards(pairs: any[] | undefined) {
  if (!pairs || !Array.isArray(pairs) || pairs.length === 0) {
    // Return placeholder cards for empty state
    return [
      { id: 'placeholder-1', content: 'Example Term', type: 'term', matched: false },
      { id: 'placeholder-2', content: 'Example Definition', type: 'definition', matched: false }
    ];
  }
  
  try {
    const cards = pairs.flatMap((pair, index) => {
      // Check if pair has the expected structure
      const term = pair.term || pair.question || pair.front || pair.key || "Term";
      const definition = pair.definition || pair.answer || pair.back || pair.value || "Definition";
      
      return [
        { id: `term-${index}`, content: term, type: 'term', matched: false },
        { id: `def-${index}`, content: definition, type: 'definition', matched: false }
      ];
    });
    
    // Shuffle cards
    return cards.sort(() => Math.random() - 0.5);
  } catch (error) {
    console.error("Error creating memory match cards:", error);
    return [
      { id: 'error-1', content: 'Error loading cards', type: 'term', matched: false },
      { id: 'error-2', content: 'Try generating a new game', type: 'definition', matched: false }
    ];
  }
}

const MemoryMatch: React.FC<MemoryMatchProps> = ({ 
  title = 'Memory Match Game', 
  pairs = []
}) => {
  const [cards, setCards] = useState(createCards(pairs));
  const [flippedCards, setFlippedCards] = useState<number[]>([]);
  const [matchedPairs, setMatchedPairs] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [gameComplete, setGameComplete] = useState(false);
  
  // Reset game
  const resetGame = () => {
    const newCards = createCards(pairs);
    setCards(newCards);
    setFlippedCards([]);
    setMatchedPairs([]);
    setMoves(0);
    setGameComplete(false);
  };
  
  // Handle card click
  const handleCardClick = (index: number) => {
    // Prevent clicking if two cards are already flipped or clicking on matched/already flipped card
    if (
      flippedCards.length === 2 || 
      flippedCards.includes(index) || 
      cards[index].matched
    ) {
      return;
    }
    
    // Flip the card
    const newFlippedCards = [...flippedCards, index];
    setFlippedCards(newFlippedCards);
    
    // If two cards are flipped, check for a match
    if (newFlippedCards.length === 2) {
      const [firstIndex, secondIndex] = newFlippedCards;
      const firstCard = cards[firstIndex];
      const secondCard = cards[secondIndex];
      
      // Increment moves
      setMoves(moves + 1);
      
      // Check for match (one is term, one is definition, and they're from the same pair)
      const isMatch = 
        firstCard.type !== secondCard.type && 
        firstCard.id.split('-')[1] === secondCard.id.split('-')[1];
      
      if (isMatch) {
        // Mark cards as matched
        const newCards = [...cards];
        newCards[firstIndex].matched = true;
        newCards[secondIndex].matched = true;
        setCards(newCards);
        
        // Add to matched pairs
        const pairId = firstCard.id.split('-')[1];
        setMatchedPairs([...matchedPairs, pairId]);
        
        // Clear flipped cards after a short delay
        setTimeout(() => {
          setFlippedCards([]);
        }, 500);
      } else {
        // Not a match, flip cards back after a delay
        setTimeout(() => {
          setFlippedCards([]);
        }, 1000);
      }
    }
  };
  
  // Check if game is complete
  useEffect(() => {
    const pairsLength = Array.isArray(pairs) ? pairs.length : 0;
    if (matchedPairs.length === pairsLength && pairsLength > 0) {
      setGameComplete(true);
      
      // Trigger confetti
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
    }
  }, [matchedPairs, pairs]);
  
  return (
    <div className="w-full max-w-3xl mx-auto">
      <div className="mb-4 flex flex-col sm:flex-row items-center justify-between">
        <h2 className="text-xl font-bold mb-2 sm:mb-0">{title}</h2>
        <div className="flex space-x-2">
          <Badge variant="outline" className="text-sm">
            Pairs: {matchedPairs.length}/{pairs.length}
          </Badge>
          <Badge variant="outline" className="text-sm">
            Moves: {moves}
          </Badge>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={resetGame}
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Reset
          </Button>
        </div>
      </div>
      
      {gameComplete && (
        <div className="memory-game-complete mb-6">
          <Sparkles className="h-6 w-6 mx-auto mb-2 text-green-500" />
          <h3 className="text-lg font-bold mb-1">Congratulations!</h3>
          <p className="text-sm text-muted-foreground">
            You've completed the game in {moves} moves.
          </p>
          <Button 
            variant="outline"
            size="sm"
            onClick={resetGame}
            className="mt-3"
          >
            Play Again
          </Button>
        </div>
      )}
      
      <div className="memory-game-grid">
        {cards.map((card, index) => (
          <div 
            key={card.id}
            className={`memory-card ${flippedCards.includes(index) || card.matched ? 'flipped' : ''} ${card.matched ? 'matched' : ''}`}
            onClick={() => handleCardClick(index)}
            style={{ height: '120px' }}
          >
            <div className="memory-card-face memory-card-back">
              ?
            </div>
            <div className={`memory-card-face memory-card-front ${card.type}`}>
              {card.content}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MemoryMatch;