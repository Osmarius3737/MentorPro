import React, { useRef, useEffect, useState } from 'react';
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

interface MentorNotesCanvasSimpleProps {
  noteId: string;
  initialCanvasData?: any;
  onSave?: (canvasData: any) => void;
  onAISuggestion?: (selectedText: string) => void;
  readOnly?: boolean;
}

const MentorNotesCanvasSimple: React.FC<MentorNotesCanvasSimpleProps> = ({
  noteId,
  initialCanvasData,
  onSave,
  onAISuggestion,
  readOnly = false
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [context, setContext] = useState<CanvasRenderingContext2D | null>(null);
  const [tool, setTool] = useState<string>('pen');
  const [brushSize, setBrushSize] = useState(5);
  const [brushColor, setBrushColor] = useState('#000000');
  const [isDrawing, setIsDrawing] = useState(false);
  const [lastX, setLastX] = useState(0);
  const [lastY, setLastY] = useState(0);
  const [aiSuggestionText, setAiSuggestionText] = useState('');
  const [showAiDialog, setShowAiDialog] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      setContext(ctx);
      
      // Set canvas size
      canvas.width = 800;
      canvas.height = 600;
      
      // Set canvas background to white
      if (ctx) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
    }
  }, []);

  const startDrawing = (e: React.MouseEvent) => {
    if (readOnly || !context) return;
    
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    setIsDrawing(true);
    setLastX(x);
    setLastY(y);
    
    if (tool === 'pen') {
      context.beginPath();
      context.moveTo(x, y);
    }
  };

  const draw = (e: React.MouseEvent) => {
    if (!isDrawing || !context) return;
    
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    if (tool === 'pen') {
      context.strokeStyle = brushColor;
      context.lineWidth = brushSize;
      context.lineCap = 'round';
      context.lineTo(x, y);
      context.stroke();
    } else if (tool === 'eraser') {
      context.clearRect(x - brushSize / 2, y - brushSize / 2, brushSize, brushSize);
    }
    
    setLastX(x);
    setLastY(y);
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    if (context && canvasRef.current) {
      context.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }
  };

  const saveCanvas = () => {
    if (canvasRef.current) {
      const dataURL = canvasRef.current.toDataURL();
      const canvasData = {
        dataURL,
        timestamp: new Date().toISOString(),
        tool,
        brushSize,
        brushColor
      };
      onSave?.(canvasData);
      toast({
        title: "Canvas zapisane",
        description: "Twoja notatka została zapisana pomyślnie."
      });
    }
  };

  const downloadCanvas = () => {
    if (canvasRef.current) {
      const link = document.createElement('a');
      link.download = `mentor-note-${noteId}.png`;
      link.href = canvasRef.current.toDataURL();
      link.click();
    }
  };

  const handleAISuggestion = () => {
    if (aiSuggestionText.trim()) {
      onAISuggestion?.(aiSuggestionText);
      setShowAiDialog(false);
      setAiSuggestionText('');
    }
  };

  const addText = () => {
    if (context && canvasRef.current) {
      const text = prompt('Wprowadź tekst:');
      if (text) {
        context.fillStyle = brushColor;
        context.font = `${brushSize * 3}px Arial`;
        context.fillText(text, 50, 50);
      }
    }
  };

  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* Header */}
      <div className="flex items-center justify-between p-4 bg-white border-b">
        <h3 className="text-lg font-semibold">Mentor Notes Canvas</h3>
        <div className="flex items-center space-x-2">
          <Badge variant="secondary">ID: {noteId}</Badge>
          {readOnly && <Badge variant="destructive">Tylko do odczytu</Badge>}
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex items-center p-4 bg-white border-b space-x-4">
        <div className="flex items-center space-x-2">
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
            variant="outline"
            size="sm"
            onClick={addText}
            disabled={readOnly}
          >
            <Type className="w-4 h-4" />
          </Button>
        </div>

        <div className="flex items-center space-x-2">
          <Label htmlFor="brush-size" className="text-sm">Rozmiar:</Label>
          <Slider
            id="brush-size"
            min={1}
            max={50}
            step={1}
            value={[brushSize]}
            onValueChange={(value) => setBrushSize(value[0])}
            className="w-20"
            disabled={readOnly}
          />
          <span className="text-sm w-8">{brushSize}</span>
        </div>

        <div className="flex items-center space-x-2">
          <Label htmlFor="brush-color" className="text-sm">Kolor:</Label>
          <Input
            id="brush-color"
            type="color"
            value={brushColor}
            onChange={(e) => setBrushColor(e.target.value)}
            className="w-12 h-8"
            disabled={readOnly}
          />
        </div>

        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={clearCanvas}
            disabled={readOnly}
          >
            <Trash2 className="w-4 h-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={saveCanvas}
            disabled={readOnly}
          >
            <Save className="w-4 h-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={downloadCanvas}
          >
            <Download className="w-4 h-4" />
          </Button>
        </div>

        {/* AI Suggestion Dialog */}
        <Dialog open={showAiDialog} onOpenChange={setShowAiDialog}>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm">
              <Lightbulb className="w-4 h-4 mr-2" />
              AI Asystent
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>AI Asystent</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="ai-text">Opisz co chcesz wygenerować:</Label>
                <Textarea
                  id="ai-text"
                  placeholder="Np. Utwórz diagram procesu, dodaj notatki o..."
                  value={aiSuggestionText}
                  onChange={(e) => setAiSuggestionText(e.target.value)}
                  className="mt-2"
                />
              </div>
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setShowAiDialog(false)}>
                  Anuluj
                </Button>
                <Button onClick={handleAISuggestion}>
                  Wygeneruj
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Canvas Area */}
      <div className="flex-1 p-4">
        <Card className="h-full">
          <CardContent className="p-4 h-full">
            <div className="flex justify-center items-center h-full">
              <canvas
                ref={canvasRef}
                onMouseDown={startDrawing}
                onMouseMove={draw}
                onMouseUp={stopDrawing}
                onMouseLeave={stopDrawing}
                className="border border-gray-300 rounded-lg bg-white cursor-crosshair"
                style={{ maxWidth: '100%', maxHeight: '100%' }}
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Status Bar */}
      <div className="flex items-center justify-between p-2 bg-gray-100 border-t text-sm text-gray-600">
        <div className="flex items-center space-x-4">
          <span>Narzędzie: {tool === 'pen' ? 'Pióro' : tool === 'eraser' ? 'Gumka' : 'Nieznane'}</span>
          <span>Rozmiar: {brushSize}px</span>
          <span>Kolor: {brushColor}</span>
        </div>
        <div className="flex items-center space-x-2">
          <span>Canvas: 800x600</span>
          <span>Ostatnie zapisanie: {new Date().toLocaleTimeString()}</span>
        </div>
      </div>
    </div>
  );
};

export default MentorNotesCanvasSimple;