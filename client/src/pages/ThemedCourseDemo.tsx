import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useLocation } from 'wouter';
import { 
  Dna, 
  Globe, 
  Languages, 
  Sword, 
  BookOpen, 
  ArrowRight, 
  Sparkles,
  Beaker,
  Rocket,
  Gamepad2
} from 'lucide-react';

const ThemedCourseDemo: React.FC = () => {
  const [, navigate] = useLocation();

  const themes = [
    {
      id: 'standard',
      name: 'Standard Course',
      description: 'Traditional linear course structure with classic progression',
      icon: BookOpen,
      color: 'bg-blue-500',
      gradient: 'from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20',
      features: [
        'Linear lesson progression',
        'Traditional quiz format',
        'Simple navigation',
        'Classic design patterns'
      ],
      idealFor: 'Business courses, general education, professional training',
      example: 'Marketing Fundamentals, Project Management, Data Analysis'
    },
    {
      id: 'dna',
      name: 'DNA Science Mode',
      description: 'Scientific approach with branching molecular structure',
      icon: Dna,
      color: 'bg-purple-500',
      gradient: 'from-purple-50 to-indigo-50 dark:from-purple-900/20 dark:to-indigo-900/20',
      features: [
        'Branching lesson pathways',
        'Scientific quiz formats',
        'Diagram and molecular support',
        'Research-oriented content'
      ],
      idealFor: 'STEM education, medical training, research courses',
      example: 'Molecular Biology, Chemistry Lab, Medical Diagnosis'
    },
    {
      id: 'galaxy',
      name: 'Galaxy Exploration',
      description: 'Open exploration with planetary discovery mechanics',
      icon: Globe,
      color: 'bg-indigo-500',
      gradient: 'from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20',
      features: [
        'Non-linear exploration',
        'Hidden content discovery',
        'Planetary lesson structure',
        'Open-world learning'
      ],
      idealFor: 'Philosophy, history, creative subjects, exploration-based learning',
      example: 'Ancient Civilizations, Philosophy of Mind, Art History'
    },
    {
      id: 'language',
      name: 'Language Learning',
      description: 'Structured language acquisition with cultural immersion',
      icon: Languages,
      color: 'bg-green-500',
      gradient: 'from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20',
      features: [
        'Progressive difficulty scaling',
        'Audio pronunciation support',
        'Cultural context integration',
        'Daily streak tracking'
      ],
      idealFor: 'Language courses, communication skills, cultural studies',
      example: 'Spanish Conversation, Business English, Cultural Exchange'
    },
    {
      id: 'rpg',
      name: 'RPG Adventure',
      description: 'Gamified story-driven learning with character progression',
      icon: Sword,
      color: 'bg-red-500',
      gradient: 'from-red-50 to-orange-50 dark:from-red-900/20 dark:to-orange-900/20',
      features: [
        'Character progression system',
        'Quest-based learning',
        'Story cutscenes and narrative',
        'Achievement unlocks'
      ],
      idealFor: 'Motivational courses, children education, engagement-focused learning',
      example: 'Leadership Quest, Coding Adventure, Math Kingdom',
      locked: true
    }
  ];

  const handleCreateCourse = (themeId: string) => {
    navigate(`/courses/create-themed?theme=${themeId}`);
  };

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-8">
      {/* Header */}
      <div className="text-center space-y-4">
        <div className="flex justify-center items-center gap-2 mb-4">
          <Sparkles className="h-8 w-8 text-primary" />
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">
            Themed Course Editor
          </h1>
        </div>
        <p className="text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto">
          Create immersive learning experiences with specialized course themes. 
          Each theme provides unique layouts, interactions, and educational approaches.
        </p>
        <div className="flex justify-center gap-4 pt-4">
          <Badge variant="secondary" className="px-3 py-1">
            <Beaker className="h-3 w-3 mr-1" />
            Scientific Learning
          </Badge>
          <Badge variant="secondary" className="px-3 py-1">
            <Rocket className="h-3 w-3 mr-1" />
            Exploration Mode
          </Badge>
          <Badge variant="secondary" className="px-3 py-1">
            <Gamepad2 className="h-3 w-3 mr-1" />
            Gamified Experience
          </Badge>
        </div>
      </div>

      {/* Theme Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {themes.map((theme) => {
          const IconComponent = theme.icon;
          
          return (
            <Card 
              key={theme.id}
              className={`relative overflow-hidden border-2 transition-all duration-300 hover:shadow-xl hover:scale-105 bg-gradient-to-br ${theme.gradient}`}
            >
              {theme.locked && (
                <div className="absolute top-3 right-3 z-10">
                  <Badge variant="destructive" className="text-xs">
                    Lock on Create
                  </Badge>
                </div>
              )}
              
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between mb-2">
                  <div className={`p-3 rounded-xl ${theme.color} text-white shadow-lg`}>
                    <IconComponent className="h-6 w-6" />
                  </div>
                </div>
                
                <CardTitle className="text-xl font-bold text-gray-800 dark:text-gray-100">
                  {theme.name}
                </CardTitle>
                
                <CardDescription className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                  {theme.description}
                </CardDescription>
              </CardHeader>
              
              <CardContent className="space-y-4">
                {/* Features */}
                <div>
                  <h4 className="font-semibold text-sm text-gray-700 dark:text-gray-300 mb-2">
                    Key Features:
                  </h4>
                  <ul className="space-y-1">
                    {theme.features.map((feature, index) => (
                      <li key={index} className="text-xs text-gray-600 dark:text-gray-400 flex items-center">
                        <div className="w-1 h-1 bg-gray-400 rounded-full mr-2" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>
                
                {/* Ideal For */}
                <div>
                  <h4 className="font-semibold text-sm text-gray-700 dark:text-gray-300 mb-1">
                    Ideal For:
                  </h4>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    {theme.idealFor}
                  </p>
                </div>
                
                {/* Example */}
                <div>
                  <h4 className="font-semibold text-sm text-gray-700 dark:text-gray-300 mb-1">
                    Example Courses:
                  </h4>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    {theme.example}
                  </p>
                </div>
                
                {/* Action Button */}
                <Button 
                  onClick={() => handleCreateCourse(theme.id)}
                  className="w-full mt-4 group"
                  variant={theme.id === 'rpg' ? 'secondary' : 'default'}
                >
                  Create {theme.name}
                  <ArrowRight className="h-4 w-4 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Info Section */}
      <Card className="bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900 border-2 border-dashed">
        <CardContent className="p-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" />
                Theme Features
              </h3>
              <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                <li>• Adaptive layouts that change based on subject matter</li>
                <li>• Theme-specific interaction patterns and navigation</li>
                <li>• Customizable settings for each educational approach</li>
                <li>• Seamless switching between themes (except RPG mode)</li>
              </ul>
            </div>
            
            <div>
              <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-primary" />
                Getting Started
              </h3>
              <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                <li>• Choose a theme that matches your subject matter</li>
                <li>• Configure theme-specific settings during creation</li>
                <li>• Add lessons using the specialized editing interface</li>
                <li>• Preview your course in the selected theme</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Call to Action */}
      <div className="text-center space-y-4 pt-8">
        <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-200">
          Ready to Create Your Themed Course?
        </h2>
        <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
          Select a theme above to start building an immersive learning experience tailored to your subject matter and teaching style.
        </p>
        <div className="flex justify-center gap-4">
          <Button onClick={() => navigate('/courses')} variant="outline">
            View Existing Courses
          </Button>
          <Button onClick={() => navigate('/courses/create-themed')}>
            Start Creating
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ThemedCourseDemo;