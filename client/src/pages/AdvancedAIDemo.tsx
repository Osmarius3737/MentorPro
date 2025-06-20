import React from 'react';
import { useLocation } from 'wouter';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Sparkles, Brain, Code, HelpCircle, Image, Zap, 
  ArrowRight, Play, Star, TrendingUp, Users, Clock 
} from 'lucide-react';

const AdvancedAIDemo = () => {
  const [, navigate] = useLocation();

  const features = [
    {
      icon: Brain,
      title: 'Multi-Model AI Selection',
      description: 'Choose from GPT-4o, Claude 3, Gemini 1.5, or your custom fine-tuned models',
      color: 'bg-purple-500',
      highlight: 'Best-in-class AI'
    },
    {
      icon: Sparkles,
      title: 'Smart Content Blocks',
      description: 'Generate flashcards, quizzes, code examples, and knowledge graphs with natural language commands',
      color: 'bg-blue-500',
      highlight: 'Natural language AI'
    },
    {
      icon: Code,
      title: 'Interactive Code Sandbox',
      description: 'Create executable code examples with explanations across multiple programming languages',
      color: 'bg-orange-500',
      highlight: 'Live code execution'
    },
    {
      icon: HelpCircle,
      title: 'Adaptive Quiz Builder',
      description: 'Generate MCQ, fill-in-the-blank, code debugging, and diagram labeling quizzes',
      color: 'bg-green-500',
      highlight: 'Multiple question types'
    },
    {
      icon: Zap,
      title: 'Real-time AI Suggestions',
      description: 'Get contextual suggestions to improve content engagement and learning effectiveness',
      color: 'bg-pink-500',
      highlight: 'Live feedback'
    },
    {
      icon: Image,
      title: 'AI-Generated Visuals',
      description: 'Create diagrams, mind maps, and visual aids automatically based on your content',
      color: 'bg-indigo-500',
      highlight: 'Visual content'
    }
  ];

  const aiModels = [
    { name: 'GPT-4o', icon: '🧠', description: 'Best for creative explanations', strength: 'Creativity' },
    { name: 'Claude 3', icon: '🤖', description: 'Ideal for structured technical content', strength: 'Structure' },
    { name: 'Gemini 1.5', icon: '💎', description: 'For research-heavy topics', strength: 'Research' },
    { name: 'Custom AI', icon: '⚡', description: 'Your own trained model', strength: 'Specialized' }
  ];

  const examples = [
    {
      command: '"Create 5 flashcards about React hooks with practical examples"',
      result: 'Generates interactive flashcard deck with useState, useEffect, useContext examples',
      type: 'Flashcards'
    },
    {
      command: '"Generate a JavaScript function that explains closures with debugging quiz"',
      result: 'Creates code example + 3 debugging questions with explanations',
      type: 'Code + Quiz'
    },
    {
      command: '"Build a knowledge graph for machine learning concepts"',
      result: 'Visual concept map connecting algorithms, data, training, validation',
      type: 'Knowledge Graph'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white">
        <div className="max-w-7xl mx-auto px-4 py-16">
          <div className="text-center">
            <div className="flex justify-center mb-4">
              <div className="bg-white/10 p-3 rounded-full">
                <Sparkles className="h-12 w-12" />
              </div>
            </div>
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Advanced AI-Powered<br />Lesson Editor
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-purple-100 max-w-3xl mx-auto">
              Create engaging educational content with next-generation AI assistance. 
              Generate flashcards, quizzes, code examples, and more with simple natural language commands.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                size="lg" 
                className="bg-white text-purple-600 hover:bg-white/90 text-lg px-8 py-4"
                onClick={() => navigate('/ai-lesson-editor/1')}
              >
                <Play className="h-5 w-5 mr-2" />
                Try the Demo
              </Button>
              <Button 
                size="lg" 
                variant="outline" 
                className="border-white text-white hover:bg-white/10 text-lg px-8 py-4"
              >
                Watch Demo Video
              </Button>
            </div>
            <div className="flex justify-center gap-6 mt-8 text-sm text-purple-200">
              <div className="flex items-center">
                <Star className="h-4 w-4 mr-2" />
                AI-Generated Content
              </div>
              <div className="flex items-center">
                <Users className="h-4 w-4 mr-2" />
                Multi-Model Support
              </div>
              <div className="flex items-center">
                <Clock className="h-4 w-4 mr-2" />
                Real-time Suggestions
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-16">
        {/* AI Models Section */}
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Choose Your AI Model</h2>
          <p className="text-gray-600 text-lg mb-8">
            Select the best AI model for your content type and teaching style
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {aiModels.map((model, index) => (
              <Card key={index} className="border-2 hover:border-purple-300 transition-colors">
                <CardContent className="p-6 text-center">
                  <div className="text-4xl mb-3">{model.icon}</div>
                  <h3 className="font-semibold text-lg mb-2">{model.name}</h3>
                  <p className="text-sm text-gray-600 mb-3">{model.description}</p>
                  <Badge variant="secondary">{model.strength}</Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Features Grid */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
            Supercharged Content Creation
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <Card key={index} className="border-0 shadow-lg hover:shadow-xl transition-shadow">
                  <CardHeader>
                    <div className="flex items-center space-x-3">
                      <div className={`p-2 rounded-lg ${feature.color} text-white`}>
                        <Icon className="h-6 w-6" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">{feature.title}</CardTitle>
                        <Badge variant="outline" className="text-xs">
                          {feature.highlight}
                        </Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600">{feature.description}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Command Examples */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
            Natural Language Commands
          </h2>
          <div className="space-y-6">
            {examples.map((example, index) => (
              <Card key={index} className="border-l-4 border-l-blue-500">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="mb-3">
                        <Badge variant="secondary" className="mb-2">
                          {example.type}
                        </Badge>
                        <p className="text-lg font-mono text-purple-700 bg-purple-50 p-3 rounded">
                          {example.command}
                        </p>
                      </div>
                      <p className="text-gray-600">{example.result}</p>
                    </div>
                    <ArrowRight className="h-5 w-5 text-gray-400 ml-4 mt-6" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* AI Performance Dashboard */}
        <Card className="bg-gradient-to-r from-green-50 to-blue-50 border-0 mb-16">
          <CardHeader>
            <CardTitle className="text-2xl text-center">
              <TrendingUp className="h-6 w-6 inline mr-2" />
              Real-time Performance Analytics
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
              <div>
                <div className="text-3xl font-bold text-green-600 mb-2">85%</div>
                <p className="text-gray-600">Style Consistency Match</p>
              </div>
              <div>
                <div className="text-3xl font-bold text-blue-600 mb-2">92%</div>
                <p className="text-gray-600">Student Engagement Score</p>
              </div>
              <div>
                <div className="text-3xl font-bold text-purple-600 mb-2">95%</div>
                <p className="text-gray-600">Content Quality Rating</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* CTA Section */}
        <div className="text-center">
          <Card className="bg-gradient-to-r from-purple-600 to-blue-600 text-white border-0 inline-block">
            <CardContent className="p-8">
              <h3 className="text-2xl font-bold mb-4">Ready to Transform Your Teaching?</h3>
              <p className="text-purple-100 mb-6 max-w-md">
                Experience the future of lesson creation with our advanced AI-powered editor.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button 
                  size="lg" 
                  className="bg-white text-purple-600 hover:bg-white/90"
                  onClick={() => navigate('/ai-lesson-editor/1')}
                >
                  <Sparkles className="h-5 w-5 mr-2" />
                  Start Creating Now
                </Button>
                <Button 
                  size="lg" 
                  variant="outline" 
                  className="border-white text-white hover:bg-white/10"
                  onClick={() => navigate('/courses')}
                >
                  View Existing Courses
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default AdvancedAIDemo;