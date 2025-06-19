import React, { useState, useRef } from 'react';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { 
  Plus, 
  Trash, 
  Edit, 
  FileText, 
  HelpCircle, 
  CreditCard, 
  Video, 
  Mic, 
  Image,
  Sparkles,
  GripVertical 
} from 'lucide-react';

interface ContentBlock {
  id: string;
  type: 'text' | 'quiz' | 'flashcard' | 'video' | 'audio' | 'image';
  content: any;
  order: number;
}

interface BlockBasedEditorProps {
  blocks: ContentBlock[];
  onBlocksChange: (blocks: ContentBlock[]) => void;
  showAISuggestions?: boolean;
}

const BlockBasedEditor: React.FC<BlockBasedEditorProps> = ({
  blocks,
  onBlocksChange,
  showAISuggestions = true
}) => {
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [isAddingBlock, setIsAddingBlock] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const blockTypes = [
    { type: 'text', icon: FileText, label: 'Tekst', color: 'bg-blue-50 border-blue-200' },
    { type: 'quiz', icon: HelpCircle, label: 'Quiz', color: 'bg-green-50 border-green-200' },
    { type: 'flashcard', icon: CreditCard, label: 'Fiszka', color: 'bg-purple-50 border-purple-200' },
    { type: 'video', icon: Video, label: 'Film', color: 'bg-red-50 border-red-200' },
    { type: 'audio', icon: Mic, label: 'Nagranie', color: 'bg-yellow-50 border-yellow-200' },
    { type: 'image', icon: Image, label: 'Obraz', color: 'bg-gray-50 border-gray-200' },
  ];

  const handleDragEnd = (result: any) => {
    if (!result.destination) return;
    
    const items = Array.from(blocks);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);
    
    const reorderedBlocks = items.map((item, index) => ({
      ...item,
      order: index
    }));
    
    onBlocksChange(reorderedBlocks);
  };

  const addBlock = (type: string) => {
    const newBlock: ContentBlock = {
      id: `block-${Date.now()}`,
      type: type as ContentBlock['type'],
      content: getDefaultContent(type),
      order: blocks.length
    };
    
    onBlocksChange([...blocks, newBlock]);
    setIsAddingBlock(false);
    setSelectedBlockId(newBlock.id);
  };

  const getDefaultContent = (type: string) => {
    switch (type) {
      case 'text':
        return { html: '<p>Wpisz treść lekcji...</p>' };
      case 'quiz':
        return { 
          question: 'Pytanie quizu',
          options: ['Opcja A', 'Opcja B', 'Opcja C', 'Opcja D'],
          correctAnswer: 0,
          explanation: 'Wyjaśnienie poprawnej odpowiedzi'
        };
      case 'flashcard':
        return { 
          front: 'Przód fiszki',
          back: 'Tył fiszki',
          difficulty: 1
        };
      case 'video':
        return { url: '', title: 'Tytuł filmu', description: '' };
      case 'audio':
        return { url: '', title: 'Tytuł nagrania', transcript: '' };
      case 'image':
        return { url: '', alt: 'Opis obrazu', caption: '' };
      default:
        return {};
    }
  };

  const updateBlock = (blockId: string, newContent: any) => {
    const updatedBlocks = blocks.map(block =>
      block.id === blockId ? { ...block, content: newContent } : block
    );
    onBlocksChange(updatedBlocks);
  };

  const deleteBlock = (blockId: string) => {
    const filteredBlocks = blocks.filter(block => block.id !== blockId);
    const reorderedBlocks = filteredBlocks.map((block, index) => ({
      ...block,
      order: index
    }));
    onBlocksChange(reorderedBlocks);
    setSelectedBlockId(null);
  };

  const renderBlockContent = (block: ContentBlock) => {
    switch (block.type) {
      case 'text':
        return (
          <div className="space-y-2">
            <Textarea
              value={block.content.html}
              onChange={(e) => updateBlock(block.id, { ...block.content, html: e.target.value })}
              placeholder="Wpisz treść lekcji..."
              className="min-h-[100px]"
            />
          </div>
        );
      
      case 'quiz':
        return (
          <div className="space-y-4">
            <Input
              value={block.content.question}
              onChange={(e) => updateBlock(block.id, { ...block.content, question: e.target.value })}
              placeholder="Pytanie quizu"
            />
            {block.content.options.map((option: string, index: number) => (
              <div key={index} className="flex items-center space-x-2">
                <Input
                  value={option}
                  onChange={(e) => {
                    const newOptions = [...block.content.options];
                    newOptions[index] = e.target.value;
                    updateBlock(block.id, { ...block.content, options: newOptions });
                  }}
                  placeholder={`Opcja ${String.fromCharCode(65 + index)}`}
                />
                <Badge variant={block.content.correctAnswer === index ? "default" : "secondary"}>
                  {block.content.correctAnswer === index ? 'Poprawna' : 'Błędna'}
                </Badge>
              </div>
            ))}
            <Textarea
              value={block.content.explanation}
              onChange={(e) => updateBlock(block.id, { ...block.content, explanation: e.target.value })}
              placeholder="Wyjaśnienie poprawnej odpowiedzi"
            />
          </div>
        );
      
      case 'flashcard':
        return (
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Przód fiszki</label>
              <Textarea
                value={block.content.front}
                onChange={(e) => updateBlock(block.id, { ...block.content, front: e.target.value })}
                placeholder="Przód fiszki"
              />
            </div>
            <div>
              <label className="text-sm font-medium">Tył fiszki</label>
              <Textarea
                value={block.content.back}
                onChange={(e) => updateBlock(block.id, { ...block.content, back: e.target.value })}
                placeholder="Tył fiszki"
              />
            </div>
          </div>
        );
      
      case 'video':
        return (
          <div className="space-y-4">
            <Input
              value={block.content.url}
              onChange={(e) => updateBlock(block.id, { ...block.content, url: e.target.value })}
              placeholder="URL filmu (YouTube, Vimeo, etc.)"
            />
            <Input
              value={block.content.title}
              onChange={(e) => updateBlock(block.id, { ...block.content, title: e.target.value })}
              placeholder="Tytuł filmu"
            />
            <Textarea
              value={block.content.description}
              onChange={(e) => updateBlock(block.id, { ...block.content, description: e.target.value })}
              placeholder="Opis filmu"
            />
          </div>
        );
      
      case 'audio':
        return (
          <div className="space-y-4">
            <div>
              <Button
                onClick={() => fileInputRef.current?.click()}
                variant="outline"
                className="w-full"
              >
                <Mic className="h-4 w-4 mr-2" />
                Wybierz plik audio
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept="audio/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    // TODO: Handle file upload
                    updateBlock(block.id, { ...block.content, url: 'uploaded-audio-url' });
                  }
                }}
              />
            </div>
            <Input
              value={block.content.title}
              onChange={(e) => updateBlock(block.id, { ...block.content, title: e.target.value })}
              placeholder="Tytuł nagrania"
            />
            <Textarea
              value={block.content.transcript}
              onChange={(e) => updateBlock(block.id, { ...block.content, transcript: e.target.value })}
              placeholder="Transkrypcja nagrania (opcjonalne)"
            />
          </div>
        );
      
      default:
        return <div>Nieznany typ bloku</div>;
    }
  };

  const getAISuggestions = (blockType: string, content: string) => {
    const suggestions = [
      'Dodaj quiz do tego tekstu',
      'Utwórz fiszki z kluczowych pojęć',
      'Dodaj przykład praktyczny',
      'Wygeneruj ćwiczenie',
    ];
    return suggestions;
  };

  return (
    <div className="space-y-6">
      {/* Block Editor */}
      <DragDropContext onDragEnd={handleDragEnd}>
        <Droppable droppableId="blocks">
          {(provided) => (
            <div
              {...provided.droppableProps}
              ref={provided.innerRef}
              className="space-y-4"
            >
              {blocks.map((block, index) => (
                <Draggable key={block.id} draggableId={block.id} index={index}>
                  {(provided) => (
                    <Card
                      ref={provided.innerRef}
                      {...provided.draggableProps}
                      className={`transition-all duration-200 ${
                        selectedBlockId === block.id ? 'ring-2 ring-blue-500' : ''
                      }`}
                    >
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <div {...provided.dragHandleProps}>
                              <GripVertical className="h-4 w-4 text-gray-400 cursor-move" />
                            </div>
                            {React.createElement(
                              blockTypes.find(t => t.type === block.type)?.icon || FileText,
                              { className: "h-4 w-4" }
                            )}
                            <CardTitle className="text-sm">
                              {blockTypes.find(t => t.type === block.type)?.label || 'Blok'}
                            </CardTitle>
                          </div>
                          <div className="flex items-center space-x-2">
                            {showAISuggestions && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  // TODO: Show AI suggestions
                                }}
                              >
                                <Sparkles className="h-4 w-4" />
                              </Button>
                            )}
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => deleteBlock(block.id)}
                            >
                              <Trash className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div onClick={() => setSelectedBlockId(block.id)}>
                          {renderBlockContent(block)}
                        </div>
                        
                        {/* AI Suggestions */}
                        {showAISuggestions && selectedBlockId === block.id && (
                          <div className="mt-4 p-3 border rounded-lg bg-yellow-50">
                            <div className="flex items-center space-x-2 mb-2">
                              <Sparkles className="h-4 w-4 text-yellow-600" />
                              <span className="text-sm font-medium text-yellow-800">Sugestie AI</span>
                            </div>
                            <div className="space-y-1">
                              {getAISuggestions(block.type, JSON.stringify(block.content)).map((suggestion, idx) => (
                                <Button
                                  key={idx}
                                  variant="ghost"
                                  size="sm"
                                  className="text-xs text-yellow-700 hover:bg-yellow-100"
                                  onClick={() => {
                                    // TODO: Apply AI suggestion
                                  }}
                                >
                                  {suggestion}
                                </Button>
                              ))}
                            </div>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  )}
                </Draggable>
              ))}
              {provided.placeholder}
            </div>
          )}
        </Droppable>
      </DragDropContext>

      {/* Add Block Menu */}
      {isAddingBlock ? (
        <Card className="border-2 border-dashed border-gray-300">
          <CardContent className="p-6">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {blockTypes.map((blockType) => (
                <Button
                  key={blockType.type}
                  variant="outline"
                  className={`h-24 flex-col space-y-2 ${blockType.color}`}
                  onClick={() => addBlock(blockType.type)}
                >
                  <blockType.icon className="h-6 w-6" />
                  <span className="text-sm">{blockType.label}</span>
                </Button>
              ))}
            </div>
            <div className="mt-4 flex justify-center">
              <Button variant="ghost" onClick={() => setIsAddingBlock(false)}>
                Anuluj
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="flex justify-center">
          <Button
            onClick={() => setIsAddingBlock(true)}
            variant="outline"
            className="border-2 border-dashed border-gray-300 hover:border-gray-400"
          >
            <Plus className="h-4 w-4 mr-2" />
            Dodaj blok
          </Button>
        </div>
      )}
    </div>
  );
};

export default BlockBasedEditor;