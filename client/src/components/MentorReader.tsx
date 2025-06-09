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
  sectionTitle?: string;
  currentSectionIndex?: number;
  totalSections?: number;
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
  language = 'english',
  sectionTitle,
  currentSectionIndex = 0,
  totalSections = 1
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
  const [showHelp, setShowHelp] = useState(true);
  const contentRef = useRef<HTMLDivElement>(null);
  
  // Smart text selection state
  const [currentSelection, setCurrentSelection] = useState<TextSelection | null>(null);
  const [smartExplanation, setSmartExplanation] = useState<SmartExplanation | null>(null);
  const [isLoadingSmartExplanation, setIsLoadingSmartExplanation] = useState(false);
  const [showSelectionTooltip, setShowSelectionTooltip] = useState(false);
  const [tooltipPosition, setTooltipPosition] = useState({ x: 0, y: 0 });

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
          context: content.substring(0, 500),
          language: language,
          explanationLevel: explanationLevel
        })
      });

      if (!response.ok) {
        throw new Error('Failed to get explanation');
      }

      const data = await response.json();
      setSmartExplanation(data);
      
      toast({
        title: "AI explanation generated",
        description: "Text explanation ready",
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

    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = content;
    
    // Add section title if provided
    let processedHtml = '';
    if (sectionTitle) {
      processedHtml += `<div class="section-title-display" style="
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 16px;
        margin-bottom: 2rem;
        font-size: 1.5rem;
        font-weight: 700;
        text-align: center;
        box-shadow: 0 8px 32px rgba(0,0,0,0.1);
        position: relative;
        overflow: hidden;
      ">
        <div style="
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: linear-gradient(45deg, rgba(255,255,255,0.1) 25%, transparent 25%, transparent 75%, rgba(255,255,255,0.1) 75%);
          background-size: 20px 20px;
          opacity: 0.3;
        "></div>
        <span style="position: relative; z-index: 1;">📚 ${sectionTitle}</span>
      </div>`;
    }
    
    const textContent = tempDiv.textContent || tempDiv.innerText || '';
    const words = textContent.split(/(\s+|[.,!?;:()"])/);
    
    const processed = words.map((word, index) => {
      const cleanWord = word.toLowerCase().replace(/[.,!?;:()"]/g, '');
      
      if (!cleanWord || cleanWord.length < 3 || /^\s+$/.test(word)) {
        return word;
      }

      if (shouldBeClickable(cleanWord)) {
        const status = wordStatuses.get(cleanWord)?.status || 'unknown';
        const statusClass = getStatusClass(status);
        
        return `<span 
          class="mentor-word ${statusClass}" 
          data-word="${cleanWord}"
          data-original="${word}"
          style="cursor: pointer; padding: 3px 6px; margin: 0 2px; border-radius: 8px; transition: all 0.3s ease; display: inline-block; font-weight: 500;"
        >${word}</span>`;
      }
      
      return word;
    }).join('');

    const paragraphed = processed
      .split('\n\n')
      .map(paragraph => paragraph.trim())
      .filter(paragraph => paragraph.length > 0)
      .map(paragraph => `<p style="margin-bottom: 2rem; text-align: justify; line-height: 2; font-size: 1.1rem;">${paragraph}</p>`)
      .join('');

    setProcessedContent(processedHtml + paragraphed);
  };

  const shouldBeClickable = (word: string): boolean => {
    const commonWords = new Set([
      'the', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by',
      'from', 'up', 'about', 'into', 'through', 'during', 'before', 'after', 'above',
      'below', 'between', 'among', 'this', 'that', 'these', 'those', 'have', 'has',
      'had', 'will', 'would', 'could', 'should', 'may', 'might', 'can', 'must',
      'are', 'was', 'were', 'been', 'being', 'get', 'got', 'do', 'did', 'does'
    ]);
    
    return !commonWords.has(word) && word.length >= 4;
  };

  const getStatusClass = (status: string): string => {
    switch (status) {
      case 'known':
        return 'word-known';
      case 'learning':
        return 'word-learning';
      default:
        return 'word-unknown';
    }
  };

  const calculateReadingStats = () => {
    if (!content) return;

    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = content;
    const textContent = tempDiv.textContent || tempDiv.innerText || '';
    
    const words = textContent.split(/\s+/).filter(word => word.length > 0);
    const uniqueWords = new Set(words.map(word => word.toLowerCase().replace(/[.,!?;:()"]/g, '')));
    
    let knownCount = 0;
    let learningCount = 0;
    let unknownCount = 0;

    uniqueWords.forEach(word => {
      const status = wordStatuses.get(word)?.status || 'unknown';
      switch (status) {
        case 'known':
          knownCount++;
          break;
        case 'learning':
          learningCount++;
          break;
        default:
          unknownCount++;
      }
    });

    setReadingStats({
      totalWords: words.length,
      uniqueWords: uniqueWords.size,
      knownWords: knownCount,
      learningWords: learningCount,
      unknownWords: unknownCount,
      readingLevel: 'intermediate'
    });
  };

  const handleWordClick = async (event: React.MouseEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;
    if (!target.classList.contains('mentor-word')) return;

    const word = target.getAttribute('data-word');
    if (!word) return;

    setSelectedWord(word);
    setIsLoadingExplanation(true);

    try {
      const response = await fetch('/api/ai/word-explanation', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          word,
          context: content.substring(0, 500),
          difficulty: explanationLevel,
          language: language
        })
      });

      if (!response.ok) {
        throw new Error('Failed to get word explanation');
      }

      const data = await response.json();
      setExplanation(data.explanation);
    } catch (error) {
      console.error('Word explanation error:', error);
      toast({
        title: "Explanation failed",
        description: "Could not get word explanation. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsLoadingExplanation(false);
    }
  };

  const updateWordStatus = (word: string, status: 'unknown' | 'learning' | 'known') => {
    const newStatus: WordStatus = {
      id: `${word}-${Date.now()}`,
      word,
      status,
      addedAt: new Date(),
      reviewCount: 0
    };

    setWordStatuses(prev => new Map(prev.set(word, newStatus)));
    
    // Re-process content to update highlighting
    processContentForReading();
  };

  return (
    <div className="space-y-6">
      {/* Youthful Header */}
      <div className="bg-gradient-to-r from-purple-500 via-pink-500 to-indigo-500 rounded-2xl p-6 text-white shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-white/20 rounded-xl backdrop-blur-sm">
              <Sparkles className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold">Smart Reading Mode</h2>
              <p className="text-white/80 text-sm">Click words • Select text + Ctrl+E for AI magic ✨</p>
            </div>
          </div>
          
          {/* Section Navigation */}
          {totalSections > 1 && (
            <div className="flex items-center space-x-2 bg-white/10 rounded-xl px-4 py-2 backdrop-blur-sm">
              <span className="text-sm font-medium">Section {currentSectionIndex + 1} of {totalSections}</span>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between">
          {showHelp && (
            <div className="bg-white/15 border border-white/20 rounded-xl px-4 py-3 text-sm backdrop-blur-sm flex-1 mr-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Brain className="h-4 w-4" />
                  <span>Select any text and press <kbd className="px-2 py-1 bg-white/20 rounded text-xs font-mono">Ctrl+E</kbd> for instant explanations!</span>
                </div>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => setShowHelp(false)}
                  className="text-white hover:bg-white/20 h-6 w-6 p-0"
                >
                  ×
                </Button>
              </div>
            </div>
          )}
          
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowStats(!showStats)}
            className="text-white hover:bg-white/20 border-white/30"
          >
            <BarChart3 className="h-4 w-4 mr-2" />
            {showStats ? 'Hide' : 'Show'} Stats
          </Button>
        </div>
      </div>

      {/* Modern Stats Card */}
      {showStats && (
        <Card className="mb-6 border-0 shadow-lg bg-gradient-to-br from-blue-50 to-indigo-50">
          <CardContent className="p-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white rounded-xl p-4 text-center shadow-sm border border-gray-100">
                <div className="text-2xl font-bold text-gray-800 mb-1">{readingStats.totalWords}</div>
                <div className="text-xs text-gray-500 uppercase tracking-wide">Total Words</div>
              </div>
              <div className="bg-white rounded-xl p-4 text-center shadow-sm border border-green-100">
                <div className="text-2xl font-bold text-green-600 mb-1">{readingStats.knownWords}</div>
                <div className="text-xs text-green-500 uppercase tracking-wide">Known 🎯</div>
              </div>
              <div className="bg-white rounded-xl p-4 text-center shadow-sm border border-yellow-100">
                <div className="text-2xl font-bold text-yellow-600 mb-1">{readingStats.learningWords}</div>
                <div className="text-xs text-yellow-500 uppercase tracking-wide">Learning 📚</div>
              </div>
              <div className="bg-white rounded-xl p-4 text-center shadow-sm border border-blue-100">
                <div className="text-2xl font-bold text-blue-600 mb-1">{readingStats.unknownWords}</div>
                <div className="text-xs text-blue-500 uppercase tracking-wide">New ⭐</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Interactive Content */}
      <Card className="border-0 shadow-xl bg-white rounded-2xl overflow-hidden">
        <CardContent className="p-8">
          <div
            ref={contentRef}
            className="prose prose-xl max-w-none text-gray-800 mentor-reader-content"
            style={{ 
              lineHeight: '2.4',
              fontSize: '1.125rem',
              letterSpacing: '0.02em',
              wordSpacing: '0.1em',
              fontFamily: 'Inter, system-ui, -apple-system, sans-serif'
            }}
            dangerouslySetInnerHTML={{ __html: processedContent }}
            onClick={handleWordClick}
          />
        </CardContent>
      </Card>

      {/* Modern Selection Tooltip */}
      {showSelectionTooltip && currentSelection && (
        <div
          className="fixed z-50 bg-gradient-to-br from-purple-600 to-pink-600 text-white border-0 rounded-2xl shadow-2xl p-4 min-w-56 backdrop-blur-lg"
          style={{
            left: `${tooltipPosition.x - 112}px`,
            top: `${tooltipPosition.y - 80}px`,
            transform: 'translateX(-50%)'
          }}
        >
          <div className="text-sm font-medium mb-3 text-center">
            "{currentSelection.text.length > 35 ? currentSelection.text.substring(0, 35) + '...' : currentSelection.text}"
          </div>
          <div className="flex items-center space-x-2">
            <Button
              size="sm"
              onClick={handleSmartTextSelection}
              className="flex-1 bg-white/20 hover:bg-white/30 text-white border-0 rounded-xl"
            >
              <Sparkles className="h-4 w-4 mr-2" />
              AI Magic ✨
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowSelectionTooltip(false)}
              className="text-white hover:bg-white/20 rounded-xl"
            >
              ×
            </Button>
          </div>
          <div className="mt-3 text-xs text-white/80 text-center">
            or press <kbd className="px-2 py-1 bg-white/20 rounded-lg text-xs font-mono">Ctrl+E</kbd>
          </div>
        </div>
      )}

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
                            Analogy & Example
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="text-sm text-gray-700 leading-relaxed">
                      {explanation.definitions[explanationLevel]}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="text-sm font-medium text-gray-600">Part of Speech:</div>
                    <Badge variant="outline">{explanation.partOfSpeech}</Badge>
                  </div>

                  <div className="space-y-2">
                    <div className="text-sm font-medium text-gray-600">Example:</div>
                    <div className="text-sm text-gray-700 italic bg-blue-50 p-3 rounded">
                      {explanation.definitions.example}
                    </div>
                  </div>

                  {explanation.relatedTerms.length > 0 && (
                    <div className="space-y-2">
                      <div className="text-sm font-medium text-gray-600">Related Terms:</div>
                      <div className="flex flex-wrap gap-1">
                        {explanation.relatedTerms.slice(0, 3).map((term, index) => (
                          <Badge key={index} variant="secondary" className="text-xs">
                            {term}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  <Separator />

                  <div className="flex items-center space-x-2">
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

      {/* Smart Text Explanation Popover */}
      {smartExplanation && (
        <Popover open={!!smartExplanation} onOpenChange={() => setSmartExplanation(null)}>
          <PopoverTrigger asChild>
            <div style={{ display: 'none' }} />
          </PopoverTrigger>
          <PopoverContent className="w-96 p-0" side="right">
            <div className="p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-lg flex items-center">
                  <Sparkles className="h-4 w-4 mr-2 text-purple-600" />
                  Text Explanation
                </h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSmartExplanation(null)}
                >
                  ×
                </Button>
              </div>

              <div className="space-y-4">
                <div className="bg-purple-50 rounded-lg p-3 border border-purple-100">
                  <div className="text-sm font-medium text-purple-800 mb-1">Selected:</div>
                  <div className="text-gray-800 font-medium">"{smartExplanation.selectedText}"</div>
                </div>

                <div>
                  <div className="text-sm font-medium text-gray-800 mb-2">Explanation:</div>
                  <div className="text-gray-700 text-sm leading-relaxed">
                    {smartExplanation.explanation}
                  </div>
                </div>

                {smartExplanation.translation && (
                  <div>
                    <div className="text-sm font-medium text-green-800 mb-1 flex items-center">
                      <Languages className="h-3 w-3 mr-1" />
                      Translation:
                    </div>
                    <div className="text-gray-700 text-sm italic">
                      {smartExplanation.translation}
                    </div>
                  </div>
                )}

                {smartExplanation.examples.length > 0 && (
                  <div>
                    <div className="text-sm font-medium text-yellow-800 mb-1 flex items-center">
                      <Lightbulb className="h-3 w-3 mr-1" />
                      Examples:
                    </div>
                    <ul className="list-disc list-inside space-y-1 text-gray-700 text-sm">
                      {smartExplanation.examples.slice(0, 2).map((example, index) => (
                        <li key={index}>{example}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <Separator />

                <div className="flex items-center justify-between">
                  {smartExplanation.canSaveAsFlashcard && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={saveAsFlashcard}
                      className="flex-1"
                    >
                      <Plus className="h-3 w-3 mr-1" />
                      Save as Flashcard
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </PopoverContent>
        </Popover>
      )}

      {/* Loading State for Smart Explanation */}
      {isLoadingSmartExplanation && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="border-2 border-purple-200">
            <CardContent className="p-6">
              <div className="flex items-center space-x-3">
                <Brain className="h-8 w-8 animate-pulse text-purple-600" />
                <div>
                  <p className="font-medium text-gray-800">AI is analyzing your selection...</p>
                  <p className="text-sm text-gray-600">This usually takes a few seconds</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Modern Legend */}
      <Card className="bg-gradient-to-r from-gray-50 to-blue-50 border-0 shadow-md rounded-2xl">
        <CardContent className="p-5">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center space-x-2">
              <Target className="h-4 w-4 text-purple-600" />
              <span className="font-semibold text-gray-700">Word Progress</span>
            </div>
            <div className="flex items-center space-x-6">
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 bg-gradient-to-r from-blue-400 to-blue-500 rounded-full shadow-sm"></div>
                <span className="text-gray-600">Unknown ⭐</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 bg-gradient-to-r from-yellow-400 to-orange-400 rounded-full shadow-sm"></div>
                <span className="text-gray-600">Learning 📚</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full shadow-sm"></div>
                <span className="text-gray-600">Known 🎯</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default MentorReader;