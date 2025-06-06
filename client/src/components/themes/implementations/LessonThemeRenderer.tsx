import React from 'react';
import { Lesson } from '@/types';
import GalaxyTheme from './GalaxyTheme';
import { LessonThemeType } from '@/components/LessonThemeSelector';
import { TestChatButton } from '@/components/TestChatButton';

interface LessonThemeRendererProps {
  lesson: Lesson;
  theme: LessonThemeType;
  onComplete?: () => void;
}

/**
 * Component that renders lesson content with the selected visual theme
 */
const LessonThemeRenderer: React.FC<LessonThemeRendererProps> = ({ 
  lesson, 
  theme,
  onComplete 
}) => {
  // Render the appropriate theme component based on the selected theme
  switch (theme) {
    case 'galaxy':
      return (
        <>
          <GalaxyTheme lesson={lesson} onComplete={onComplete} />
          <TestChatButton />
        </>
      );
      
    case 'pixelrpg':
      // Placeholder for Pixel RPG theme - will be implemented later
      return (
        <>
          <div className="p-6 border-2 border-green-500 bg-green-100 rounded-lg">
            <h2 className="text-xl font-pixel text-green-800 mb-4">Pixel RPG Theme</h2>
            <p className="text-green-700">The Pixel RPG theme will be implemented soon!</p>
            {lesson.title && <h1 className="text-2xl font-pixel mt-4">{lesson.title}</h1>}
            {onComplete && (
              <button 
                onClick={onComplete}
                className="mt-4 px-4 py-2 bg-green-600 text-white rounded font-pixel"
              >
                Complete Quest
              </button>
            )}
          </div>
          <TestChatButton />
        </>
      );
      
    case 'dna':
      // Placeholder for DNA theme - will be implemented later
      return (
        <>
          <div className="p-6 border-2 border-cyan-500 bg-cyan-50 rounded-lg">
            <h2 className="text-xl font-mono text-cyan-800 mb-4">DNA Science Theme</h2>
            <p className="text-cyan-700">The DNA Science theme will be implemented soon!</p>
            {lesson.title && <h1 className="text-2xl font-mono mt-4">{lesson.title}</h1>}
            {onComplete && (
              <button 
                onClick={onComplete}
                className="mt-4 px-4 py-2 bg-cyan-600 text-white rounded font-mono"
              >
                Complete Research
              </button>
            )}
          </div>
          <TestChatButton />
        </>
      );
      
    case 'modern':
      // Modern theme with gradient background and clean design
      return (
        <>
          <div className="bg-gradient-to-br from-rose-50 to-indigo-50 p-8 rounded-xl shadow-lg">
            <div className="max-w-4xl mx-auto">
              {lesson.title && (
                <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-rose-500 to-indigo-500 mb-6">
                  {lesson.title}
                </h1>
              )}
              
              {lesson.content?.blocks?.map((block: any, index: number) => {
                if (block.type === 'text') {
                  return (
                    <div 
                      key={index}
                      className="prose prose-lg max-w-none mb-8" 
                      dangerouslySetInnerHTML={{ __html: block.content || '' }}
                    />
                  );
                } else if (block.type === 'image') {
                  return (
                    <div key={index} className="mb-8 rounded-lg overflow-hidden shadow-md">
                      <img src={block.url} alt={block.alt || ''} className="w-full h-auto" />
                    </div>
                  );
                }
                return null;
              })}
              
              {onComplete && (
                <div className="mt-10 text-center">
                  <button 
                    onClick={onComplete}
                    className="px-8 py-3 bg-gradient-to-r from-rose-500 to-indigo-500 text-white font-medium rounded-full shadow-md hover:shadow-lg transition duration-300"
                  >
                    Mark as Complete
                  </button>
                </div>
              )}
            </div>
          </div>
          <TestChatButton />
        </>
      );
      
    case 'minimalist':
      // Minimalist theme with clean typography and lots of whitespace
      return (
        <>
          <div className="bg-white p-8 max-w-4xl mx-auto">
            {lesson.title && (
              <h1 className="text-3xl font-light text-gray-900 mb-12 pb-4 border-b border-gray-200">
                {lesson.title}
              </h1>
            )}
            
            {lesson.content?.blocks?.map((block: any, index: number) => {
              if (block.type === 'text') {
                return (
                  <div 
                    key={index}
                    className="prose prose-sm max-w-none mb-12 text-gray-700 leading-relaxed" 
                    dangerouslySetInnerHTML={{ __html: block.content || '' }}
                  />
                );
              } else if (block.type === 'image') {
                return (
                  <div key={index} className="mb-12">
                    <img src={block.url} alt={block.alt || ''} className="w-full h-auto" />
                    {block.alt && (
                      <p className="mt-2 text-xs text-gray-500 italic">{block.alt}</p>
                    )}
                  </div>
                );
              }
              return null;
            })}
            
            {onComplete && (
              <div className="mt-16 pt-6 border-t border-gray-200">
                <button 
                  onClick={onComplete}
                  className="px-6 py-2 border border-gray-900 text-gray-900 font-light text-sm rounded-none hover:bg-gray-900 hover:text-white transition duration-300"
                >
                  Mark as Complete
                </button>
              </div>
            )}
          </div>
          <TestChatButton />
        </>
      );
    
    case 'standard':
    default:
      // Standard theme - simple and clean default
      return (
        <>
          <div className="bg-card p-6 rounded-lg shadow">
            {lesson.title && (
              <h1 className="text-2xl font-bold text-foreground mb-6">{lesson.title}</h1>
            )}
            
            {lesson.content?.blocks?.map((block: any, index: number) => {
              if (block.type === 'text') {
                return (
                  <div 
                    key={index}
                    className="prose max-w-none mb-6" 
                    dangerouslySetInnerHTML={{ __html: block.content || '' }}
                  />
                );
              } else if (block.type === 'image') {
                return (
                  <div key={index} className="mb-6 rounded overflow-hidden">
                    <img src={block.url} alt={block.alt || ''} className="w-full h-auto" />
                  </div>
                );
              }
              return null;
            })}
            
            {onComplete && (
              <div className="mt-8">
                <button 
                  onClick={onComplete}
                  className="px-4 py-2 bg-primary text-primary-foreground rounded hover:bg-primary/90"
                >
                  Mark as Complete
                </button>
              </div>
            )}
          </div>
          <TestChatButton />
        </>
      );
  }
};

export default LessonThemeRenderer;