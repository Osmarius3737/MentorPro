
import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Lock, Play, Clock } from 'lucide-react';
import { Lesson } from '@/types';

interface LessonPreviewModalProps {
  lesson: Lesson | null;
  isOpen: boolean;
  isPreview: boolean;
  onClose: () => void;
  onEnroll: () => void;
}

const LessonPreviewModal: React.FC<LessonPreviewModalProps> = ({
  lesson,
  isOpen,
  isPreview,
  onClose,
  onEnroll
}) => {
  if (!lesson) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {isPreview ? <Play className="h-5 w-5 text-blue-500" /> : <Lock className="h-5 w-5 text-gray-400" />}
            {lesson.title}
          </DialogTitle>
          <DialogDescription>
            {isPreview ? 'Preview Content' : 'Full lesson available after enrollment'}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {isPreview ? (
            <div className="space-y-4">
              {/* Preview Content */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant="secondary">Preview</Badge>
                  <span className="text-sm text-blue-700">Limited content shown</span>
                </div>
                
                {/* Render lesson content preview */}
                <div className="prose prose-sm max-w-none">
                  {lesson.content && typeof lesson.content === 'object' && 'blocks' in lesson.content ? (
                    <div>
                      {/* Show first block or summary */}
                      <p>This lesson covers important concepts that will help you understand...</p>
                      <div className="mt-4 p-3 bg-gray-100 rounded text-center">
                        <Lock className="h-8 w-8 mx-auto text-gray-400 mb-2" />
                        <p className="text-sm text-gray-600">
                          Enroll to see the complete lesson content
                        </p>
                      </div>
                    </div>
                  ) : (
                    <p className="text-gray-600">Lesson preview will be available soon.</p>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <Clock className="h-4 w-4" />
                  Estimated: 5-10 minutes
                </div>
                <Button onClick={onEnroll} className="bg-blue-500 hover:bg-blue-600">
                  Enroll to Continue
                </Button>
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <Lock className="h-16 w-16 mx-auto text-gray-300 mb-4" />
              <h3 className="text-lg font-semibold mb-2">Lesson Locked</h3>
              <p className="text-gray-600 mb-6">
                This lesson is part of the full course. Enroll to get access to all lessons.
              </p>
              <Button onClick={onEnroll} size="lg">
                Enroll Now
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default LessonPreviewModal;
