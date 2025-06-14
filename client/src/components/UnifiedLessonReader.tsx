import { useState, useEffect, useRef } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { 
  Brain, 
  Plus, 
  Sparkles,
  Languages,
  X
} from 'lucide-react';

interface UnifiedLessonReaderProps {
  content: string;
  lessonId: number;
  userId?: string;
  language?: 'english' | 'polish' | 'spanish';
  sectionTitle?: string;
  currentSectionIndex?: number;
  totalSections?: number;
  courseTheme?: string; // Added to check if course is language-themed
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

const UnifiedLessonReader: React.FC<UnifiedLessonReaderProps> = ({ 
  content, 
  lessonId, 
  userId,
  language = 'english',
  sectionTitle,
  currentSectionIndex = 0,
  totalSections = 1,
  courseTheme
}) => {
  const { toast } = useToast();
  const [processedContent, setProcessedContent] = useState<string>('');
  const [showHelp, setShowHelp] = useState(true);
  const contentRef = useRef<HTMLDivElement>(null);
  
  // Smart text selection state
  const [currentSelection, setCurrentSelection] = useState<TextSelection | null>(null);
  const [smartExplanation, setSmartExplanation] = useState<SmartExplanation | null>(null);
  const [isLoadingSmartExplanation, setIsLoadingSmartExplanation] = useState(false);
  const [showSelectionTooltip, setShowSelectionTooltip] = useState(false);
  const [tooltipPosition, setTooltipPosition] = useState({ x: 0, y: 0 });

  // Process content for reading
  useEffect(() => {
    processContentForReading();
  }, [content, sectionTitle]);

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

  const processContentForReading = () => {
    if (!content) return;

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
    
    // Process content preserving HTML structure but making it selectable
    const processedContentHtml = content
      .split('\n\n')
      .map(paragraph => paragraph.trim())
      .filter(paragraph => paragraph.length > 0)
      .map(paragraph => `<div style="margin-bottom: 2rem; text-align: justify; line-height: 2.2; font-size: 1.1rem;">${paragraph}</div>`)
      .join('');

    setProcessedContent(processedHtml + processedContentHtml);
  };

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
          explanationLevel: 'simple'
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

  // Check if the course theme is language-learning to enable reader functionality
  const isLanguageCourse = courseTheme === 'language-learning' || courseTheme === 'language';
  
  // If not a language course, show message and basic content
  if (!isLanguageCourse) {
    return (
      <div className="space-y-6">
        <div className="bg-gray-50 border border-gray-200 rounded-xl p-6">
          <div className="flex items-center space-x-3 mb-4">
            <Languages className="h-6 w-6 text-gray-500" />
            <div>
              <h3 className="text-lg font-semibold text-gray-800">Smart Reading Mode</h3>
              <p className="text-gray-600 text-sm">Available only for language learning courses</p>
            </div>
          </div>
          <div className="prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: content }} />
        </div>
      </div>
    );
  }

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
              <p className="text-white/80 text-sm">Select text + Ctrl+E for AI explanations ✨</p>
            </div>
          </div>
          
          {/* Section Navigation */}
          {totalSections > 1 && (
            <div className="flex items-center space-x-2 bg-white/10 rounded-xl px-4 py-2 backdrop-blur-sm">
              <span className="text-sm font-medium">Section {currentSectionIndex + 1} of {totalSections}</span>
            </div>
          )}
        </div>

        {showHelp && (
          <div className="bg-white/15 border border-white/20 rounded-xl px-4 py-3 text-sm backdrop-blur-sm">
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
      </div>

      {/* Interactive Content */}
      <Card className="border-0 shadow-xl bg-white rounded-2xl overflow-hidden">
        <CardContent className="p-8">
          <div
            ref={contentRef}
            className="prose prose-xl max-w-none text-gray-800 unified-lesson-content"
            style={{ 
              lineHeight: '2.4',
              fontSize: '1.125rem',
              letterSpacing: '0.02em',
              wordSpacing: '0.1em',
              fontFamily: 'Inter, system-ui, -apple-system, sans-serif'
            }}
            dangerouslySetInnerHTML={{ __html: processedContent }}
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
                  <X className="h-4 w-4" />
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
                    <div className="text-sm font-medium text-yellow-800 mb-1">Examples:</div>
                    <ul className="list-disc list-inside space-y-1 text-gray-700 text-sm">
                      {smartExplanation.examples.slice(0, 2).map((example, index) => (
                        <li key={index}>{example}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {smartExplanation.canSaveAsFlashcard && (
                  <div className="pt-4 border-t">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={saveAsFlashcard}
                      className="w-full"
                    >
                      <Plus className="h-3 w-3 mr-1" />
                      Save as Flashcard
                    </Button>
                  </div>
                )}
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
    </div>
  );
};

export default UnifiedLessonReader;