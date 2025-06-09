import { useState, useEffect, useRef } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { apiRequest } from '@/lib/queryClient';
import { 
  BookOpen, 
  Brain, 
  Star, 
  Plus, 
  Check, 
  Eye,
  BarChart3,
  Lightbulb,
  Sparkles,
  Volume2,
  Languages,
  Clock,
  Target,
  Zap
} from 'lucide-react';

interface DetectedPhrase {
  text: string;
  startIndex: number;
  endIndex: number;
  type: 'technical' | 'academic' | 'idiom' | 'compound' | 'collocation';
  importance: 1 | 2 | 3 | 4 | 5;
}

interface WordStatus {
  id: string;
  word: string;
  phrase?: string;
  isPhrase?: boolean;
  status: 'unknown' | 'learning' | 'known';
  definition?: string;
  examples?: string[];
  addedAt: Date;
  reviewCount: number;
}

interface MentorReaderProps {
  content: string;
  lessonId: number;
  userId?: string;
  language?: 'english' | 'polish' | 'spanish';
  subject?: string;
}

interface WordExplanation {
  word: string;
  phrase?: string;
  isPhrase?: boolean;
  definitions: {
    simple: string;
    technical: string;
    analogy: string;
    example: string;
  };
  partOfSpeech: string;
  difficulty: 1 | 2 | 3 | 4 | 5;
  relatedTerms: string[];
}

const MentorReader: React.FC<MentorReaderProps> = ({ 
  content, 
  lessonId, 
  userId,
  language = 'english',
  subject
}) => {
  const { toast } = useToast();
  const [wordStatuses, setWordStatuses] = useState<Map<string, WordStatus>>(new Map());
  const [selectedWord, setSelectedWord] = useState<string | null>(null);
  const [explanation, setExplanation] = useState<WordExplanation | null>(null);
  const [isLoadingExplanation, setIsLoadingExplanation] = useState(false);
  const [detectedPhrases, setDetectedPhrases] = useState<DetectedPhrase[]>([]);
  const [isDetectingPhrases, setIsDetectingPhrases] = useState(false);
  const [phraseDetectionEnabled, setPhraseDetectionEnabled] = useState(true);
  const [explanationLevel, setExplanationLevel] = useState<'simple' | 'technical' | 'analogy'>('simple');
  const [processedContent, setProcessedContent] = useState<string>('');
  const [readingStats, setReadingStats] = useState({
    totalWords: 0,
    uniqueWords: 0,
    knownWords: 0,
    learningWords: 0,
    unknownWords: 0,
    readingLevel: 'intermediate' as 'beginner' | 'intermediate' | 'advanced'
  });
  const [showStats, setShowStats] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  // Process content and identify clickable terms
  useEffect(() => {
    if (phraseDetectionEnabled && content) {
      detectPhrasesInContent();
    } else {
      processContentForReading();
    }
    calculateReadingStats();
  }, [content, wordStatuses, detectedPhrases, phraseDetectionEnabled]);

  // Detect phrases using AI
  const detectPhrasesInContent = async () => {
    setIsDetectingPhrases(true);
    try {
      const tempDiv = document.createElement('div');
      tempDiv.innerHTML = content;
      const textContent = tempDiv.textContent || tempDiv.innerText || '';

      const response = await apiRequest('POST', '/api/ai/detect-phrases', {
        text: textContent,
        language,
        subject
      });

      if (response.ok) {
        const data = await response.json();
        if (data && data.phrases) {
          setDetectedPhrases(data.phrases);
        }
      }
    } catch (error) {
      console.error('Failed to detect phrases:', error);
      toast({
        title: "Phrase Detection Failed",
        description: "Continuing with word-level highlighting.",
        variant: "destructive"
      });
    } finally {
      setIsDetectingPhrases(false);
      processContentForReading();
    }
  };

  const processContentForReading = () => {
    if (!content) return;

    // Clean HTML content and extract text
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = content;
    const textContent = tempDiv.textContent || tempDiv.innerText || '';

    let processed = textContent;

    // First, mark detected phrases if available
    if (detectedPhrases.length > 0) {
      // Sort phrases by start index in descending order to avoid index shifting
      const sortedPhrases = [...detectedPhrases].sort((a, b) => b.startIndex - a.startIndex);
      
      sortedPhrases.forEach(phrase => {
        const phraseKey = phrase.text.toLowerCase();
        const status = wordStatuses.get(phraseKey)?.status || 'unknown';
        const statusClass = getStatusClass(status);
        const importanceClass = `importance-${phrase.importance}`;
        
        const before = processed.substring(0, phrase.startIndex);
        const after = processed.substring(phrase.endIndex);
        
        const wrappedPhrase = `<span 
          class="mentor-word mentor-phrase ${statusClass} ${importanceClass}" 
          data-word="${phraseKey}"
          data-original="${phrase.text}"
          data-is-phrase="true"
          data-phrase-type="${phrase.type}"
          style="cursor: pointer; padding: 2px 4px; margin: 0 1px; border-radius: 4px; transition: all 0.2s; display: inline-block; border: 2px solid currentColor;"
        >${phrase.text}</span>`;
        
        processed = before + wrappedPhrase + after;
      });
    }

    // Then process remaining individual words
    const words = processed.split(/(\s+|[.,!?;:()"])/);
    const finalProcessed = words.map((word, index) => {
      // Skip if this word is already part of a phrase
      if (word.includes('mentor-phrase')) {
        return word;
      }

      const cleanWord = word.toLowerCase().replace(/[.,!?;:()"]/g, '');
      
      // Skip empty words, punctuation, and very short words
      if (!cleanWord || cleanWord.length < 3 || /^\s+$/.test(word)) {
        return word;
      }

      // Check if word should be clickable (important terms, uncommon words, etc.)
      if (shouldBeClickable(cleanWord)) {
        const status = wordStatuses.get(cleanWord)?.status || 'unknown';
        const statusClass = getStatusClass(status);
        
        return `<span 
          class="mentor-word ${statusClass}" 
          data-word="${cleanWord}"
          data-original="${word}"
          data-is-phrase="false"
          style="cursor: pointer; padding: 2px 4px; margin: 0 1px; border-radius: 4px; transition: all 0.2s; display: inline-block;"
        >${word}</span>`;
      }
      
      return word;
    }).join('');

    // Add proper paragraph spacing by converting newlines to paragraph breaks
    const paragraphed = finalProcessed
      .split('\n\n')
      .map(paragraph => paragraph.trim())
      .filter(paragraph => paragraph.length > 0)
      .map(paragraph => `<p style="margin-bottom: 1.5em; text-align: justify;">${paragraph}</p>`)
      .join('');

    setProcessedContent(paragraphed);
  };

  const shouldBeClickable = (word: string): boolean => {
    // Words that should be clickable (adjust based on subject matter)
    const commonWords = new Set([
      'the', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by',
      'from', 'up', 'about', 'into', 'through', 'during', 'before', 'after', 'above',
      'below', 'between', 'among', 'this', 'that', 'these', 'those', 'have', 'has',
      'had', 'will', 'would', 'could', 'should', 'may', 'might', 'can', 'must'
    ]);

    // Don't make very common words clickable
    if (commonWords.has(word)) return false;
    
    // Make technical/scientific terms clickable
    if (word.length > 6) return true;
    
    // Make words with Latin/Greek roots clickable
    if (/[ae]tion$|ology$|graphy$|metry$|scope$|phile$|phobia$/.test(word)) return true;
    
    // Check if word is already tracked
    if (wordStatuses.has(word)) return true;
    
    return word.length > 4; // Medium length words are potentially clickable
  };

  const getStatusClass = (status: string): string => {
    switch (status) {
      case 'unknown': return 'bg-blue-100 hover:bg-blue-200 text-blue-800';
      case 'learning': return 'bg-yellow-100 hover:bg-yellow-200 text-yellow-800';
      case 'known': return 'bg-green-100 hover:bg-green-200 text-green-800';
      default: return 'bg-gray-100 hover:bg-gray-200 text-gray-800';
    }
  };

  const calculateReadingStats = () => {
    if (!content) return;

    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = content;
    const textContent = tempDiv.textContent || tempDiv.innerText || '';
    
    const words = textContent.split(/\s+/).filter(word => word.length > 0);
    const uniqueWords = new Set(words.map(w => w.toLowerCase().replace(/[.,!?;:()"]/g, '')));
    
    let known = 0, learning = 0, unknown = 0;
    
    uniqueWords.forEach(word => {
      const status = wordStatuses.get(word)?.status;
      if (status === 'known') known++;
      else if (status === 'learning') learning++;
      else if (shouldBeClickable(word)) unknown++;
    });

    setReadingStats({
      totalWords: words.length,
      uniqueWords: uniqueWords.size,
      knownWords: known,
      learningWords: learning,
      unknownWords: unknown,
      readingLevel: calculateReadingLevel(words.length, uniqueWords.size, known)
    });
  };

  const calculateReadingLevel = (total: number, unique: number, known: number): 'beginner' | 'intermediate' | 'advanced' => {
    const comprehensionRate = known / unique;
    if (comprehensionRate > 0.8) return 'advanced';
    if (comprehensionRate > 0.6) return 'intermediate';
    return 'beginner';
  };

  const handleWordClick = async (event: React.MouseEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;
    if (!target.classList.contains('mentor-word')) return;

    const word = target.getAttribute('data-word');
    const original = target.getAttribute('data-original');
    
    if (!word) return;

    setSelectedWord(word);
    setIsLoadingExplanation(true);

    try {
      const isPhrase = target.getAttribute('data-is-phrase') === 'true';
      const phraseType = target.getAttribute('data-phrase-type');

      const response = await apiRequest('POST', '/api/ai/word-explanation', {
        word: original || word,
        context: content.slice(0, 500),
        language,
        lessonId,
        isPhrase
      });

      if (response.ok) {
        const data = await response.json();
        if (data) {
          setExplanation(data);
        }
      }
    } catch (error) {
      console.error('Error getting word explanation:', error);
      toast({
        title: "Error",
        description: "Failed to get word explanation. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoadingExplanation(false);
    }
  };

  const updateWordStatus = (word: string, newStatus: 'unknown' | 'learning' | 'known') => {
    const newWordStatuses = new Map(wordStatuses);
    
    if (newWordStatuses.has(word)) {
      const existing = newWordStatuses.get(word)!;
      newWordStatuses.set(word, {
        ...existing,
        status: newStatus,
        reviewCount: existing.reviewCount + 1
      });
    } else {
      newWordStatuses.set(word, {
        id: `${word}-${Date.now()}`,
        word,
        status: newStatus,
        definition: explanation?.definitions.simple,
        addedAt: new Date(),
        reviewCount: 1
      });
    }
    
    setWordStatuses(newWordStatuses);
    
    // Re-process content to update visual status
    setTimeout(() => processContentForReading(), 100);
    
    toast({
      title: "Word Status Updated",
      description: `"${word}" marked as ${newStatus}`,
    });
  };

  const addToFlashcards = async () => {
    if (!explanation || !selectedWord) return;

    try {
      await apiRequest('POST', '/api/flashcards/add-from-reader', {
        word: selectedWord,
        definition: explanation.definitions[explanationLevel],
        example: explanation.definitions.example,
        lessonId,
        userId,
        difficulty: explanation.difficulty
      });

      toast({
        title: "Added to Flashcards",
        description: `"${selectedWord}" has been added to your flashcard deck`,
      });
    } catch (error) {
      console.error('Error adding to flashcards:', error);
      toast({
        title: "Error",
        description: "Failed to add to flashcards. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="space-y-4">
      {/* Reading Stats Header */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <BookOpen className="h-5 w-5 text-blue-600" />
              <CardTitle className="text-lg">Mentor Reader</CardTitle>
              {isDetectingPhrases && (
                <div className="flex items-center text-xs text-blue-600">
                  <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-blue-600 mr-1"></div>
                  Detecting phrases...
                </div>
              )}
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant={phraseDetectionEnabled ? "default" : "outline"}
                size="sm"
                onClick={() => setPhraseDetectionEnabled(!phraseDetectionEnabled)}
                className="text-xs"
              >
                <Brain className="h-3 w-3 mr-1" />
                {phraseDetectionEnabled ? "Phrase Mode" : "Word Mode"}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowStats(!showStats)}
              >
                <BarChart3 className="h-4 w-4 mr-2" />
                Stats
              </Button>
            </div>
          </div>
          
          {phraseDetectionEnabled && detectedPhrases.length > 0 && (
            <div className="text-xs text-gray-600 mt-2">
              Found {detectedPhrases.length} important phrases in this text
            </div>
          )}
        </CardHeader>
        
        {showStats && (
          <CardContent className="pt-0">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{readingStats.totalWords}</div>
                <div className="text-gray-600">Total Words</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{readingStats.knownWords}</div>
                <div className="text-gray-600">Known</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-yellow-600">{readingStats.learningWords}</div>
                <div className="text-gray-600">Learning</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{readingStats.unknownWords}</div>
                <div className="text-gray-600">New Terms</div>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-center">
              <Badge variant="outline" className="text-sm">
                <Target className="h-3 w-3 mr-1" />
                Reading Level: {readingStats.readingLevel.charAt(0).toUpperCase() + readingStats.readingLevel.slice(1)}
              </Badge>
            </div>
          </CardContent>
        )}
      </Card>

      {/* Interactive Content */}
      <Card>
        <CardContent className="p-8">
          <div
            ref={contentRef}
            className="prose prose-xl max-w-none text-gray-800 mentor-reader-content"
            style={{ 
              lineHeight: '2.2',
              fontSize: '19px',
              letterSpacing: '0.03em',
              wordSpacing: '0.15em',
              fontFamily: 'system-ui, -apple-system, sans-serif'
            }}
            dangerouslySetInnerHTML={{ __html: processedContent }}
            onClick={handleWordClick}
          />
        </CardContent>
      </Card>

      {/* Word Explanation Popover */}
      {selectedWord && (
        <Popover open={!!selectedWord} onOpenChange={() => setSelectedWord(null)}>
          <PopoverTrigger asChild>
            <div style={{ display: 'none' }} />
          </PopoverTrigger>
          <PopoverContent className="w-96 p-0" side="right">
            <div className="p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-lg">{selectedWord}</h3>
                <div className="flex items-center space-x-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => updateWordStatus(selectedWord, 'unknown')}
                    className="text-blue-600"
                  >
                    <Star className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => updateWordStatus(selectedWord, 'learning')}
                    className="text-yellow-600"
                  >
                    <Clock className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => updateWordStatus(selectedWord, 'known')}
                    className="text-green-600"
                  >
                    <Check className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {isLoadingExplanation ? (
                <div className="flex items-center justify-center py-8">
                  <div className="text-center">
                    <Brain className="h-8 w-8 animate-pulse text-purple-600 mx-auto mb-2" />
                    <p className="text-sm text-gray-600">AI is thinking...</p>
                  </div>
                </div>
              ) : explanation ? (
                <div className="space-y-4">
                  <div>
                    <Select value={explanationLevel} onValueChange={(value: any) => setExplanationLevel(value)}>
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="simple">
                          <div className="flex items-center">
                            <Lightbulb className="h-4 w-4 mr-2" />
                            Simple Explanation
                          </div>
                        </SelectItem>
                        <SelectItem value="technical">
                          <div className="flex items-center">
                            <Brain className="h-4 w-4 mr-2" />
                            Technical Definition
                          </div>
                        </SelectItem>
                        <SelectItem value="analogy">
                          <div className="flex items-center">
                            <Sparkles className="h-4 w-4 mr-2" />
                            Analogy/Metaphor
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="bg-gray-50 p-3 rounded-lg">
                    <p className="text-sm leading-relaxed">
                      {explanation.definitions[explanationLevel]}
                    </p>
                  </div>

                  {explanation.definitions.example && (
                    <div className="border-l-4 border-blue-500 pl-3">
                      <p className="text-sm text-gray-700 italic">
                        Example: {explanation.definitions.example}
                      </p>
                    </div>
                  )}

                  <div className="flex items-center space-x-2">
                    <Badge variant="outline" className="text-xs">
                      {explanation.partOfSpeech}
                    </Badge>
                    <Badge variant="outline" className="text-xs">
                      Level {explanation.difficulty}/5
                    </Badge>
                  </div>

                  <Separator />

                  <div className="flex space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={addToFlashcards}
                      className="flex-1"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Add to Flashcards
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => updateWordStatus(selectedWord, 'learning')}
                      className="flex-1"
                    >
                      <Eye className="h-4 w-4 mr-2" />
                      Mark as Learning
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="text-center py-4">
                  <p className="text-sm text-gray-500">Click on highlighted words to see explanations</p>
                </div>
              )}
            </div>
          </PopoverContent>
        </Popover>
      )}

      {/* Legend */}
      <Card className="bg-gray-50">
        <CardContent className="p-4">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium">Word Status:</span>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-1">
                <div className="w-3 h-3 bg-blue-200 rounded"></div>
                <span>Unknown</span>
              </div>
              <div className="flex items-center space-x-1">
                <div className="w-3 h-3 bg-yellow-200 rounded"></div>
                <span>Learning</span>
              </div>
              <div className="flex items-center space-x-1">
                <div className="w-3 h-3 bg-green-200 rounded"></div>
                <span>Known</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default MentorReader;