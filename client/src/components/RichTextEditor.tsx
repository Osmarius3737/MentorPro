import React, { useState, useEffect } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Eye, Edit3 } from 'lucide-react';

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

const RichTextEditor: React.FC<RichTextEditorProps> = ({
  value,
  onChange,
  placeholder = "Start typing...",
  className = ""
}) => {
  const [isPreview, setIsPreview] = useState(false);

  // Auto-switch to preview mode when HTML content is detected
  useEffect(() => {
    const hasHtmlTags = /<[^>]*>/g.test(value);
    if (hasHtmlTags && value.trim().length > 0) {
      setIsPreview(true);
    }
  }, [value]);

  return (
    <div className={`border rounded-lg ${className}`}>
      <div className="flex items-center justify-between p-2 border-b bg-gray-50">
        <div className="flex gap-2">
          <Button
            type="button"
            variant={!isPreview ? "default" : "outline"}
            size="sm"
            onClick={() => setIsPreview(false)}
            className="flex items-center gap-1"
          >
            <Edit3 className="h-3 w-3" />
            Edit
          </Button>
          <Button
            type="button"
            variant={isPreview ? "default" : "outline"}
            size="sm"
            onClick={() => setIsPreview(true)}
            className="flex items-center gap-1"
          >
            <Eye className="h-3 w-3" />
            Preview
          </Button>
        </div>
      </div>
      
      {isPreview ? (
        <div 
          className="min-h-[200px] p-4 prose prose-sm max-w-none"
          dangerouslySetInnerHTML={{ __html: value }}
        />
      ) : (
        <Textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="min-h-[200px] border-0 focus:ring-0"
          rows={8}
        />
      )}
    </div>
  );
};

export default RichTextEditor;