import React, { useState, useEffect } from 'react';
import { useRoute, useLocation } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Play, CheckCircle, Lock, Atom, FlaskConical, Microscope, Target } from 'lucide-react';

interface Lesson {
  id: number;
  title: string;
  courseId: number;
  lessonOrder: number;
  content: any;
  icon?: string;
}

interface Course {
  id: number;
  title: string;
  description: string;
  categoryId: number;
  lessonTheme?: string;
}

interface ContentBlock {
  id: string;
  type: 'text' | 'image' | 'video' | 'quiz' | 'flashcards';
  content: any;
  order: number;
}

interface MoleculeNodeProps {
  block: ContentBlock;
  position: number;
  totalBlocks: number;
  onClick: () => void;
  isCompleted?: boolean;
  isLocked?: boolean;
}

const moleculeColors = {
  text: 'from-blue-400 to-blue-600',
  image: 'from-green-400 to-green-600',
  video: 'from-purple-400 to-purple-600',
  quiz: 'from-yellow-400 to-yellow-600',
  flashcards: 'from-red-400 to-red-600'
};

const MoleculeNode = ({ block, position, totalBlocks, onClick, isCompleted = false, isLocked = false }: MoleculeNodeProps) => {
  const radius = 100 + (position * 40);
  const angle = (position / totalBlocks) * 360;
  const x = Math.cos((angle - 90) * Math.PI / 180) * radius;
  const y = Math.sin((angle - 90) * Math.PI / 180) * radius;
  
  return (
    <motion.div
      className="absolute"
      style={{
        left: `calc(50% + ${x}px)`,
        top: `calc(50% + ${y}px)`,
        transform: 'translate(-50%, -50%)'
      }}
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ delay: position * 0.2 }}
    >
      {/* Orbital path */}
      <motion.div
        className="absolute border border-emerald-300/20 rounded-full pointer-events-none"
        style={{
          width: radius * 2,
          height: radius * 2,
          left: `calc(-50% - ${radius - 25}px)`,
          top: `calc(-50% - ${radius - 25}px)`,
        }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: position * 0.2 + 0.5 }}
      />
      
      {/* Molecule */}
      <motion.div
        className={`relative w-12 h-12 rounded-full bg-gradient-to-br ${moleculeColors[block.type]} cursor-pointer shadow-lg border-2 border-white/30`}
        onClick={onClick}
        whileHover={{ 
          scale: 1.2, 
          boxShadow: '0 0 25px rgba(34, 197, 94, 0.8)',
          rotate: 360 
        }}
        whileTap={{ scale: 0.9 }}
        animate={{ 
          rotate: [0, 360],
          boxShadow: [
            '0 0 10px rgba(34, 197, 94, 0.3)',
            '0 0 20px rgba(34, 197, 94, 0.6)',
            '0 0 10px rgba(34, 197, 94, 0.3)'
          ]
        }}
        transition={{ 
          rotate: { duration: 20, repeat: Infinity, ease: "linear" },
          boxShadow: { duration: 2, repeat: Infinity }
        }}
      >
        {/* Status indicator */}
        <div className="absolute top-0 right-0 transform translate-x-1 -translate-y-1">
          {isCompleted ? (
            <CheckCircle className="w-3 h-3 text-green-600" />
          ) : isLocked ? (
            <Lock className="w-2 h-2 text-gray-600" />
          ) : (
            <Play className="w-2 h-2 text-emerald-600" />
          )}
        </div>
        
        {/* Content type indicator */}
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-white font-bold text-xs">
            {block.type === 'text' ? 'T' :
             block.type === 'image' ? 'I' :
             block.type === 'video' ? 'V' :
             block.type === 'quiz' ? 'Q' :
             block.type === 'flashcards' ? 'F' : '?'}
          </span>
        </div>
      </motion.div>
      
      {/* Molecule label */}
      <motion.div 
        className="absolute top-16 left-1/2 transform -translate-x-1/2 text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: position * 0.2 + 0.3 }}
      >
        <div className="bg-black/80 text-white px-2 py-0.5 rounded text-xs whitespace-nowrap">
          {block.type.charAt(0).toUpperCase() + block.type.slice(1)}
        </div>
      </motion.div>
    </motion.div>
  );
};

const MolecularField = () => {
  const particles = Array.from({ length: 60 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 2 + 1,
    delay: Math.random() * 3
  }));
  
  return (
    <div className="absolute inset-0 overflow-hidden">
      {particles.map(particle => (
        <motion.div
          key={particle.id}
          className="absolute bg-emerald-300 rounded-full opacity-20"
          style={{
            left: `${particle.x}%`,
            top: `${particle.y}%`,
            width: `${particle.size}px`,
            height: `${particle.size}px`,
          }}
          animate={{
            opacity: [0.1, 0.4, 0.1],
            scale: [1, 1.5, 1],
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            delay: particle.delay,
          }}
        />
      ))}
    </div>
  );
};

export default function DNALessonView() {
  const [, params] = useRoute('/dna-lesson/:lessonId');
  const [, setLocation] = useLocation();
  const [currentBlockIndex, setCurrentBlockIndex] = useState(0);
  const [selectedBlock, setSelectedBlock] = useState<ContentBlock | null>(null);
  const [showContentModal, setShowContentModal] = useState(false);
  
  const lessonId = params?.lessonId ? parseInt(params.lessonId) : null;

  const { data: lesson, isLoading: lessonLoading } = useQuery<Lesson>({
    queryKey: [`/api/lessons/${lessonId}`],
    enabled: !!lessonId,
  });

  const { data: course, isLoading: courseLoading } = useQuery<Course>({
    queryKey: [`/api/courses/${lesson?.courseId}`],
    enabled: !!lesson?.courseId,
  });

  const allContentBlocks: ContentBlock[] = lesson?.content?.blocks || [];
  
  // Group content blocks by type for better organization
  const groupedBlocks = React.useMemo(() => {
    const groups: { [key: string]: ContentBlock[] } = {};
    const individual: ContentBlock[] = [];
    
    allContentBlocks.forEach(block => {
      if (block.type === 'quiz' || block.type === 'flashcards') {
        if (!groups[block.type]) {
          groups[block.type] = [];
        }
        groups[block.type].push(block);
      } else {
        individual.push(block);
      }
    });
    
    // Create grouped content blocks for display
    const contentBlocks: ContentBlock[] = [...individual];
    
    if (groups.quiz && groups.quiz.length > 0) {
      contentBlocks.push({
        id: 'grouped-quiz',
        type: 'quiz',
        content: groups.quiz,
        order: Math.max(...groups.quiz.map(q => q.order)) + 1
      });
    }
    
    if (groups.flashcards && groups.flashcards.length > 0) {
      contentBlocks.push({
        id: 'grouped-flashcards',
        type: 'flashcards',
        content: groups.flashcards,
        order: Math.max(...groups.flashcards.map(f => f.order)) + 1
      });
    }
    
    return contentBlocks.sort((a, b) => a.order - b.order);
  }, [allContentBlocks]);
  
  const contentBlocks = groupedBlocks;
  const completedBlocks = 0; // TODO: Get from user progress
  const progressPercentage = contentBlocks.length > 0 ? (completedBlocks / contentBlocks.length) * 100 : 0;

  const handleBlockClick = (blockIndex: number) => {
    setCurrentBlockIndex(blockIndex);
    setSelectedBlock(contentBlocks[blockIndex]);
    setShowContentModal(true);
  };

  const handleBackToDNA = () => {
    if (lesson) {
      setLocation(`/dna/${lesson.courseId}`);
    }
  };

  if (lessonLoading || courseLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-emerald-950 via-teal-900 to-black flex items-center justify-center">
        <motion.div
          className="text-white text-xl"
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          Analyzing molecular structure...
        </motion.div>
      </div>
    );
  }

  if (!lesson || !course) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-emerald-950 via-teal-900 to-black flex items-center justify-center">
        <div className="text-white text-center">
          <h2 className="text-2xl font-bold mb-4">Molecule Not Found</h2>
          <p className="text-gray-300 mb-6">This molecular lesson doesn't exist in our sequence.</p>
          <Button onClick={handleBackToDNA} variant="outline" className="border-white/20 text-white">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Return to DNA Sequence
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-screen bg-gradient-to-b from-emerald-950 via-teal-900 to-black overflow-hidden">
      {/* Molecular field background */}
      <MolecularField />
      
      {/* Central lesson molecule */}
      <motion.div
        className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 z-20"
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 1 }}
      >
        <div className="relative">
          {/* Central core */}
          <motion.div
            className="w-24 h-24 rounded-full bg-gradient-to-br from-emerald-300 via-teal-400 to-cyan-500 shadow-2xl"
            animate={{ 
              boxShadow: [
                '0 0 30px rgba(34, 197, 94, 0.8)',
                '0 0 50px rgba(34, 197, 94, 1)',
                '0 0 30px rgba(34, 197, 94, 0.8)'
              ]
            }}
            transition={{ duration: 3, repeat: Infinity }}
          >
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-white font-bold text-lg">
                {lesson.title.charAt(0).toUpperCase()}
              </span>
            </div>
          </motion.div>
        </div>
      </motion.div>

      {/* Content molecules orbiting around the lesson */}
      {contentBlocks.map((block, index) => (
        <MoleculeNode
          key={block.id}
          block={block}
          position={index}
          totalBlocks={contentBlocks.length}
          onClick={() => handleBlockClick(index)}
          isCompleted={false} // TODO: Get from user progress
          isLocked={index > 0 && false} // TODO: Implement unlock logic
        />
      ))}
      
      {/* Navigation */}
      <motion.div
        className="absolute top-6 left-6 z-30"
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 1 }}
      >
        <Button
          onClick={handleBackToDNA}
          variant="outline"
          className="bg-black/50 border-white/20 text-white hover:bg-black/70 backdrop-blur-sm"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to DNA Sequence
        </Button>
      </motion.div>
      
      {/* Lesson info panel */}
      <motion.div
        className="absolute top-6 right-6 z-30"
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 1 }}
      >
        <Card className="bg-black/50 border-white/20 backdrop-blur-sm">
          <CardContent className="p-4">
            <div className="text-white text-center">
              <h3 className="font-bold text-lg mb-1">{lesson.title}</h3>
              <p className="text-sm text-gray-300">Molecular Structure</p>
              <div className="mt-3 text-xs text-gray-400">
                {contentBlocks.length} Content Molecules
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Content Modal */}
      <Dialog open={showContentModal} onOpenChange={setShowContentModal}>
        <DialogContent className="max-w-4xl max-h-[80vh] bg-gray-900 border-gray-700 text-white overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-white">
              {selectedBlock?.type ? selectedBlock.type.charAt(0).toUpperCase() + selectedBlock.type.slice(1) : ''} Content
            </DialogTitle>
          </DialogHeader>
          <div className="mt-4">
            {selectedBlock && (
              <div className="space-y-4">
                {selectedBlock.type === 'text' && (
                  <div 
                    className="prose prose-invert max-w-none"
                    dangerouslySetInnerHTML={{ __html: selectedBlock.content?.text || selectedBlock.content || 'No content available' }}
                  />
                )}
                {selectedBlock.type === 'image' && (
                  <div className="text-center">
                    <img 
                      src={selectedBlock.content?.url || selectedBlock.content} 
                      alt="Content"
                      className="max-w-full h-auto rounded-lg"
                    />
                    {selectedBlock.content?.caption && (
                      <p className="mt-2 text-gray-400 text-sm">{selectedBlock.content.caption}</p>
                    )}
                  </div>
                )}
                {selectedBlock.type === 'video' && (
                  <div className="text-center">
                    <video 
                      controls 
                      className="max-w-full h-auto rounded-lg"
                      src={selectedBlock.content?.url || selectedBlock.content}
                    >
                      Your browser does not support the video tag.
                    </video>
                  </div>
                )}
                {(selectedBlock.type === 'quiz' || selectedBlock.type === 'flashcards') && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold">{selectedBlock.type.charAt(0).toUpperCase() + selectedBlock.type.slice(1)}</h3>
                    <p className="text-gray-300">Interactive {selectedBlock.type} content would be displayed here</p>
                    <pre className="bg-gray-800 p-4 rounded text-sm overflow-x-auto">
                      {JSON.stringify(selectedBlock.content, null, 2)}
                    </pre>
                  </div>
                )}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}