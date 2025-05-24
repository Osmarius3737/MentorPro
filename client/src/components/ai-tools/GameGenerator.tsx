import React, { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { queryClient } from '@/lib/queryClient';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Gamepad, BookOpen, HelpCircle, Star } from 'lucide-react';
import GamePreview from './games/FixedGamePreview';

// Define game type interfaces
export interface GameType {
  id: string;
  name: string;
  description: string;
}

export interface GameGenerationOptions {
  gameType: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  numItems: number;
}

export interface GameData {
  type: string;
  difficulty: string;
  content: any;
}

const difficultyOptions = [
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' }
];

export function GameGenerator() {
  const [prompt, setPrompt] = useState('');
  const [options, setOptions] = useState<GameGenerationOptions>({
    gameType: 'memory-match',
    difficulty: 'intermediate',
    numItems: 8
  });
  const [generatedGame, setGeneratedGame] = useState<GameData | null>(null);
  const [activeTab, setActiveTab] = useState('generator');
  const { toast } = useToast();

  // Fetch available game types
  const { data: gameTypes, isLoading: isLoadingGameTypes } = useQuery({
    queryKey: ['/api/games/types'],
    enabled: true
  });

  // Generate game mutation
  const generateMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch('/api/games/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          prompt,
          gameType: options.gameType,
          difficulty: options.difficulty,
          numItems: options.numItems
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to generate game');
      }

      return response.json();
    },
    onSuccess: (data) => {
      if (data.success && data.game) {
        setGeneratedGame(data.game);
        setActiveTab('preview');
        toast({
          title: 'Game generated successfully!',
          description: 'You can now preview and play your educational game',
          variant: 'default'
        });
      } else {
        toast({
          title: 'Game generation failed',
          description: data.message || 'Please try again with a different prompt',
          variant: 'destructive'
        });
      }
    },
    onError: (error: any) => {
      toast({
        title: 'Error generating game',
        description: error.message || 'Please try again later',
        variant: 'destructive'
      });
    }
  });

  const handleGenerate = () => {
    if (!prompt.trim()) {
      toast({
        title: 'Prompt required',
        description: 'Please enter a topic or description for your game',
        variant: 'destructive'
      });
      return;
    }
    
    generateMutation.mutate();
  };

  return (
    <Card className="w-full shadow-md">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Gamepad className="h-5 w-5 text-primary" />
          Educational Game Generator
        </CardTitle>
        <CardDescription>
          Create interactive educational games from any topic to enhance learning and engagement
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="generator">Generator</TabsTrigger>
            <TabsTrigger value="preview" disabled={!generatedGame}>Preview</TabsTrigger>
          </TabsList>
          
          <TabsContent value="generator" className="space-y-4 pt-4">
            <div className="space-y-2">
              <Label htmlFor="prompt">Topic or Description</Label>
              <Textarea
                id="prompt"
                placeholder="Enter a topic, concept, or description for your game (e.g., 'Parts of a cell', 'JavaScript basics', 'European capitals')"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                className="min-h-[80px]"
              />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="gameType">Game Type</Label>
                <Select
                  value={options.gameType}
                  onValueChange={(value) => setOptions({...options, gameType: value})}
                >
                  <SelectTrigger id="gameType">
                    <SelectValue placeholder="Select game type" />
                  </SelectTrigger>
                  <SelectContent>
                    {isLoadingGameTypes ? (
                      <div className="flex items-center justify-center p-2">
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                        Loading...
                      </div>
                    ) : (
                      gameTypes?.gameTypes?.map((type: GameType) => (
                        <SelectItem key={type.id} value={type.id}>
                          <div className="flex flex-col">
                            <span>{type.name}</span>
                            <span className="text-xs text-muted-foreground">{type.description}</span>
                          </div>
                        </SelectItem>
                      )) || [
                        { id: 'memory-match', name: 'Memory Match', description: 'Match pairs of related terms and definitions' },
                        { id: 'drag-drop', name: 'Drag & Drop', description: 'Sort items into categories' },
                        { id: 'flashcard-blitz', name: 'Flashcard Blitz', description: 'Answer flashcards quickly before time runs out' },
                        { id: 'word-builder', name: 'Word Builder', description: 'Solve word puzzles related to the topic' },
                        { id: 'true-false', name: 'True or False', description: 'Determine whether statements are true or false' },
                        { id: 'quiz-duel', name: 'Quiz Duel', description: 'Multiple choice quiz competition' }
                      ].map(type => (
                        <SelectItem key={type.id} value={type.id}>
                          <div className="flex flex-col">
                            <span>{type.name}</span>
                            <span className="text-xs text-muted-foreground">{type.description}</span>
                          </div>
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="difficulty">Difficulty Level</Label>
                <Select
                  value={options.difficulty}
                  onValueChange={(value: any) => setOptions({...options, difficulty: value})}
                >
                  <SelectTrigger id="difficulty">
                    <SelectValue placeholder="Select difficulty" />
                  </SelectTrigger>
                  <SelectContent>
                    {difficultyOptions.map(option => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <Label htmlFor="numItems">Number of Items: {options.numItems}</Label>
              </div>
              <Slider
                id="numItems"
                min={4}
                max={15}
                step={1}
                value={[options.numItems]}
                onValueChange={(value) => setOptions({...options, numItems: value[0]})}
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Few (4)</span>
                <span>Many (15)</span>
              </div>
            </div>
            
            <Button 
              onClick={handleGenerate} 
              className="w-full mt-4"
              disabled={generateMutation.isPending}
            >
              {generateMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Gamepad className="mr-2 h-4 w-4" />
                  Generate Educational Game
                </>
              )}
            </Button>
          </TabsContent>
          
          <TabsContent value="preview" className="pt-4">
            {generatedGame ? (
              <GamePreview game={generatedGame} onBack={() => setActiveTab('generator')} />
            ) : (
              <div className="text-center py-8">
                <HelpCircle className="mx-auto h-12 w-12 text-muted-foreground opacity-50" />
                <h3 className="mt-4 text-lg font-medium">No Game Generated Yet</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Generate a game first to see the preview
                </p>
              </div>
            )}
            
            {generatedGame && (
              <div className="mt-4 flex justify-between">
                <Button variant="outline" onClick={() => setActiveTab('generator')}>
                  Edit Settings
                </Button>
                <Button>
                  <BookOpen className="mr-2 h-4 w-4" />
                  Add to Lesson
                </Button>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}