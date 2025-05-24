import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Gamepad2, 
  Sparkles, 
  Download,
  Copy,
  Undo2
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

// Import game components
import MemoryMatch from './MemoryMatch';

interface GamePreviewProps {
  game: any;
  onBack: () => void;
}

const GamePreview: React.FC<GamePreviewProps> = ({ game, onBack }) => {
  const { toast } = useToast();

  const copyToClipboard = () => {
    navigator.clipboard.writeText(JSON.stringify(game, null, 2))
      .then(() => {
        toast({
          title: "Game copied to clipboard",
          description: "You can paste this JSON in your application",
        });
      })
      .catch(err => {
        toast({
          title: "Failed to copy",
          description: "Could not copy game data to clipboard",
          variant: "destructive",
        });
      });
  };

  const downloadGame = () => {
    const blob = new Blob([JSON.stringify(game, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${game.type}-game.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    toast({
      title: "Game downloaded",
      description: "The game has been downloaded as a JSON file",
    });
  };

  const renderGameComponent = () => {
    if (!game) return null;

    switch (game.type) {
      case 'memory-match':
        return (
          <MemoryMatch 
            title={game.title} 
            pairs={game.pairs} 
          />
        );
      case 'true-false':
        return (
          <div className="text-center p-8">
            <GameController className="w-12 h-12 text-primary mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">True/False Game</h3>
            <p className="text-muted-foreground mb-4">
              This game type is available for download but preview is not implemented yet.
            </p>
          </div>
        );
      case 'drag-drop':
        return (
          <div className="text-center p-8">
            <GameController className="w-12 h-12 text-primary mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Drag & Drop Game</h3>
            <p className="text-muted-foreground mb-4">
              This game type is available for download but preview is not implemented yet.
            </p>
          </div>
        );
      case 'word-builder':
        return (
          <div className="text-center p-8">
            <GameController className="w-12 h-12 text-primary mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Word Builder Game</h3>
            <p className="text-muted-foreground mb-4">
              This game type is available for download but preview is not implemented yet.
            </p>
          </div>
        );
      case 'quiz-duel':
        return (
          <div className="text-center p-8">
            <GameController className="w-12 h-12 text-primary mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Quiz Duel Game</h3>
            <p className="text-muted-foreground mb-4">
              This game type is available for download but preview is not implemented yet.
            </p>
          </div>
        );
      case 'flashcard-blitz':
        return (
          <div className="text-center p-8">
            <GameController className="w-12 h-12 text-primary mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Flashcard Blitz Game</h3>
            <p className="text-muted-foreground mb-4">
              This game type is available for download but preview is not implemented yet.
            </p>
          </div>
        );
      default:
        return (
          <div className="text-center p-8">
            <GameController className="w-12 h-12 text-primary mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Unknown Game Type</h3>
            <p className="text-muted-foreground mb-4">
              This game type is not recognized.
            </p>
          </div>
        );
    }
  };

  return (
    <div className="w-full">
      <Card className="border-0 shadow-sm bg-white/70 backdrop-blur-md">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-xl font-bold flex items-center">
            <Sparkles className="h-5 w-5 mr-2 text-primary" />
            {game?.title || 'Game Preview'}
          </CardTitle>
          <div className="flex space-x-2">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={onBack}
            >
              <Undo2 className="h-4 w-4 mr-2" />
              Back
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={copyToClipboard}
            >
              <Copy className="h-4 w-4 mr-2" />
              Copy
            </Button>
            <Button 
              variant="default" 
              size="sm" 
              onClick={downloadGame}
            >
              <Download className="h-4 w-4 mr-2" />
              Download
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="p-4 rounded-lg">
            {renderGameComponent()}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default GamePreview;