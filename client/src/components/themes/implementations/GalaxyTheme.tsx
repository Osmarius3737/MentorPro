import React, { useEffect, useRef } from 'react';
import { Lesson, LessonBlock } from '@/types';
import { Card } from '@/components/ui/card';

interface GalaxyThemeProps {
  lesson: Lesson;
  onComplete?: () => void;
}

const GalaxyTheme: React.FC<GalaxyThemeProps> = ({ lesson, onComplete }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // Set up the star field animation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    // Set canvas size
    const resizeCanvas = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();
    
    // Create stars
    const stars: { x: number; y: number; radius: number; color: string; speed: number }[] = [];
    const generateStars = () => {
      const starCount = Math.floor(canvas.width * canvas.height / 1000);
      for (let i = 0; i < starCount; i++) {
        stars.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          radius: Math.random() * 1.5,
          color: `rgba(${155 + Math.floor(Math.random() * 100)}, ${155 + Math.floor(Math.random() * 100)}, 255, ${0.5 + Math.random() * 0.5})`,
          speed: 0.05 + Math.random() * 0.1
        });
      }
    };
    
    generateStars();
    
    // Animation loop
    let animationFrameId: number;
    
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Draw stars
      stars.forEach(star => {
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
        ctx.fillStyle = star.color;
        ctx.fill();
        
        // Move stars
        star.y += star.speed;
        
        // Reset stars that go off screen
        if (star.y > canvas.height) {
          star.y = 0;
          star.x = Math.random() * canvas.width;
        }
      });
      
      animationFrameId = requestAnimationFrame(animate);
    };
    
    animate();
    
    // Cleanup
    return () => {
      window.removeEventListener('resize', resizeCanvas);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);
  
  // Render lesson blocks with galaxy styling
  const renderContent = () => {
    if (!lesson.content || !lesson.content.blocks) {
      return <div className="text-white">No content available</div>;
    }
    
    return lesson.content.blocks.map((block: LessonBlock, index: number) => {
      switch (block.type) {
        case 'text':
          return (
            <div 
              key={index} 
              className="bg-indigo-900/70 backdrop-blur-sm p-6 my-6 rounded-lg border border-indigo-500/30 shadow-lg"
            >
              <div 
                className="text-white leading-relaxed"
                dangerouslySetInnerHTML={{ __html: block.content || '' }}
              />
            </div>
          );
          
        case 'image':
          return (
            <div 
              key={index} 
              className="my-6 rounded-lg overflow-hidden border border-indigo-500/50 shadow-xl"
            >
              <img 
                src={block.url} 
                alt={block.alt || 'Lesson image'} 
                className="w-full h-auto object-cover"
              />
              {block.alt && (
                <div className="p-3 bg-indigo-800/70 text-indigo-100 text-sm">
                  {block.alt}
                </div>
              )}
            </div>
          );
          
        case 'video':
          return (
            <div 
              key={index} 
              className="my-6 rounded-lg overflow-hidden border border-indigo-500/50 shadow-xl"
            >
              <div className="relative pb-[56.25%] h-0">
                <iframe
                  src={block.url}
                  className="absolute top-0 left-0 w-full h-full"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            </div>
          );
          
        case 'quiz':
          if (!block.questions || block.questions.length === 0) {
            return null;
          }
          
          return (
            <div 
              key={index}
              className="my-8 bg-purple-900/70 backdrop-blur-sm rounded-lg border border-purple-500/40 p-6 shadow-lg"
            >
              <h3 className="text-xl font-bold mb-4 text-white">
                Quiz Challenge
              </h3>
              {block.questions.map((question, qIndex) => (
                <div key={qIndex} className="mb-6 last:mb-0">
                  <p className="text-white font-medium mb-3">{question.question}</p>
                  <div className="space-y-2">
                    {question.options.map((option, oIndex) => (
                      <div
                        key={oIndex}
                        className="flex items-center space-x-3 p-3 rounded-lg bg-purple-800/50 hover:bg-purple-700/50 cursor-pointer transition-colors duration-200 border border-purple-600/30"
                      >
                        <div className="h-5 w-5 rounded-full border-2 border-purple-400 flex items-center justify-center">
                          {oIndex === question.correctOptionIndex && (
                            <div className="h-2 w-2 rounded-full bg-purple-400" />
                          )}
                        </div>
                        <span className="text-purple-100">{option}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          );
          
        default:
          return null;
      }
    });
  };
  
  return (
    <div className="relative min-h-screen">
      {/* Star field background */}
      <canvas 
        ref={canvasRef}
        className="absolute inset-0 w-full h-full"
      />
      
      {/* Galaxy theme content container */}
      <div className="relative z-10 max-w-4xl mx-auto px-4 py-8">
        <div className="mb-8">
          <div className="inline-block px-4 py-2 bg-indigo-800/80 backdrop-blur-sm rounded-full border border-indigo-400/30 shadow-lg mb-4">
            <h1 className="text-3xl font-bold text-white">
              {lesson.title}
            </h1>
          </div>
          
          <div className="flex flex-wrap gap-2 mb-6">
            <div className="bg-indigo-700/60 backdrop-blur-sm px-3 py-1 rounded-full text-sm text-indigo-100 shadow border border-indigo-500/20">
              Module {lesson.courseId}
            </div>
            <div className="bg-purple-700/60 backdrop-blur-sm px-3 py-1 rounded-full text-sm text-purple-100 shadow border border-purple-500/20">
              Lesson {lesson.id}
            </div>
          </div>
        </div>
        
        {/* Render all lesson content */}
        <div className="space-y-6">
          {renderContent()}
        </div>
        
        {/* Complete button */}
        {onComplete && (
          <div className="mt-12 flex justify-center">
            <button
              onClick={onComplete}
              className="group relative inline-flex items-center justify-center px-8 py-3 overflow-hidden font-medium text-indigo-100 bg-indigo-700 rounded-lg hover:bg-indigo-600 border border-indigo-500/30 shadow-lg transition-all duration-300"
            >
              <span className="absolute inset-0 flex items-center justify-center w-full h-full text-white duration-300 translate-y-full bg-purple-700 group-hover:translate-y-0">
                Complete Cosmic Journey
              </span>
              <span className="absolute flex items-center justify-center w-full h-full text-white transition-all duration-300 group-hover:translate-y-full">
                Mark as Complete
              </span>
              <span className="relative invisible">Complete Lesson</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default GalaxyTheme;