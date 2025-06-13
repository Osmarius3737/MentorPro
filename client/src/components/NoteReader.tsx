import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  BookOpen, 
  Edit3, 
  Star, 
  MessageCircle, 
  Bookmark, 
  Share2,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Grid3X3,
  AlignLeft,
  Circle,
  FileText
} from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { SelectNotePage } from '@shared/schema';

interface NoteReaderProps {
  page: SelectNotePage;
  isEditing?: boolean;
  onEdit?: () => void;
  onSave?: (content: any) => void;
  paperTheme?: 'ruled' | 'grid' | 'dotted' | 'blank' | 'parchment';
  showMetadata?: boolean;
}

// Paper theme configurations
const paperThemes = {
  ruled: {
    name: 'Ruled',
    icon: AlignLeft,
    background: 'repeating-linear-gradient(to bottom, transparent 0, transparent 23px, #e2e2e2 23px, #e2e2e2 24px)',
    leftMargin: '2px solid #ff6b6b',
    backgroundSize: 'auto'
  },
  grid: {
    name: 'Grid',
    icon: Grid3X3,
    background: `
      repeating-linear-gradient(to bottom, transparent 0, transparent 19px, #e2e2e2 19px, #e2e2e2 20px),
      repeating-linear-gradient(to right, transparent 0, transparent 19px, #e2e2e2 19px, #e2e2e2 20px)
    `,
    leftMargin: '2px solid #4ecdc4',
    backgroundSize: 'auto'
  },
  dotted: {
    name: 'Dotted',
    icon: Circle,
    background: 'radial-gradient(circle at 10px 10px, #e2e2e2 1px, transparent 1px)',
    backgroundSize: '20px 20px',
    leftMargin: '2px solid #45b7d1'
  },
  blank: {
    name: 'Blank',
    icon: FileText,
    background: 'none',
    leftMargin: '2px solid #96ceb4',
    backgroundSize: 'auto'
  },
  parchment: {
    name: 'Parchment',
    icon: BookOpen,
    background: 'radial-gradient(circle at 30% 30%, #f5e6d3, #f0dcc5, #e8d5b7)',
    leftMargin: '2px solid #d4a574',
    backgroundSize: 'auto'
  }
};

export default function NoteReader({ 
  page, 
  isEditing = false, 
  onEdit, 
  onSave, 
  paperTheme = 'ruled',
  showMetadata = true 
}: NoteReaderProps) {
  const [selectedTheme, setSelectedTheme] = useState<keyof typeof paperThemes>(paperTheme);
  const [isHighlighting, setIsHighlighting] = useState(false);
  const [highlights, setHighlights] = useState<string[]>([]);
  const [showMetadataState, setShowMetadataState] = useState(showMetadata);
  const contentRef = useRef<HTMLDivElement>(null);

  const currentTheme = paperThemes[selectedTheme];

  // Parse content from database (JSONB format) to HTML
  const parseContent = (content: any): string => {
    let textContent = '';
    
    // Handle different content formats
    if (typeof content === 'string') {
      textContent = content;
    } else if (content && typeof content === 'object') {
      if (content.text) {
        textContent = content.text;
      } else if (content.blocks) {
        // TipTap-style content blocks
        textContent = content.blocks.map((block: any) => block.content || block.text || '').join('\n');
      } else {
        textContent = JSON.stringify(content, null, 2);
      }
    } else {
      return '<p class="text-gray-500 italic">No content available</p>';
    }
    
    // Convert markdown-like syntax to HTML with handwriting-friendly styling
    return textContent
      .replace(/^# (.*$)/gm, '<h1 class="text-4xl font-bold mb-6 pb-3 border-b-2 border-dashed border-gray-400 font-handwriting">$1</h1>')
      .replace(/^## (.*$)/gm, '<h2 class="text-3xl font-semibold mb-4 text-gray-800 font-handwriting">$1</h2>')
      .replace(/^### (.*$)/gm, '<h3 class="text-2xl font-medium mb-3 text-gray-700 font-handwriting">$1</h3>')
      .replace(/^\* (.*$)/gm, '<li class="mb-2 ml-6 relative"><span class="absolute -ml-4 text-blue-600">✦</span>$1</li>')
      .replace(/^\- (.*$)/gm, '<li class="mb-2 ml-6 relative"><span class="absolute -ml-4 text-green-600">→</span>$1</li>')
      .replace(/\*\*(.*?)\*\*/g, '<strong class="font-bold bg-yellow-100 px-1 rounded">$1</strong>')
      .replace(/\*(.*?)\*/g, '<em class="italic text-purple-700">$1</em>')
      .replace(/`(.*?)`/g, '<code class="bg-gray-100 px-2 py-1 rounded text-sm font-mono border">$1</code>')
      .replace(/\n\n/g, '</p><p class="mb-4">')
      .replace(/\n/g, '<br>')
      .replace(/^(.*)$/, '<p class="mb-4">$1</p>');
  };

  const addHighlight = (text: string) => {
    setHighlights(prev => [...prev, text]);
  };

  const formatDate = (dateString: string | Date) => {
    const date = typeof dateString === 'string' ? new Date(dateString) : dateString;
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-red-50 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Theme Selector */}
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="text-sm font-medium text-gray-600">Paper Style:</span>
            <div className="flex space-x-1">
              {Object.entries(paperThemes).map(([key, theme]) => {
                const IconComponent = theme.icon;
                return (
                  <Button
                    key={key}
                    variant={selectedTheme === key ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setSelectedTheme(key as keyof typeof paperThemes)}
                    className="h-8"
                  >
                    <IconComponent className="h-4 w-4 mr-1" />
                    {theme.name}
                  </Button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowMetadataState(!showMetadataState)}
            >
              {showMetadataState ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </Button>
            {onEdit && (
              <Button onClick={onEdit} size="sm">
                <Edit3 className="h-4 w-4 mr-2" />
                Edit
              </Button>
            )}
          </div>
        </div>

        {/* Main Note Reader */}
        <div className="relative">
          {/* Paper Container */}
          <div 
            className="relative bg-white rounded-2xl shadow-2xl overflow-hidden transform hover:scale-[1.01] transition-transform duration-300"
            style={{
              boxShadow: `
                0 20px 60px -12px rgba(0,0,0,0.15),
                0 0 0 1px rgba(0,0,0,0.05),
                inset 0 1px 0 rgba(255,255,255,0.9),
                inset 0 -1px 0 rgba(0,0,0,0.1)
              `
            }}
          >
            {/* Paper Texture Overlay */}
            <div 
              className="absolute inset-0 opacity-[0.02]"
              style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 100 100'%3E%3Cg fill='%23000000' fill-opacity='0.02'%3E%3Cpath d='M0 0h100v100H0z'/%3E%3C/g%3E%3C/svg%3E")`,
                backgroundSize: '50px 50px'
              }}
            />

            {/* Paper Theme Background */}
            <div 
              className="absolute inset-0 opacity-20"
              style={{
                background: currentTheme.background,
                backgroundSize: currentTheme.backgroundSize
              }}
            />

            {/* Left Margin */}
            <div 
              className="absolute left-16 top-0 h-full opacity-40"
              style={{
                borderLeft: currentTheme.leftMargin,
              }}
            />

            {/* Ring Binding Holes */}
            <div className="absolute left-8 top-12 flex flex-col space-y-8">
              {[...Array(6)].map((_, i) => (
                <div 
                  key={i}
                  className="w-4 h-4 rounded-full border-2 border-gray-300"
                  style={{
                    background: 'radial-gradient(circle at 30% 30%, #ffffff, #f0f0f0)',
                    boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.2), 0 1px 0 rgba(255,255,255,0.8)'
                  }}
                />
              ))}
            </div>

            {/* Content Area */}
            <div className="relative pl-24 pr-12 py-12 min-h-[600px]">
              {/* Page Header */}
              <div className="mb-8">
                <h1 className="text-4xl font-bold text-gray-800 mb-2 font-handwriting leading-tight">
                  {page.title}
                </h1>
                {showMetadataState && (
                  <div className="flex items-center space-x-4 text-sm text-gray-500">
                    <span>{page.wordCount} words</span>
                    <span>•</span>
                    <span>Last edited {formatDate(page.updatedAt)}</span>
                    {page.isCompleted && (
                      <>
                        <span>•</span>
                        <Badge variant="secondary" className="bg-green-100 text-green-800">
                          Completed
                        </Badge>
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* Content */}
              <div 
                ref={contentRef}
                className="prose prose-lg max-w-none font-handwriting leading-relaxed text-gray-800"
                style={{
                  fontFamily: '"Caveat", "Patrick Hand", "Gloria Hallelujah", cursive',
                  fontSize: '1.2rem',
                  lineHeight: '1.8'
                }}
                dangerouslySetInnerHTML={{
                  __html: parseContent(page.content)
                }}
              />

              {/* Interactive Elements */}
              <div className="mt-8 flex items-center space-x-4">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsHighlighting(!isHighlighting)}
                  className={isHighlighting ? 'bg-yellow-100' : ''}
                >
                  <Star className="h-4 w-4 mr-2" />
                  Highlight
                </Button>
                
                <Button variant="outline" size="sm">
                  <MessageCircle className="h-4 w-4 mr-2" />
                  Comment
                </Button>
                
                <Button variant="outline" size="sm">
                  <Bookmark className="h-4 w-4 mr-2" />
                  Bookmark
                </Button>
                
                <Button variant="outline" size="sm">
                  <Share2 className="h-4 w-4 mr-2" />
                  Share
                </Button>
              </div>
            </div>

            {/* Page Corner Fold */}
            <div 
              className="absolute top-0 right-0 w-12 h-12 opacity-20"
              style={{
                background: 'linear-gradient(-45deg, transparent 45%, #d1d5db 50%, #9ca3af 100%)',
                clipPath: 'polygon(100% 0, 0 100%, 100% 100%)'
              }}
            />

            {/* Bottom Page Info */}
            {showMetadataState && (
              <div className="absolute bottom-4 left-24 right-12 flex justify-between items-center text-xs text-gray-400">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 rounded-full bg-current opacity-30" />
                  <span>Page {page.orderIndex + 1}</span>
                </div>
                <div>
                  Created {formatDate(page.createdAt)}
                </div>
              </div>
            )}
          </div>

          {/* Navigation */}
          <div className="absolute top-1/2 -translate-y-1/2 -left-6">
            <Button variant="outline" size="sm" className="rounded-full">
              <ChevronLeft className="h-4 w-4" />
            </Button>
          </div>
          
          <div className="absolute top-1/2 -translate-y-1/2 -right-6">
            <Button variant="outline" size="sm" className="rounded-full">
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Highlights Panel */}
        {highlights.length > 0 && (
          <Card className="mt-6 p-4">
            <h3 className="font-semibold mb-3">Your Highlights</h3>
            <div className="space-y-2">
              {highlights.map((highlight, index) => (
                <div key={index} className="bg-yellow-50 p-2 rounded border-l-4 border-yellow-400">
                  <p className="text-sm">{highlight}</p>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}

// Standalone Note Reader Page Component for testing
export function NoteReaderPage({ pageId }: { pageId: number }) {
  // This component would typically fetch real page data from the API
  // For demonstration, using a sample structure that matches the schema
  const samplePage: SelectNotePage = {
    id: pageId,
    sectionId: 1,
    title: "Photosynthesis Overview",
    content: {
      type: "markdown",
      text: `# Photosynthesis 🌿

Photosynthesis is the process by which green plants and some other organisms use sunlight to synthesize foods with the help of carbon dioxide and water.

## Key Components

* **Chloroplasts** - The cellular organelles where photosynthesis occurs
* **Chlorophyll** - The green pigment that captures light energy
* **Stomata** - Tiny pores in leaves that allow gas exchange

## The Process

### Light-Dependent Reactions
- Occur in the **thylakoid membranes**
- Produce ATP and NADPH
- Release oxygen as a byproduct

### Light-Independent Reactions (Calvin Cycle)
- Take place in the **stroma**
- Use ATP and NADPH to fix carbon dioxide
- Produce glucose

## Chemical Equation

\`6CO₂ + 6H₂O + light energy → C₆H₁₂O₆ + 6O₂\`

## Importance
Photosynthesis is **crucial** for life on Earth as it:
- Produces oxygen we breathe
- Forms the base of most food chains
- Removes carbon dioxide from the atmosphere

*Note: Remember to review the different types of photosynthesis (C3, C4, CAM) for the next lesson.*`
    },
    summary: "Overview of photosynthesis process including light-dependent and independent reactions",
    wordCount: 185,
    isCompleted: true,
    hasFlashcards: false,
    hasQuiz: false,
    orderIndex: 0,
    lastOpened: null,
    createdAt: new Date(Date.now() - 86400000),
    updatedAt: new Date()
  };

  return <NoteReader page={samplePage} />;
}