import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  RotateCcw, 
  ArrowLeft, 
  ArrowRight, 
  RotateCw, 
  Brain,
  Check,
  X,
  Eye,
  EyeOff,
  Shuffle,
  BookOpen,
  Target,
  Clock,
  TrendingUp
} from 'lucide-react';

interface FlashcardData {
  id: string;
  front: string;
  back: string;
  difficulty?: number;
  tags?: string[];
  lastReviewed?: Date | null;
  nextReview?: Date | null;
  repetitions?: number;
  easeFactor?: number;
  interval?: number;
}

interface FlashcardPack {
  title: string;
  cards: FlashcardData[];
  totalCards: number;
  studyMode: string;
}

interface AnkiFlashcardReaderProps {
  flashcardPack: FlashcardPack;
  onComplete: () => void;
  onExit: () => void;
}

const AnkiFlashcardReader = ({ flashcardPack, onComplete, onExit }: AnkiFlashcardReaderProps) => {
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [studySession, setStudySession] = useState({
    correctAnswers: 0,
    incorrectAnswers: 0,
    startTime: new Date(),
    reviewedCards: new Set<string>()
  });
  const [shuffledCards, setShuffledCards] = useState<FlashcardData[]>([]);
  const [isShuffled, setIsShuffled] = useState(false);

  useEffect(() => {
    setShuffledCards([...flashcardPack.cards]);
  }, [flashcardPack]);

  const currentCard = shuffledCards[currentCardIndex];
  const progress = ((currentCardIndex + 1) / shuffledCards.length) * 100;
  const isLastCard = currentCardIndex === shuffledCards.length - 1;

  const flipCard = () => {
    setIsFlipped(!isFlipped);
  };

  const nextCard = () => {
    if (currentCardIndex < shuffledCards.length - 1) {
      setCurrentCardIndex(currentCardIndex + 1);
      setIsFlipped(false);
    } else {
      onComplete();
    }
  };

  const previousCard = () => {
    if (currentCardIndex > 0) {
      setCurrentCardIndex(currentCardIndex - 1);
      setIsFlipped(false);
    }
  };

  const markAnswer = (isCorrect: boolean) => {
    if (!currentCard) return;

    setStudySession(prev => ({
      ...prev,
      correctAnswers: prev.correctAnswers + (isCorrect ? 1 : 0),
      incorrectAnswers: prev.incorrectAnswers + (isCorrect ? 0 : 1),
      reviewedCards: new Set([...Array.from(prev.reviewedCards), currentCard.id])
    }));

    // Simulate spaced repetition algorithm
    if (isCorrect) {
      setTimeout(nextCard, 500);
    } else {
      // Mark for review again
      setTimeout(nextCard, 1000);
    }
  };

  const shuffleCards = () => {
    const newShuffled = [...flashcardPack.cards].sort(() => Math.random() - 0.5);
    setShuffledCards(newShuffled);
    setCurrentCardIndex(0);
    setIsFlipped(false);
    setIsShuffled(!isShuffled);
  };

  const resetSession = () => {
    setCurrentCardIndex(0);
    setIsFlipped(false);
    setStudySession({
      correctAnswers: 0,
      incorrectAnswers: 0,
      startTime: new Date(),
      reviewedCards: new Set()
    });
  };

  const getAccuracy = () => {
    const total = studySession.correctAnswers + studySession.incorrectAnswers;
    return total > 0 ? Math.round((studySession.correctAnswers / total) * 100) : 0;
  };

  const getSessionDuration = () => {
    const now = new Date();
    const duration = Math.floor((now.getTime() - studySession.startTime.getTime()) / 1000);
    const minutes = Math.floor(duration / 60);
    const seconds = duration % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  if (!currentCard) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="p-8 text-center">
            <BookOpen className="h-12 w-12 mx-auto mb-4 text-indigo-600" />
            <h3 className="text-lg font-semibold mb-2">No flashcards available</h3>
            <p className="text-gray-600 mb-4">This flashcard pack is empty.</p>
            <Button onClick={onExit}>Return to Lesson</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50">
      {/* Header */}
      <div className="bg-white border-b shadow-sm">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" onClick={onExit} className="p-2">
                <ArrowLeft className="h-5 w-5" />
              </Button>
              <div>
                <h1 className="text-xl font-semibold text-gray-900">{flashcardPack.title}</h1>
                <p className="text-sm text-gray-600">
                  Card {currentCardIndex + 1} of {shuffledCards.length}
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="text-sm text-gray-600">
                <Clock className="h-4 w-4 inline mr-1" />
                {getSessionDuration()}
              </div>
              <Badge variant="outline" className="text-green-600 border-green-600">
                {getAccuracy()}% accuracy
              </Badge>
              <Button variant="outline" size="sm" onClick={shuffleCards}>
                <Shuffle className="h-4 w-4 mr-1" />
                {isShuffled ? 'Restore Order' : 'Shuffle'}
              </Button>
            </div>
          </div>
          
          <div className="mt-4">
            <Progress value={progress} className="w-full" />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-6 py-8">
        <div className="max-w-2xl mx-auto">
          {/* Stats Bar */}
          <div className="grid grid-cols-3 gap-4 mb-8">
            <Card className="p-4 text-center">
              <div className="text-2xl font-bold text-green-600">{studySession.correctAnswers}</div>
              <div className="text-sm text-gray-600">Correct</div>
            </Card>
            <Card className="p-4 text-center">
              <div className="text-2xl font-bold text-red-600">{studySession.incorrectAnswers}</div>
              <div className="text-sm text-gray-600">Incorrect</div>
            </Card>
            <Card className="p-4 text-center">
              <div className="text-2xl font-bold text-blue-600">{Array.from(studySession.reviewedCards).length}</div>
              <div className="text-sm text-gray-600">Reviewed</div>
            </Card>
          </div>

          {/* Flashcard */}
          <div className="relative mb-8">
            <Card 
              className={`
                min-h-[400px] cursor-pointer transition-all duration-300 transform
                ${isFlipped ? 'bg-gradient-to-br from-purple-50 to-indigo-50' : 'bg-gradient-to-br from-blue-50 to-cyan-50'}
                hover:shadow-lg hover:scale-[1.02]
              `}
              onClick={flipCard}
            >
              <CardContent className="p-8 flex flex-col justify-center min-h-[400px]">
                <div className="text-center">
                  <div className="mb-4">
                    <Badge variant="outline" className="mb-2">
                      {isFlipped ? 'Back' : 'Front'}
                    </Badge>
                    {currentCard.tags && currentCard.tags.length > 0 && (
                      <div className="flex justify-center gap-1 mt-2">
                        {currentCard.tags.map((tag, index) => (
                          <Badge key={index} variant="secondary" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                  
                  <div className="text-lg leading-relaxed">
                    {isFlipped ? (
                      <div 
                        className="prose prose-lg max-w-none"
                        dangerouslySetInnerHTML={{ 
                          __html: currentCard.back.replace(/\n/g, '<br>') 
                        }}
                      />
                    ) : (
                      <div 
                        className="prose prose-lg max-w-none font-medium"
                        dangerouslySetInnerHTML={{ 
                          __html: currentCard.front.replace(/\n/g, '<br>') 
                        }}
                      />
                    )}
                  </div>
                  
                  <div className="mt-6 text-sm text-gray-500">
                    {isFlipped ? (
                      <div className="flex items-center justify-center gap-2">
                        <Eye className="h-4 w-4" />
                        Click to flip back
                      </div>
                    ) : (
                      <div className="flex items-center justify-center gap-2">
                        <EyeOff className="h-4 w-4" />
                        Click to reveal answer
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Difficulty Indicator */}
            {currentCard.difficulty && (
              <div className="absolute top-4 right-4">
                <Badge 
                  variant={
                    currentCard.difficulty <= 1 ? 'secondary' : 
                    currentCard.difficulty <= 2 ? 'outline' : 
                    'destructive'
                  }
                >
                  {currentCard.difficulty <= 1 ? 'Easy' : 
                   currentCard.difficulty <= 2 ? 'Medium' : 'Hard'}
                </Badge>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex justify-center gap-4">
            {!isFlipped ? (
              <Button 
                onClick={flipCard} 
                size="lg" 
                className="bg-indigo-600 hover:bg-indigo-700"
              >
                <RotateCw className="h-5 w-5 mr-2" />
                Show Answer
              </Button>
            ) : (
              <div className="flex gap-3">
                <Button 
                  variant="outline" 
                  size="lg" 
                  onClick={() => markAnswer(false)}
                  className="border-red-200 text-red-600 hover:bg-red-50"
                >
                  <X className="h-5 w-5 mr-2" />
                  Incorrect
                </Button>
                <Button 
                  size="lg" 
                  onClick={() => markAnswer(true)}
                  className="bg-green-600 hover:bg-green-700"
                >
                  <Check className="h-5 w-5 mr-2" />
                  Correct
                </Button>
              </div>
            )}
          </div>

          {/* Navigation */}
          <div className="flex justify-between items-center mt-8">
            <Button 
              variant="outline" 
              onClick={previousCard} 
              disabled={currentCardIndex === 0}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Previous
            </Button>
            
            <div className="flex gap-2">
              <Button variant="ghost" onClick={resetSession}>
                <RotateCcw className="h-4 w-4 mr-2" />
                Reset Session
              </Button>
            </div>
            
            <Button 
              variant="outline" 
              onClick={nextCard}
              disabled={isLastCard && !isFlipped}
            >
              {isLastCard ? 'Finish' : 'Next'}
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnkiFlashcardReader;