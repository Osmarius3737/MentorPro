import React, { useRef, useEffect, useState } from 'react';
import { fabric } from 'fabric';
import { 
  Pen, 
  Eraser, 
  Type, 
  Image, 
  Square, 
  Circle, 
  Trash2, 
  Save, 
  Download,
  Palette,
  Undo,
  Redo,
  ZoomIn,
  ZoomOut,
  Move,
  Lightbulb,
  FileText,
  Users,
  Settings
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface MentorNotesCanvasProps {
  noteId: string;
  initialCanvasData?: any;
  onSave?: (canvasData: any) => void;
  onAISuggestion?: (selectedText: string) => void;
  readOnly?: boolean;
}

const MentorNotesCanvas: React.FC<MentorNotesCanvasProps> = ({
  noteId,
  initialCanvasData,
  onSave,
  onAISuggestion,
  readOnly = false
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [canvas, setCanvas] = useState<fabric.Canvas | null>(null);
  const [tool, setTool] = useState<string>('pen');
  const [brushSize, setBrushSize] = useState(5);
  const [color, setColor] = useState('#000000');
  const [isDrawing, setIsDrawing] = useState(false);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [showAIPanel, setShowAIPanel] = useState(false);
  const [selectedText, setSelectedText] = useState('');
  const [aiPrompt, setAIPrompt] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [zoom, setZoom] = useState(1);
  const [isTextMode, setIsTextMode] = useState(false);
  const { toast } = useToast();

  // Inicjalizacja Canvas
  useEffect(() => {
    if (!canvasRef.current) return;

    const fabricCanvas = new fabric.Canvas(canvasRef.current, {
      width: 800,
      height: 600,
      backgroundColor: '#ffffff',
      selection: !readOnly,
      renderOnAddRemove: false,
      skipOffscreen: true,
      preserveObjectStacking: true,
    });

    // Konfiguracja dla różnych narzędzi
    fabricCanvas.freeDrawingBrush = new fabric.PencilBrush(fabricCanvas);
    fabricCanvas.freeDrawingBrush.color = color;
    fabricCanvas.freeDrawingBrush.width = brushSize;

    // Event listeners
    fabricCanvas.on('path:created', handlePathCreated);
    fabricCanvas.on('object:added', handleObjectAdded);
    fabricCanvas.on('selection:created', handleSelectionCreated);
    fabricCanvas.on('text:changed', handleTextChanged);
    
    setCanvas(fabricCanvas);
    
    // Wczytaj dane jeśli są dostępne
    if (initialCanvasData) {
      try {
        fabricCanvas.loadFromJSON(initialCanvasData, () => {
          fabricCanvas.renderAll();
        });
      } catch (error) {
        console.error('Error loading canvas data:', error);
      }
    }

    return () => {
      fabricCanvas.dispose();
    };
  }, [noteId, initialCanvasData]);

  // Aktualizuj konfigurację narzędzi
  useEffect(() => {
    if (!canvas) return;

    switch (tool) {
      case 'pen':
        canvas.isDrawingMode = !readOnly;
        canvas.freeDrawingBrush.color = color;
        canvas.freeDrawingBrush.width = brushSize;
        break;
      case 'eraser':
        canvas.isDrawingMode = !readOnly;
        canvas.freeDrawingBrush = new fabric.EraserBrush(canvas);
        canvas.freeDrawingBrush.width = brushSize;
        break;
      case 'select':
        canvas.isDrawingMode = false;
        canvas.selection = !readOnly;
        break;
      case 'text':
        canvas.isDrawingMode = false;
        setIsTextMode(true);
        break;
      default:
        canvas.isDrawingMode = false;
        canvas.selection = !readOnly;
    }
  }, [tool, color, brushSize, canvas, readOnly]);

  const handlePathCreated = (e: any) => {
    saveToHistory();
  };

  const handleObjectAdded = (e: any) => {
    if (e.target && e.target.type === 'path') {
      saveToHistory();
    }
  };

  const handleSelectionCreated = (e: any) => {
    if (e.selected && e.selected.length > 0) {
      const selected = e.selected[0];
      if (selected.type === 'text' || selected.type === 'i-text') {
        setSelectedText(selected.text);
      }
    }
  };

  const handleTextChanged = (e: any) => {
    if (e.target && e.target.text) {
      setSelectedText(e.target.text);
    }
  };

  const saveToHistory = () => {
    if (!canvas) return;
    
    const canvasData = JSON.stringify(canvas.toJSON());
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(canvasData);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  };

  const handleUndo = () => {
    if (historyIndex > 0 && canvas) {
      const newIndex = historyIndex - 1;
      const canvasData = history[newIndex];
      canvas.loadFromJSON(canvasData, () => {
        canvas.renderAll();
        setHistoryIndex(newIndex);
      });
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1 && canvas) {
      const newIndex = historyIndex + 1;
      const canvasData = history[newIndex];
      canvas.loadFromJSON(canvasData, () => {
        canvas.renderAll();
        setHistoryIndex(newIndex);
      });
    }
  };

  const handleCanvasClick = (e: any) => {
    if (isTextMode && !readOnly) {
      const pointer = canvas?.getPointer(e.e);
      if (pointer) {
        const text = new fabric.IText('Kliknij aby edytować', {
          left: pointer.x,
          top: pointer.y,
          fontSize: 16,
          fill: color,
          fontFamily: 'Arial',
          editable: true
        });
        
        canvas?.add(text);
        canvas?.setActiveObject(text);
        text.enterEditing();
        setIsTextMode(false);
        setTool('select');
      }
    }
  };

  const handleAddShape = (shapeType: string) => {
    if (!canvas || readOnly) return;

    let shape;
    switch (shapeType) {
      case 'rectangle':
        shape = new fabric.Rect({
          left: 100,
          top: 100,
          width: 100,
          height: 80,
          fill: 'transparent',
          stroke: color,
          strokeWidth: 2
        });
        break;
      case 'circle':
        shape = new fabric.Circle({
          left: 100,
          top: 100,
          radius: 50,
          fill: 'transparent',
          stroke: color,
          strokeWidth: 2
        });
        break;
    }

    if (shape) {
      canvas.add(shape);
      canvas.setActiveObject(shape);
      saveToHistory();
    }
  };

  const handleSave = () => {
    if (!canvas) return;
    
    const canvasData = canvas.toJSON();
    if (onSave) {
      onSave(canvasData);
    }
    
    toast({
      title: "Zapisano",
      description: "Notatka została zapisana pomyślnie",
    });
  };

  const handleExport = () => {
    if (!canvas) return;
    
    const dataURL = canvas.toDataURL({
      format: 'png',
      quality: 1,
      multiplier: 2
    });
    
    const link = document.createElement('a');
    link.download = `nota_${noteId}.png`;
    link.href = dataURL;
    link.click();
  };

  const handleClear = () => {
    if (!canvas || readOnly) return;
    
    canvas.clear();
    canvas.backgroundColor = '#ffffff';
    canvas.renderAll();
    saveToHistory();
  };

  const handleZoomIn = () => {
    if (!canvas) return;
    const newZoom = Math.min(zoom * 1.1, 3);
    canvas.setZoom(newZoom);
    setZoom(newZoom);
  };

  const handleZoomOut = () => {
    if (!canvas) return;
    const newZoom = Math.max(zoom / 1.1, 0.3);
    canvas.setZoom(newZoom);
    setZoom(newZoom);
  };

  const handleAISuggestion = () => {
    if (!selectedText || !onAISuggestion) return;
    
    onAISuggestion(selectedText);
    setShowAIPanel(false);
  };

  const colors = [
    '#000000', '#FF0000', '#00FF00', '#0000FF', '#FFFF00', 
    '#FF00FF', '#00FFFF', '#800000', '#008000', '#000080',
    '#808000', '#800080', '#008080', '#C0C0C0', '#808080',
    '#9999FF', '#993366', '#FFFFCC', '#CCFFFF', '#660066'
  ];

  useEffect(() => {
    if (canvas) {
      canvas.on('mouse:down', handleCanvasClick);
      return () => {
        canvas.off('mouse:down', handleCanvasClick);
      };
    }
  }, [canvas, isTextMode]);

  return (
    <div className="w-full h-full flex flex-col bg-gray-50">
      {/* Toolbar */}
      <div className="flex items-center gap-2 p-4 bg-white border-b border-gray-200 flex-wrap">
        {/* Drawing Tools */}
        <div className="flex items-center gap-1 border-r border-gray-200 pr-2">
          <Button
            variant={tool === 'pen' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setTool('pen')}
            disabled={readOnly}
          >
            <Pen className="w-4 h-4" />
          </Button>
          <Button
            variant={tool === 'eraser' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setTool('eraser')}
            disabled={readOnly}
          >
            <Eraser className="w-4 h-4" />
          </Button>
          <Button
            variant={tool === 'text' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setTool('text')}
            disabled={readOnly}
          >
            <Type className="w-4 h-4" />
          </Button>
          <Button
            variant={tool === 'select' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setTool('select')}
            disabled={readOnly}
          >
            <Move className="w-4 h-4" />
          </Button>
        </div>

        {/* Shapes */}
        <div className="flex items-center gap-1 border-r border-gray-200 pr-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleAddShape('rectangle')}
            disabled={readOnly}
          >
            <Square className="w-4 h-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleAddShape('circle')}
            disabled={readOnly}
          >
            <Circle className="w-4 h-4" />
          </Button>
        </div>

        {/* Brush Size */}
        <div className="flex items-center gap-2 border-r border-gray-200 pr-2">
          <Label className="text-sm">Rozmiar:</Label>
          <Slider
            value={[brushSize]}
            onValueChange={([value]) => setBrushSize(value)}
            max={50}
            min={1}
            step={1}
            className="w-20"
            disabled={readOnly}
          />
          <span className="text-sm text-gray-600">{brushSize}px</span>
        </div>

        {/* Color Picker */}
        <div className="flex items-center gap-1 border-r border-gray-200 pr-2">
          <Dialog open={showColorPicker} onOpenChange={setShowColorPicker}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm" disabled={readOnly}>
                <div 
                  className="w-4 h-4 rounded border"
                  style={{ backgroundColor: color }}
                />
                <Palette className="w-4 h-4 ml-1" />
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Wybierz kolor</DialogTitle>
              </DialogHeader>
              <div className="grid grid-cols-10 gap-2 p-4">
                {colors.map((c) => (
                  <button
                    key={c}
                    className={cn(
                      "w-8 h-8 rounded border-2 hover:scale-110 transition-transform",
                      color === c ? "border-gray-800" : "border-gray-300"
                    )}
                    style={{ backgroundColor: c }}
                    onClick={() => {
                      setColor(c);
                      setShowColorPicker(false);
                    }}
                  />
                ))}
              </div>
              <div className="flex items-center gap-2 p-4 border-t">
                <Label>Własny kolor:</Label>
                <Input
                  type="color"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className="w-16 h-8"
                />
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* History */}
        <div className="flex items-center gap-1 border-r border-gray-200 pr-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleUndo}
            disabled={historyIndex <= 0 || readOnly}
          >
            <Undo className="w-4 h-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleRedo}
            disabled={historyIndex >= history.length - 1 || readOnly}
          >
            <Redo className="w-4 h-4" />
          </Button>
        </div>

        {/* Zoom */}
        <div className="flex items-center gap-1 border-r border-gray-200 pr-2">
          <Button variant="outline" size="sm" onClick={handleZoomOut}>
            <ZoomOut className="w-4 h-4" />
          </Button>
          <span className="text-sm text-gray-600 min-w-[50px] text-center">
            {Math.round(zoom * 100)}%
          </span>
          <Button variant="outline" size="sm" onClick={handleZoomIn}>
            <ZoomIn className="w-4 h-4" />
          </Button>
        </div>

        {/* AI Suggestions */}
        {!readOnly && (
          <Dialog open={showAIPanel} onOpenChange={setShowAIPanel}>
            <DialogTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="bg-blue-50 hover:bg-blue-100 text-blue-700"
                disabled={!selectedText}
              >
                <Lightbulb className="w-4 h-4 mr-1" />
                AI Sugestie
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>AI Sugestie</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label>Zaznaczony tekst:</Label>
                  <div className="p-2 bg-gray-100 rounded text-sm">
                    {selectedText || 'Brak zaznaczonego tekstu'}
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    onClick={() => handleAISuggestion()}
                    disabled={!selectedText}
                    className="flex-1"
                  >
                    Generuj fiszki
                  </Button>
                  <Button
                    onClick={() => handleAISuggestion()}
                    disabled={!selectedText}
                    variant="outline"
                    className="flex-1"
                  >
                    Stwórz quiz
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        )}

        {/* Actions */}
        <div className="flex items-center gap-1 ml-auto">
          <Button variant="outline" size="sm" onClick={handleClear} disabled={readOnly}>
            <Trash2 className="w-4 h-4" />
          </Button>
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4" />
          </Button>
          {!readOnly && (
            <Button size="sm" onClick={handleSave} className="bg-blue-600 hover:bg-blue-700">
              <Save className="w-4 h-4 mr-1" />
              Zapisz
            </Button>
          )}
        </div>
      </div>

      {/* Canvas Container */}
      <div className="flex-1 flex justify-center items-center p-4">
        <div className="bg-white rounded-lg shadow-lg border border-gray-200 overflow-hidden">
          <canvas
            ref={canvasRef}
            className="border border-gray-300"
            style={{ cursor: tool === 'pen' ? 'crosshair' : 'default' }}
          />
        </div>
      </div>

      {/* Status Bar */}
      <div className="bg-white border-t border-gray-200 px-4 py-2 flex items-center justify-between text-sm text-gray-600">
        <div className="flex items-center gap-4">
          <Badge variant="outline">Narzędzie: {tool}</Badge>
          <Badge variant="outline">Zoom: {Math.round(zoom * 100)}%</Badge>
          {canvas && (
            <Badge variant="outline">
              Obiekty: {canvas.getObjects().length}
            </Badge>
          )}
        </div>
        <div className="flex items-center gap-2">
          {readOnly && (
            <Badge variant="secondary">Tryb tylko do odczytu</Badge>
          )}
          <span>Notatka: {noteId}</span>
        </div>
      </div>
    </div>
  );
};

export default MentorNotesCanvas;