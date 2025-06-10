import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Volume2, 
  BookOpen, 
  Star,
  Brain,
  Clock,
  Eye,
  CheckCircle
} from 'lucide-react';

interface VocabularyItem {
  word: string;
  translation: string;
  definition: string;
  audioUrl?: string;
}

interface ComprehensionQuestion {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation?: string;
}

interface LessonReaderProps {
  lessonId: number;
  title: string;
  lessonText: string;
  audioUrl?: string;
  vocabulary: VocabularyItem[];
  targetWords: string[];
  comprehensionQuestions: ComprehensionQuestion[];
  difficulty: string;
  wordCount: number;
  estimatedReadingTime: number;
  onWordClick: (word: string) => void;
  onLessonComplete: (score: number, timeSpent: number) => void;
}

const LessonReader = ({
  lessonId,
  title,
  lessonText,
  audioUrl,
  vocabulary,
  targetWords,
  comprehensionQuestions,
  difficulty,
  wordCount,
  estimatedReadingTime,
  onWordClick,
  onLessonComplete
}: LessonReaderProps) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [highlightedWords, setHighlightedWords] = useState<Set<string>>(new Set());
  const [showQuiz, setShowQuiz] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState<{ [key: number]: number }>({});
  const [quizScore, setQuizScore] = useState<number | null>(null);
  const [startTime] = useState(Date.now());
  const [readingProgress, setReadingProgress] = useState(0);
  
  const audioRef = useRef<HTMLAudioElement>(null);
  const textRef = useRef<HTMLDivElement>(null);

  // Split text into words for highlighting
  const words = lessonText.split(/(\s+|[.,!?;:])/);

  // Create vocabulary lookup map
  const vocabularyMap = new Map(
    vocabulary.map(item => [item.word.toLowerCase(), item])
  );

  // Handle audio playback
  const toggleAudio = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  // Handle word highlighting during audio playback
  useEffect(() => {
    if (audioRef.current && isPlaying) {
      const audio = audioRef.current;
      const duration = audio.duration;
      const wordsPerSecond = words.length / duration;

      const updateHighlight = () => {
        const currentTime = audio.currentTime;
        const wordIndex = Math.floor(currentTime * wordsPerSecond);
        setCurrentWordIndex(Math.min(wordIndex, words.length - 1));
        setReadingProgress((currentTime / duration) * 100);
      };

      const interval = setInterval(updateHighlight, 100);
      return () => clearInterval(interval);
    }
  }, [isPlaying, words.length]);

  // Handle word clicks
  const handleWordClick = (word: string, index: number) => {
    const cleanWord = word.toLowerCase().replace(/[.,!?;:]/g, '');
    const vocabItem = vocabularyMap.get(cleanWord);
    
    if (vocabItem || targetWords.includes(cleanWord)) {
      setHighlightedWords(prev => new Set(prev).add(cleanWord));
      onWordClick(cleanWord);
    }
  };

  // Render clickable text
  const renderText = () => {
    return words.map((word, index) => {
      const cleanWord = word.toLowerCase().replace(/[.,!?;:]/g, '');
      const isTargetWord = targetWords.includes(cleanWord);
      const hasVocab = vocabularyMap.has(cleanWord);
      const isHighlighted = highlightedWords.has(cleanWord);
      const isCurrentWord = index === currentWordIndex && isPlaying;
      
      if (word.trim() === '') return <span key={index}>{word}</span>;

      return (
        <TooltipProvider key={index}>
          <Tooltip>
            <TooltipTrigger asChild>
              <span
                className={`cursor-pointer transition-all duration-200 ${
                  isCurrentWord ? 'bg-blue-200 font-semibold' : ''
                } ${
                  isTargetWord || hasVocab 
                    ? 'text-blue-600 hover:bg-blue-100 underline decoration-dotted' 
                    : ''
                } ${
                  isHighlighted ? 'bg-green-100' : ''
                }`}
                onClick={() => handleWordClick(word, index)}
              >
                {word}
              </span>
            </TooltipTrigger>
            {(isTargetWord || hasVocab) && (
              <TooltipContent>
                <div className="max-w-xs">
                  <div className="font-semibold">{cleanWord}</div>
                  {vocabularyMap.get(cleanWord)?.translation && (
                    <div className="text-sm text-muted-foreground">
                      {vocabularyMap.get(cleanWord)?.translation}
                    </div>
                  )}
                  {vocabularyMap.get(cleanWord)?.definition && (
                    <div className="text-sm mt-1">
                      {vocabularyMap.get(cleanWord)?.definition}
                    </div>
                  )}
                  <div className="text-xs text-muted-foreground mt-1">
                    Click to save to vocabulary
                  </div>
                </div>
              </TooltipContent>
            )}
          </Tooltip>
        </TooltipProvider>
      );
    });
  };

  // Handle quiz submission
  const submitQuiz = () => {
    const correctAnswers = comprehensionQuestions.filter(
      (q, index) => quizAnswers[index] === q.correctAnswer
    ).length;
    
    const score = Math.round((correctAnswers / comprehensionQuestions.length) * 100);
    setQuizScore(score);
    
    const timeSpent = Math.floor((Date.now() - startTime) / 1000);
    onLessonComplete(score, timeSpent);
  };

  // Complete reading and show quiz
  const completeReading = () => {
    setShowQuiz(true);
  };

  if (showQuiz) {
    return (
      <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Brain className="h-6 w-6 mr-2 text-purple-500" />
            Comprehension Check
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {comprehensionQuestions.map((question, index) => (
              <div key={question.id} className="p-4 border rounded-lg">
                <h4 className="font-medium mb-3">{question.question}</h4>
                <div className="space-y-2">
                  {question.options.map((option, optionIndex) => (
                    <label key={optionIndex} className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="radio"
                        name={`question-${index}`}
                        value={optionIndex}
                        checked={quizAnswers[index] === optionIndex}
                        onChange={() => setQuizAnswers({
                          ...quizAnswers,
                          [index]: optionIndex
                        })}
                        className="text-blue-600"
                      />
                      <span>{option}</span>
                    </label>
                  ))}
                </div>
                {quizScore !== null && (
                  <div className="mt-3 p-2 rounded bg-gray-50">
                    {quizAnswers[index] === question.correctAnswer ? (
                      <div className="text-green-600 flex items-center">
                        <CheckCircle className="h-4 w-4 mr-1" />
                        Correct!
                      </div>
                    ) : (
                      <div className="text-red-600">
                        <div>Incorrect. Correct answer: {question.options[question.correctAnswer]}</div>
                        {question.explanation && (
                          <div className="text-sm text-gray-600 mt-1">{question.explanation}</div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
            
            {quizScore === null ? (
              <Button 
                onClick={submitQuiz}
                className="w-full"
                disabled={Object.keys(quizAnswers).length !== comprehensionQuestions.length}
              >
                Submit Quiz
              </Button>
            ) : (
              <div className="text-center p-6 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600 mb-2">
                  Score: {quizScore}%
                </div>
                <div className="text-gray-600">
                  {quizScore >= 80 ? 'Excellent comprehension!' : 
                   quizScore >= 60 ? 'Good work! Consider reviewing the lesson.' :
                   'Try reading the lesson again to improve comprehension.'}
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Lesson Header */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="flex items-center">
                <BookOpen className="h-6 w-6 mr-2 text-blue-500" />
                {title}
              </CardTitle>
              <div className="flex items-center space-x-4 mt-2 text-sm text-muted-foreground">
                <div className="flex items-center">
                  <Eye className="h-4 w-4 mr-1" />
                  {wordCount} words
                </div>
                <div className="flex items-center">
                  <Clock className="h-4 w-4 mr-1" />
                  ~{estimatedReadingTime} min
                </div>
                <Badge variant="outline">{difficulty}</Badge>
              </div>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Audio Controls */}
      {audioUrl && (
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={toggleAudio}
                  className="flex items-center"
                >
                  {isPlaying ? <Pause className="h-4 w-4 mr-1" /> : <Play className="h-4 w-4 mr-1" />}
                  {isPlaying ? 'Pause' : 'Play'} Audio
                </Button>
                <Volume2 className="h-4 w-4 text-muted-foreground" />
              </div>
              
              {/* Reading Progress */}
              <div className="flex items-center space-x-2">
                <span className="text-sm text-muted-foreground">Progress:</span>
                <div className="w-32 bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${readingProgress}%` }}
                  />
                </div>
                <span className="text-sm">{Math.round(readingProgress)}%</span>
              </div>
            </div>
            
            <audio
              ref={audioRef}
              src={audioUrl}
              onEnded={() => setIsPlaying(false)}
              preload="metadata"
            />
          </CardContent>
        </Card>
      )}

      {/* Lesson Text */}
      <Card>
        <CardContent className="p-6">
          <div 
            ref={textRef}
            className="text-lg leading-relaxed font-medium"
            style={{ lineHeight: '1.8' }}
          >
            {renderText()}
          </div>
          
          <div className="mt-6 pt-6 border-t">
            <div className="flex justify-between items-center">
              <div className="text-sm text-muted-foreground">
                Highlighted words: {highlightedWords.size} / {targetWords.length} target words
              </div>
              
              <Button onClick={completeReading}>
                Continue to Quiz
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Vocabulary Preview */}
      {highlightedWords.size > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Vocabulary Collected</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Array.from(highlightedWords).map(word => {
                const vocabItem = vocabularyMap.get(word);
                return (
                  <div key={word} className="p-3 border rounded-lg">
                    <div className="font-medium">{word}</div>
                    {vocabItem?.translation && (
                      <div className="text-sm text-muted-foreground">
                        {vocabItem.translation}
                      </div>
                    )}
                    {vocabItem?.definition && (
                      <div className="text-sm mt-1">{vocabItem.definition}</div>
                    )}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default LessonReader;