import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { BookOpen, Volume2, CheckCircle, Clock, Target } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface Vocabulary {
  word: string;
  translation: string;
  definition: string;
  audioUrl?: string;
}

interface ComprehensionQuestion {
  question: string;
  options: string[];
  correctAnswer: number;
}

interface LessonContent {
  type: 'lesson';
  lessonText: string;
  vocabulary: Vocabulary[];
  targetWords: string[];
  comprehensionQuestions: ComprehensionQuestion[];
  difficulty: string;
  wordCount: number;
  estimatedReadingTime: number;
}

interface LessonReaderProps {
  lesson: {
    id: number;
    title: string;
    content: LessonContent;
  };
  courseId: number;
}

export function LessonReader({ lesson, courseId }: LessonReaderProps) {
  const { toast } = useToast();
  const [selectedWord, setSelectedWord] = useState<string | null>(null);
  const [selectedVocab, setSelectedVocab] = useState<Vocabulary | null>(null);
  const [knownWords, setKnownWords] = useState<Set<string>>(new Set());
  const [showQuiz, setShowQuiz] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [quizResults, setQuizResults] = useState<boolean[]>([]);
  const [isQuizComplete, setIsQuizComplete] = useState(false);
  const [readingStartTime] = useState(Date.now());

  const { lessonText, vocabulary, targetWords, comprehensionQuestions, difficulty, wordCount, estimatedReadingTime } = lesson.content;

  // Handle word click
  const handleWordClick = (word: string) => {
    const cleanWord = word.toLowerCase().replace(/[.,!?;:]/g, '');
    const vocab = vocabulary.find(v => v.word.toLowerCase() === cleanWord);
    
    if (vocab) {
      setSelectedWord(cleanWord);
      setSelectedVocab(vocab);
    }
  };

  // Mark word as known
  const markWordAsKnown = (word: string) => {
    setKnownWords(prev => new Set(Array.from(prev).concat(word)));
    setSelectedWord(null);
    setSelectedVocab(null);
    toast({
      title: "Word learned!",
      description: `"${word}" has been added to your vocabulary.`,
    });
  };

  // Render interactive text
  const renderInteractiveText = () => {
    const words = lessonText.split(' ');
    return words.map((word, index) => {
      const cleanWord = word.toLowerCase().replace(/[.,!?;:]/g, '');
      const isTargetWord = targetWords.includes(cleanWord);
      const isKnown = knownWords.has(cleanWord);
      const hasVocabulary = vocabulary.some(v => v.word.toLowerCase() === cleanWord);
      
      let className = 'cursor-pointer transition-colors duration-200 ';
      
      if (isKnown) {
        className += 'text-green-600 bg-green-100 dark:bg-green-900/30 px-1 rounded';
      } else if (isTargetWord) {
        className += 'text-blue-600 bg-blue-100 dark:bg-blue-900/30 px-1 rounded font-medium';
      } else if (hasVocabulary) {
        className += 'text-purple-600 bg-purple-100 dark:bg-purple-900/30 px-1 rounded';
      } else {
        className += 'hover:bg-gray-100 dark:hover:bg-gray-800 px-1 rounded';
      }

      return (
        <span
          key={index}
          className={className}
          onClick={() => handleWordClick(word)}
        >
          {word}{' '}
        </span>
      );
    });
  };

  // Handle quiz submission
  const handleQuizAnswer = () => {
    if (selectedAnswer === null) return;
    
    const isCorrect = selectedAnswer === comprehensionQuestions[currentQuestion].correctAnswer;
    const newResults = [...quizResults, isCorrect];
    setQuizResults(newResults);
    
    if (currentQuestion < comprehensionQuestions.length - 1) {
      setCurrentQuestion(prev => prev + 1);
      setSelectedAnswer(null);
    } else {
      setIsQuizComplete(true);
      const score = newResults.filter(Boolean).length;
      const percentage = Math.round((score / comprehensionQuestions.length) * 100);
      
      toast({
        title: "Quiz Complete!",
        description: `You scored ${score}/${comprehensionQuestions.length} (${percentage}%)`,
      });
    }
  };

  // Calculate progress metrics
  const learnedWordsCount = knownWords.size;
  const targetWordsLearned = targetWords.filter(word => knownWords.has(word)).length;
  const vocabularyProgress = Math.round((targetWordsLearned / targetWords.length) * 100);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Lesson Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-primary" />
              {lesson.title}
            </CardTitle>
            <Badge variant={difficulty === 'beginner' ? 'secondary' : difficulty === 'intermediate' ? 'default' : 'destructive'}>
              {difficulty}
            </Badge>
          </div>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              {estimatedReadingTime} min
            </div>
            <div className="flex items-center gap-1">
              <Target className="w-4 h-4" />
              {wordCount} words
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Progress Tracking */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Your Progress</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <div className="flex justify-between text-sm mb-2">
              <span>Vocabulary Progress</span>
              <span>{targetWordsLearned}/{targetWords.length} target words</span>
            </div>
            <Progress value={vocabularyProgress} className="h-2" />
          </div>
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-blue-100 dark:bg-blue-900/30 border border-blue-600 rounded"></div>
              <span>Target words</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-green-100 dark:bg-green-900/30 border border-green-600 rounded"></div>
              <span>Learned words</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-purple-100 dark:bg-purple-900/30 border border-purple-600 rounded"></div>
              <span>Available vocabulary</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Interactive Reading Text */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            Reading Text
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => setShowQuiz(true)}
              disabled={comprehensionQuestions.length === 0}
            >
              Take Quiz
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-lg leading-relaxed">
            {renderInteractiveText()}
          </div>
        </CardContent>
      </Card>

      {/* Vocabulary Dialog */}
      <Dialog open={!!selectedVocab} onOpenChange={() => {
        setSelectedWord(null);
        setSelectedVocab(null);
      }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Volume2 className="w-5 h-5" />
              {selectedVocab?.word}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <p className="text-lg font-medium text-primary">{selectedVocab?.translation}</p>
              <p className="text-sm text-muted-foreground mt-1">{selectedVocab?.definition}</p>
            </div>
            <div className="flex gap-2">
              <Button 
                onClick={() => selectedWord && markWordAsKnown(selectedWord)}
                className="flex-1"
              >
                <CheckCircle className="w-4 h-4 mr-2" />
                I Know This Word
              </Button>
              <Button variant="outline" onClick={() => {
                setSelectedWord(null);
                setSelectedVocab(null);
              }}>
                Close
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Comprehension Quiz Dialog */}
      <Dialog open={showQuiz} onOpenChange={setShowQuiz}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {isQuizComplete ? 'Quiz Results' : `Question ${currentQuestion + 1} of ${comprehensionQuestions.length}`}
            </DialogTitle>
          </DialogHeader>
          
          {!isQuizComplete ? (
            <div className="space-y-4">
              <div className="p-4 bg-muted rounded-lg">
                <p className="font-medium">{comprehensionQuestions[currentQuestion]?.question}</p>
              </div>
              
              <RadioGroup value={selectedAnswer?.toString()} onValueChange={(value) => setSelectedAnswer(parseInt(value))}>
                {comprehensionQuestions[currentQuestion]?.options.map((option, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <RadioGroupItem value={index.toString()} id={`option-${index}`} />
                    <Label htmlFor={`option-${index}`} className="flex-1 cursor-pointer">
                      {option}
                    </Label>
                  </div>
                ))}
              </RadioGroup>
              
              <div className="flex gap-2">
                <Button 
                  onClick={handleQuizAnswer}
                  disabled={selectedAnswer === null}
                  className="flex-1"
                >
                  {currentQuestion < comprehensionQuestions.length - 1 ? 'Next Question' : 'Finish Quiz'}
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="text-center p-6">
                <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">Quiz Complete!</h3>
                <p className="text-muted-foreground">
                  You scored {quizResults.filter(Boolean).length} out of {comprehensionQuestions.length} questions correctly.
                </p>
              </div>
              
              <div className="space-y-2">
                {quizResults.map((correct, index) => (
                  <div key={index} className="flex items-center gap-2 text-sm">
                    {correct ? (
                      <CheckCircle className="w-4 h-4 text-green-500" />
                    ) : (
                      <div className="w-4 h-4 rounded-full bg-red-500"></div>
                    )}
                    <span>Question {index + 1}: {correct ? 'Correct' : 'Incorrect'}</span>
                  </div>
                ))}
              </div>
              
              <Button onClick={() => setShowQuiz(false)} className="w-full">
                Close
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Target Vocabulary Reference */}
      {targetWords.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Target Vocabulary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {targetWords.map((word) => (
                <Badge 
                  key={word}
                  variant={knownWords.has(word) ? "default" : "secondary"}
                  className={knownWords.has(word) ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200" : ""}
                >
                  {word}
                  {knownWords.has(word) && <CheckCircle className="w-3 h-3 ml-1" />}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}