import React, { useState, useEffect } from 'react';
import { Lesson, LessonBlock } from '@/types';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  RadioGroup, 
  RadioGroupItem 
} from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';

interface GalaxyThemeProps {
  lesson: Lesson;
  onComplete?: () => void;
}

const GalaxyTheme: React.FC<GalaxyThemeProps> = ({ lesson, onComplete }) => {
  const [currentNodeIndex, setCurrentNodeIndex] = useState(0);
  const [completedNodes, setCompletedNodes] = useState<number[]>([]);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizResults, setQuizResults] = useState<Record<number, boolean>>({});
  const [unlocked, setUnlocked] = useState<Record<number, boolean>>({0: true});

  // Generate star background positions
  const [stars, setStars] = useState<{x: number, y: number, size: number, opacity: number}[]>([]);
  
  useEffect(() => {
    // Generate random stars for the background
    const starsArray = Array.from({ length: 100 }, () => ({
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 2 + 1,
      opacity: Math.random() * 0.7 + 0.3
    }));
    setStars(starsArray);
  }, []);

  // Handle quiz answer selection
  const handleAnswerSelect = (questionIndex: number, answerIndex: number) => {
    setQuizAnswers(prev => ({
      ...prev,
      [questionIndex]: answerIndex
    }));
  };

  // Handle quiz submission
  const handleQuizSubmit = (block: LessonBlock, blockIndex: number) => {
    if (!block.questions) return;
    
    const results: Record<number, boolean> = {};
    let allCorrect = true;

    block.questions.forEach((question, index) => {
      const userAnswer = quizAnswers[index];
      const isCorrect = userAnswer === question.correctAnswer;
      results[index] = isCorrect;
      
      if (!isCorrect) {
        allCorrect = false;
      }
    });

    setQuizResults(results);
    
    if (allCorrect) {
      handleNodeComplete(blockIndex);
    }
  };

  // Mark a node as complete and unlock the next one
  const handleNodeComplete = (index: number) => {
    if (!completedNodes.includes(index)) {
      const newCompleted = [...completedNodes, index];
      setCompletedNodes(newCompleted);
      
      // Unlock the next node if there is one
      if (index < lesson.content.blocks.length - 1) {
        setUnlocked(prev => ({
          ...prev,
          [index + 1]: true
        }));
      }
    }
  };

  // Determine if all nodes are completed
  const allNodesCompleted = completedNodes.length === lesson.content.blocks.length;

  // Navigate to a specific node if it's unlocked
  const navigateToNode = (index: number) => {
    if (unlocked[index]) {
      setCurrentNodeIndex(index);
    }
  };

  return (
    <div className="relative min-h-[calc(100vh-200px)] p-6 overflow-hidden bg-[#080420] text-white">
      {/* Star background */}
      <div className="absolute inset-0 overflow-hidden">
        {stars.map((star, i) => (
          <div 
            key={i}
            className="absolute rounded-full bg-white animate-pulse"
            style={{
              left: `${star.x}%`,
              top: `${star.y}%`,
              width: `${star.size}px`,
              height: `${star.size}px`,
              opacity: star.opacity,
              animationDuration: `${3 + Math.random() * 4}s`
            }}
          />
        ))}
      </div>

      {/* Cosmic nebula overlay */}
      <div 
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: 'radial-gradient(circle at 30% 50%, rgba(112, 41, 255, 0.3), transparent 70%), radial-gradient(circle at 70% 70%, rgba(41, 121, 255, 0.3), transparent 70%)'
        }}
      />

      {/* Content container */}
      <div className="relative z-10 max-w-4xl mx-auto">
        {/* Title with cosmic styling */}
        <h1 className="text-3xl md:text-4xl font-bold mb-8 text-center bg-clip-text text-transparent bg-gradient-to-r from-indigo-300 via-purple-400 to-blue-300 p-2">
          {lesson.title}
        </h1>

        {/* Learning journey constellation map */}
        <div className="flex justify-center mb-8 pb-4 relative">
          <div className="flex items-center">
            {lesson.content.blocks.map((block, index) => (
              <React.Fragment key={index}>
                {/* Connection line between nodes */}
                {index > 0 && (
                  <div 
                    className={`h-0.5 w-10 transition-colors duration-500 ${
                      unlocked[index] ? 'bg-blue-400' : 'bg-gray-700'
                    }`}
                  />
                )}
                
                {/* Cosmic learning node */}
                <div 
                  onClick={() => navigateToNode(index)}
                  className={`
                    w-12 h-12 flex items-center justify-center rounded-full cursor-pointer
                    transition-all duration-500 transform 
                    ${currentNodeIndex === index ? 'ring-2 ring-white scale-110' : ''}
                    ${completedNodes.includes(index) 
                      ? 'bg-gradient-to-br from-indigo-600 to-purple-700 text-white' 
                      : unlocked[index]
                        ? 'bg-gradient-to-br from-indigo-900 to-blue-900 text-blue-300 hover:from-indigo-800 hover:to-blue-800'
                        : 'bg-gray-800 text-gray-500 cursor-not-allowed'
                    }
                  `}
                >
                  {completedNodes.includes(index) ? (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    <span className="font-bold">{index + 1}</span>
                  )}
                </div>
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Current node content with cosmic styling */}
        <div 
          className="bg-gradient-to-br from-gray-900 to-[#151530] rounded-lg p-6 md:p-8 shadow-[0_0_15px_rgba(88,80,236,0.3)] border border-indigo-900 animate-in fade-in duration-500"
        >
          {/* Get current block */}
          {lesson.content.blocks.map((block: LessonBlock, index: number) => {
            if (index !== currentNodeIndex) return null;

            return (
              <div key={index}>
                {block.type === 'text' && (
                  <div 
                    className="prose prose-invert prose-blue max-w-none mb-6"
                    dangerouslySetInnerHTML={{ __html: block.content || '' }}
                  />
                )}
                
                {block.type === 'image' && (
                  <div className="mb-6 rounded-lg overflow-hidden ring-1 ring-indigo-800">
                    <img src={block.url} alt={block.alt || ''} className="w-full h-auto" />
                  </div>
                )}
                
                {block.type === 'quiz' && (
                  <div className="space-y-6 mb-6">
                    <h3 className="text-xl font-semibold text-indigo-300">Knowledge Test</h3>
                    
                    {block.questions?.map((question: any, qIndex: number) => (
                      <div 
                        key={qIndex} 
                        className={`p-4 rounded-md border ${
                          quizResults[qIndex] === true 
                            ? 'border-green-700 bg-green-900/20' 
                            : quizResults[qIndex] === false 
                              ? 'border-red-700 bg-red-900/20' 
                              : 'border-indigo-800 bg-indigo-950/30'
                        }`}
                      >
                        <h4 className="font-medium mb-3 text-white">{question.text}</h4>
                        
                        <RadioGroup 
                          value={quizAnswers[qIndex]?.toString()} 
                          onValueChange={(value) => handleAnswerSelect(qIndex, parseInt(value))}
                          className="space-y-3"
                          disabled={quizResults[qIndex] !== undefined}
                        >
                          {question.options.map((option: string, oIndex: number) => (
                            <div key={oIndex} className="flex items-center space-x-2">
                              <RadioGroupItem 
                                value={oIndex.toString()} 
                                id={`q${qIndex}-a${oIndex}`}
                                className="border-indigo-400"
                              />
                              <Label 
                                htmlFor={`q${qIndex}-a${oIndex}`}
                                className={`
                                  ${quizResults[qIndex] === true && quizAnswers[qIndex] === oIndex ? 'text-green-400' : ''}
                                  ${quizResults[qIndex] === false && quizAnswers[qIndex] === oIndex ? 'text-red-400' : ''}
                                `}
                              >
                                {option}
                              </Label>
                            </div>
                          ))}
                        </RadioGroup>
                        
                        {quizResults[qIndex] === false && (
                          <p className="mt-3 text-sm text-red-400">
                            Try again! That's not the correct answer.
                          </p>
                        )}
                        
                        {quizResults[qIndex] === true && (
                          <p className="mt-3 text-sm text-green-400">
                            Correct! You've mastered this concept.
                          </p>
                        )}
                      </div>
                    ))}
                    
                    {block.questions && !completedNodes.includes(index) && (
                      <Button
                        onClick={() => handleQuizSubmit(block, index)}
                        className="w-full bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white"
                        disabled={Object.keys(quizAnswers).length < (block.questions?.length || 0)}
                      >
                        Submit Answers
                      </Button>
                    )}
                  </div>
                )}
                
                {block.type !== 'quiz' && !completedNodes.includes(index) && (
                  <Button
                    onClick={() => handleNodeComplete(index)}
                    className="mt-4 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white"
                  >
                    Complete This Node
                  </Button>
                )}
              </div>
            );
          })}
        </div>
        
        {/* Navigation buttons */}
        <div className="flex justify-between mt-6">
          <Button
            variant="outline"
            className="text-indigo-300 border-indigo-800 hover:bg-indigo-900/50"
            disabled={currentNodeIndex === 0}
            onClick={() => setCurrentNodeIndex(prev => prev - 1)}
          >
            Previous Node
          </Button>
          
          <Button
            variant="outline"
            className="text-indigo-300 border-indigo-800 hover:bg-indigo-900/50"
            disabled={currentNodeIndex === lesson.content.blocks.length - 1 || !unlocked[currentNodeIndex + 1]}
            onClick={() => setCurrentNodeIndex(prev => prev + 1)}
          >
            Next Node
          </Button>
        </div>
        
        {/* Complete lesson button */}
        {allNodesCompleted && onComplete && (
          <div className="mt-8 text-center">
            <div className="mb-4 inline-block animate-pulse">
              <Badge variant="outline" className="text-yellow-300 border-yellow-700 px-3 py-1">
                All nodes completed!
              </Badge>
            </div>
            
            <Button
              onClick={onComplete}
              className="px-8 py-6 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 rounded-xl text-lg font-medium shadow-lg shadow-indigo-900/50 transition-all duration-300 hover:shadow-xl hover:shadow-indigo-900/60"
            >
              <span className="mr-2">✨</span>
              Complete Cosmic Journey
              <span className="ml-2">✨</span>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default GalaxyTheme;