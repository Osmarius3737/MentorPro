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

interface WordStatus {
  id: string;
  word: string;
  phrase?: string;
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
}

interface WordExplanation {
  word: string;
  phrase?: string;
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

interface TextSelection {
  text: string;
  startOffset: number;
  endOffset: number;
  range: Range | null;
}

interface SmartExplanation {
  selectedText: string;
  explanation: string;
  translation?: string;
  examples: string[];
  context: string;
  canSaveAsFlashcard: boolean;
  creditCost: number;
}

const MentorReader: React.FC<MentorReaderProps> = ({ 
  content, 
  lessonId, 
  userId,
  language = 'english'
}) => {
  const { toast } = useToast();
  const [wordStatuses, setWordStatuses] = useState<Map<string, WordStatus>>(new Map());
  const [selectedWord, setSelectedWord] = useState<string | null>(null);
  const [explanation, setExplanation] = useState<WordExplanation | null>(null);
  const [isLoadingExplanation, setIsLoadingExplanation] = useState(false);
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
  
  // Smart text selection state
  const [currentSelection, setCurrentSelection] = useState<TextSelection | null>(null);
  const [smartExplanation, setSmartExplanation] = useState<SmartExplanation | null>(null);
  const [isLoadingSmartExplanation, setIsLoadingSmartExplanation] = useState(false);
  const [showSelectionTooltip, setShowSelectionTooltip] = useState(false);
  const [tooltipPosition, setTooltipPosition] = useState({ x: 0, y: 0 });
  const [userCredits, setUserCredits] = useState(50); // Mock user credits

  // Process content and identify clickable terms
  useEffect(() => {
    processContentForReading();
    calculateReadingStats();
  }, [content, wordStatuses]);

  // Add keyboard shortcut and text selection handlers
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'e') {
        e.preventDefault();
        handleSmartTextSelection();
      }
      if (e.key === 'Escape') {
        setShowSelectionTooltip(false);
        setSmartExplanation(null);
      }
    };

    const handleMouseUp = () => {
      const selection = window.getSelection();
      if (selection && selection.toString().trim().length > 0) {
        const selectedText = selection.toString().trim();
        const range = selection.getRangeAt(0);
        const rect = range.getBoundingClientRect();
        
        setCurrentSelection({
          text: selectedText,
          startOffset: range.startOffset,
          endOffset: range.endOffset,
          range: range.cloneRange()
        });

        setTooltipPosition({
          x: rect.left + rect.width / 2,
          y: rect.top - 10
        });

        setShowSelectionTooltip(true);
      } else {
        setShowSelectionTooltip(false);
        setCurrentSelection(null);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, []);

  // Handle smart text selection
  const handleSmartTextSelection = async () => {
    if (!currentSelection || !currentSelection.text) {
      toast({
        title: "No text selected",
        description: "Please select some text first, then press Ctrl+E",
        variant: "default"
      });
      return;
    }

    if (userCredits < 3) {
      toast({
        title: "Insufficient credits",
        description: "You need at least 3 credits to use AI explanations",
        variant: "destructive"
      });
      return;
    }

    setIsLoadingSmartExplanation(true);
    setShowSelectionTooltip(false);

    try {
      const response = await fetch('/api/smart-text-explanation', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          selectedText: currentSelection.text,
          context: content.substring(0, 500), // Send some context
          language: language,
          explanationLevel: explanationLevel
        })
      });

      if (!response.ok) {
        throw new Error('Failed to get explanation');
      }

      const data = await response.json();
      setSmartExplanation(data);
      setUserCredits(prev => prev - data.creditCost);
      
      toast({
        title: "AI explanation generated",
        description: `Used ${data.creditCost} credits. ${userCredits - data.creditCost} remaining.`,
        variant: "default"
      });

    } catch (error) {
      console.error('Smart explanation error:', error);
      toast({
        title: "Explanation failed",
        description: "Could not generate AI explanation. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsLoadingSmartExplanation(false);
    }
  };

  // Save explanation as flashcard
  const saveAsFlashcard = async () => {
    if (!smartExplanation) return;

    try {
      const response = await fetch('/api/flashcards', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          front: smartExplanation.selectedText,
          back: smartExplanation.explanation,
          lessonId: lessonId,
          userId: userId,
          language: language
        })
      });

      if (!response.ok) {
        throw new Error('Failed to save flashcard');
      }

      toast({
        title: "Flashcard saved",
        description: "Added to your study deck",
        variant: "default"
      });

    } catch (error) {
      console.error('Save flashcard error:', error);
      toast({
        title: "Save failed",
        description: "Could not save flashcard. Please try again.",
        variant: "destructive"
      });
    }
  };

  const processContentForReading = () => {
    if (!content) return;

    // Clean HTML content and extract text
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = content;
    const textContent = tempDiv.textContent || tempDiv.innerText || '';

    // Split into words and wrap important terms
    const words = textContent.split(/(\s+|[.,!?;:()"])/);
    const processed = words.map((word, index) => {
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
          style="cursor: pointer; padding: 2px 4px; margin: 0 1px; border-radius: 4px; transition: all 0.2s; display: inline-block;"
        >${word}</span>`;
      }
      
      return word;
    }).join('');

    // Add proper paragraph spacing by converting newlines to paragraph breaks
    const paragraphed = processed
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
      const response = await apiRequest('POST', '/api/ai/word-explanation', {
        word: original || word,
        context: content.slice(0, 500), // Send context for better explanations
        language,
        lessonId
      });

      const result = await response.json();
      if (result.success) {
        setExplanation(result.explanation);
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
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowStats(!showStats)}
            >
              <BarChart3 className="h-4 w-4 mr-2" />
              Stats
            </Button>
          </div>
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

      {/* Smart Text Selection Tooltip */}
      {showSelectionTooltip && currentSelection && (
        <div
          className="fixed z-50 bg-white border border-gray-200 rounded-lg shadow-lg p-3 min-w-48"
          style={{
            left: `${tooltipPosition.x - 96}px`,
            top: `${tooltipPosition.y - 60}px`,
            transform: 'translateX(-50%)'
          }}
        >
          <div className="text-sm font-medium text-gray-800 mb-2">
            "{currentSelection.text.length > 30 ? currentSelection.text.substring(0, 30) + '...' : currentSelection.text}"
          </div>
          <div className="flex items-center space-x-2">
            <Button
              size="sm"
              onClick={handleSmartTextSelection}
              disabled={userCredits < 3}
              className="flex-1"
            >
              <Sparkles className="h-3 w-3 mr-1" />
              AI Explain (3 credits)
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowSelectionTooltip(false)}
            >
              Cancel
            </Button>
          </div>
          <div className="mt-2 text-xs text-gray-500 text-center">
            or press <kbd className="px-1 py-0.5 bg-gray-100 rounded text-xs">Ctrl+E</kbd>
          </div>
        </div>
      )}

      {/* Smart Explanation Panel */}
      {smartExplanation && (
        <Card className="mt-6 border-2 border-purple-200 bg-gradient-to-br from-purple-50 to-indigo-50">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg flex items-center">
                <Sparkles className="h-5 w-5 mr-2 text-purple-600" />
                Smart Explanation
              </CardTitle>
              <div className="flex items-center space-x-2">
                <Badge variant="secondary" className="text-xs">
                  <Zap className="h-3 w-3 mr-1" />
                  {smartExplanation.creditCost} credits used
                </Badge>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSmartExplanation(null)}
                >
                  ×
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-white rounded-lg p-4 border border-purple-100">
              <div className="text-sm font-medium text-purple-800 mb-2">Selected Text:</div>
              <div className="text-lg font-semibold text-gray-800 bg-purple-50 px-3 py-2 rounded border-l-4 border-purple-400">
                "{smartExplanation.selectedText}"
              </div>
            </div>

            <div className="bg-white rounded-lg p-4 border border-indigo-100">
              <div className="text-sm font-medium text-indigo-800 mb-2">AI Explanation:</div>
              <div className="text-gray-700 leading-relaxed">
                {smartExplanation.explanation}
              </div>
            </div>

            {smartExplanation.translation && (
              <div className="bg-white rounded-lg p-4 border border-green-100">
                <div className="text-sm font-medium text-green-800 mb-2 flex items-center">
                  <Languages className="h-4 w-4 mr-1" />
                  Translation:
                </div>
                <div className="text-gray-700 italic">
                  {smartExplanation.translation}
                </div>
              </div>
            )}

            {smartExplanation.examples.length > 0 && (
              <div className="bg-white rounded-lg p-4 border border-yellow-100">
                <div className="text-sm font-medium text-yellow-800 mb-2 flex items-center">
                  <Lightbulb className="h-4 w-4 mr-1" />
                  Examples:
                </div>
                <ul className="list-disc list-inside space-y-1 text-gray-700">
                  {smartExplanation.examples.map((example, index) => (
                    <li key={index} className="text-sm">{example}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="flex items-center justify-between pt-2">
              <div className="text-xs text-gray-500">
                Context: {smartExplanation.context.substring(0, 100)}...
              </div>
              {smartExplanation.canSaveAsFlashcard && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={saveAsFlashcard}
                  className="flex items-center"
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Save as Flashcard
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Loading State for Smart Explanation */}
      {isLoadingSmartExplanation && (
        <Card className="mt-6 border-2 border-purple-200">
          <CardContent className="p-8">
            <div className="flex items-center justify-center">
              <div className="text-center">
                <Brain className="h-12 w-12 animate-pulse text-purple-600 mx-auto mb-4" />
                <p className="text-lg font-medium text-gray-800 mb-2">AI is analyzing your selection...</p>
                <p className="text-sm text-gray-600">This usually takes a few seconds</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Usage Instructions */}
      <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
        <CardContent className="p-4">
          <div className="flex items-start space-x-3">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                <Sparkles className="h-4 w-4 text-blue-600" />
              </div>
            </div>
            <div className="flex-grow">
              <h3 className="text-sm font-medium text-blue-900 mb-1">Smart Text Selection</h3>
              <p className="text-sm text-blue-700 mb-2">
                Select any text and press <kbd className="px-1 py-0.5 bg-blue-100 rounded text-xs">Ctrl+E</kbd> for AI-powered explanations.
              </p>
              <div className="flex items-center justify-between text-xs text-blue-600">
                <span>Credits remaining: {userCredits}</span>
                <span>Cost: 3 credits per explanation</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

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