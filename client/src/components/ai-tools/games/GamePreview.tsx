import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Gamepad, 
  RefreshCw, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Maximize2,
  Award
} from 'lucide-react';
import { MemoryMatchGame } from './MemoryMatch';
import { DragDropGame } from './DragDrop';
import { TrueFalseGame } from './TrueFalse';
import { WordBuilderGame } from './WordBuilder';
import { QuizDuelGame } from './QuizDuel';
import { FlashcardBlitzGame } from './FlashcardBlitz';
import { GameData } from '../GameGenerator';

interface GamePreviewProps {
  gameData: GameData;
}

export function GamePreview({ gameData }: GamePreviewProps) {
  const [fullscreen, setFullscreen] = useState(false);
  
  // Function to render the appropriate game component based on type
  const renderGame = () => {
    switch (gameData.type) {
      case 'memory-match':
        return <MemoryMatchGame gameData={gameData} />;
      case 'drag-drop':
        return <DragDropGame gameData={gameData} />;
      case 'true-false':
        return <TrueFalseGame gameData={gameData} />;
      case 'word-builder':
        return <WordBuilderGame gameData={gameData} />;
      case 'quiz-duel':
        return <QuizDuelGame gameData={gameData} />;
      case 'flashcard-blitz':
        return <FlashcardBlitzGame gameData={gameData} />;
      case 'default':
        return (
          <div className="flex flex-col items-center justify-center p-8 text-center">
            <Gamepad className="h-12 w-12 text-primary mb-4" />
            <h3 className="text-lg font-medium">Game Preview</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              This game type is coming soon! Try another game type.
            </p>
            <pre className="mt-4 p-4 bg-muted rounded-md text-xs text-left w-full overflow-auto">
              {JSON.stringify(gameData.content, null, 2)}
            </pre>
          </div>
        );
    }
  };
  
  // Get the game name based on type
  const getGameName = () => {
    switch (gameData.type) {
      case 'memory-match':
        return 'Memory Match';
      case 'drag-drop':
        return 'Drag & Drop Sorting';
      case 'flashcard-blitz':
        return 'Flashcard Blitz';
      case 'word-builder':
        return 'Word Builder';
      case 'true-false':
        return 'True or False Challenge';
      case 'quiz-duel':
        return 'Quiz Duel';
      default:
        return 'Educational Game';
    }
  };
  
  const toggleFullscreen = () => {
    setFullscreen(!fullscreen);
  };
  
  return (
    <div className={`game-preview ${fullscreen ? 'fixed inset-0 z-50 bg-background p-6' : ''}`}>
      <div className="flex justify-between items-center mb-4">
        <div className="flex items-center gap-2">
          <Gamepad className="h-5 w-5 text-primary" />
          <h3 className="text-lg font-medium">{getGameName()}</h3>
          <Badge variant="outline" className="ml-2 capitalize">
            {gameData.difficulty}
          </Badge>
        </div>
        <Button variant="ghost" size="icon" onClick={toggleFullscreen}>
          <Maximize2 className="h-4 w-4" />
        </Button>
      </div>
      
      <Card className="overflow-hidden">
        <CardContent className="p-0">
          <div className="p-6">
            {renderGame()}
          </div>
        </CardContent>
      </Card>
      
      {fullscreen && (
        <div className="mt-4 flex justify-end">
          <Button variant="outline" onClick={toggleFullscreen}>
            Exit Fullscreen
          </Button>
        </div>
      )}
    </div>
  );
}