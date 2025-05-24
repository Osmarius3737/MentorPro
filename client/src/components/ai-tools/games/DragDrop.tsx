import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  RefreshCw, 
  Clock, 
  Trophy, 
  CheckCircle, 
  MoveHorizontal,
  ArrowDown
} from 'lucide-react';
import { GameData } from '../GameGenerator';
import { motion } from 'framer-motion';

interface DragDropGameProps {
  gameData: GameData;
}

interface Category {
  id: number;
  name: string;
}

interface Item {
  id: number;
  text: string;
  categoryId: number;
}

interface DroppedItem {
  itemId: number;
  categoryId: number;
}

export function DragDropGame({ gameData }: DragDropGameProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [droppedItems, setDroppedItems] = useState<DroppedItem[]>([]);
  const [draggingItemId, setDraggingItemId] = useState<number | null>(null);
  const [gameStarted, setGameStarted] = useState(false);
  const [gameCompleted, setGameCompleted] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [gameTimer, setGameTimer] = useState<NodeJS.Timeout | null>(null);
  const [score, setScore] = useState(0);
  const [showResults, setShowResults] = useState(false);

  // Initialize game data
  useEffect(() => {
    if (gameData?.content) {
      const { categories: cats, items: itms } = gameData.content;
      if (cats && itms) {
        setCategories(cats);
        setItems(itms);
      }
    }
  }, [gameData]);

  // Check if game is completed
  useEffect(() => {
    if (gameStarted && !gameCompleted && droppedItems.length === items.length) {
      endGame();
    }
  }, [droppedItems, items.length, gameStarted, gameCompleted]);

  // Timer for the game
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
    setDroppedItems([]);
    setShowResults(false);
    
    // Shuffle items
    shuffleItems();
  };

  // Shuffle items
  const shuffleItems = () => {
    const shuffled = [...items].sort(() => Math.random() - 0.5);
    setItems(shuffled);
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
    setDroppedItems([]);
    setShowResults(false);
    shuffleItems();
  };

  // End game
  const endGame = () => {
    setGameCompleted(true);
    if (gameTimer) {
      clearInterval(gameTimer);
      setGameTimer(null);
    }
    
    // Calculate score
    let correctCount = 0;
    droppedItems.forEach(drop => {
      const item = items.find(i => i.id === drop.itemId);
      if (item && item.categoryId === drop.categoryId) {
        correctCount++;
      }
    });
    
    const accuracy = correctCount / items.length;
    const timeBonus = Math.max(0, 1000 - (elapsedTime * 2));
    const calculatedScore = Math.floor((accuracy * 1000) + timeBonus);
    
    setScore(calculatedScore);
  };

  // Handle drag start
  const handleDragStart = (itemId: number) => {
    setDraggingItemId(itemId);
  };

  // Handle drag end
  const handleDragEnd = () => {
    setDraggingItemId(null);
  };

  // Handle drop
  const handleDrop = (categoryId: number) => {
    if (draggingItemId === null) return;
    
    // Start game if not started
    if (!gameStarted) {
      startGame();
    }
    
    // Check if item is already dropped
    const isAlreadyDropped = droppedItems.some(item => item.itemId === draggingItemId);
    
    if (isAlreadyDropped) {
      // Update dropped item
      setDroppedItems(prev => 
        prev.map(item => 
          item.itemId === draggingItemId 
            ? { ...item, categoryId } 
            : item
        )
      );
    } else {
      // Add new dropped item
      setDroppedItems(prev => [
        ...prev, 
        { itemId: draggingItemId, categoryId }
      ]);
    }
    
    setDraggingItemId(null);
  };

  // Check if item is in the correct category
  const isItemCorrect = (itemId: number, categoryId: number) => {
    const item = items.find(i => i.id === itemId);
    return item?.categoryId === categoryId;
  };

  // Get items for a category
  const getCategoryItems = (categoryId: number) => {
    return droppedItems
      .filter(item => item.categoryId === categoryId)
      .map(item => items.find(i => i.id === item.itemId))
      .filter(Boolean) as Item[];
  };

  // Get remaining items that haven't been dropped yet
  const getRemainingItems = () => {
    return items.filter(item => 
      !droppedItems.some(drop => drop.itemId === item.id)
    );
  };

  // Format time
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Check results
  const checkResults = () => {
    setShowResults(true);
  };

  if (!categories || !items || categories.length === 0 || items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center">
        <p>No drag and drop data found.</p>
      </div>
    );
  }

  return (
    <div className="drag-drop-game">
      {/* Game status bar */}
      <div className="flex justify-between items-center mb-4">
        <div className="flex items-center gap-4">
          <Badge variant="outline" className="flex items-center">
            <Clock className="h-3 w-3 mr-1" />
            {formatTime(elapsedTime)}
          </Badge>
          
          <Badge variant="outline" className="flex items-center">
            {droppedItems.length} / {items.length} Items Placed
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
        value={(droppedItems.length / items.length) * 100} 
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
        
        {gameCompleted && !showResults && (
          <Button size="sm" onClick={checkResults}>
            Check Results
          </Button>
        )}
      </div>
      
      {/* Game completed message */}
      {gameCompleted && showResults && (
        <div className="bg-muted rounded-lg p-4 mb-6 text-center">
          <h4 className="font-bold flex items-center justify-center gap-2">
            <Trophy className="h-5 w-5 text-yellow-500" />
            Game Complete!
          </h4>
          <p className="text-sm mb-2">You've categorized all the items!</p>
          
          <div className="mt-3">
            <div className="text-xl font-bold">{score}</div>
            <div className="text-xs text-muted-foreground">Final Score</div>
          </div>
          
          <Button className="mt-4" onClick={resetGame}>
            Play Again
          </Button>
        </div>
      )}
      
      {/* Game board */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        {categories.map(category => (
          <div
            key={category.id}
            className={`category-container border-2 rounded-lg p-4 min-h-[150px] ${draggingItemId !== null ? 'border-dashed border-primary' : 'border-muted'}`}
            onDragOver={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
            onDrop={(e) => {
              e.preventDefault();
              handleDrop(category.id);
            }}
          >
            <h3 className="font-medium text-center mb-4">{category.name}</h3>
            
            <div className="flex flex-wrap gap-2">
              {getCategoryItems(category.id).map(item => (
                <div
                  key={item.id}
                  className={`p-2 rounded-md text-sm ${showResults ? (isItemCorrect(item.id, category.id) ? 'bg-green-100 border border-green-500' : 'bg-red-100 border border-red-500') : 'bg-secondary'}`}
                  draggable={!gameCompleted}
                  onDragStart={() => handleDragStart(item.id)}
                  onDragEnd={handleDragEnd}
                >
                  {item.text}
                  {showResults && (
                    <span className="ml-2">
                      {isItemCorrect(item.id, category.id) ? (
                        <CheckCircle className="h-3 w-3 inline text-green-500" />
                      ) : (
                        <Badge variant="outline" className="ml-1 text-xs">
                          Belongs in: {categories.find(c => c.id === item.categoryId)?.name}
                        </Badge>
                      )}
                    </span>
                  )}
                </div>
              ))}
            </div>
            
            {draggingItemId !== null && getCategoryItems(category.id).length === 0 && (
              <div className="flex items-center justify-center h-16 border border-dashed border-gray-300 rounded-md">
                <ArrowDown className="h-5 w-5 text-muted-foreground" />
                <span className="text-sm text-muted-foreground ml-2">Drop here</span>
              </div>
            )}
          </div>
        ))}
      </div>
      
      {/* Item pool */}
      <Card className="mt-6">
        <CardContent className="p-4">
          <h3 className="font-medium mb-4">Items to Categorize</h3>
          
          <div className="flex flex-wrap gap-2">
            {getRemainingItems().map(item => (
              <motion.div
                key={item.id}
                className={`p-2 rounded-md bg-primary text-primary-foreground text-sm cursor-move ${draggingItemId === item.id ? 'opacity-50' : ''}`}
                draggable={!gameCompleted}
                onDragStart={() => handleDragStart(item.id)}
                onDragEnd={handleDragEnd}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                {item.text}
                <MoveHorizontal className="h-3 w-3 inline ml-1" />
              </motion.div>
            ))}
            
            {getRemainingItems().length === 0 && (
              <p className="text-sm text-muted-foreground">
                All items have been categorized!
              </p>
            )}
          </div>
        </CardContent>
        
        <CardFooter className="bg-muted/50 p-2">
          <p className="text-xs text-muted-foreground w-full text-center">
            Drag items to their correct categories
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}