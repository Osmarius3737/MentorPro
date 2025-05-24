import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Lightbulb, BookOpen, FileText, Brain, Sparkles } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';

interface ComplexityExplainerProps {
  content: string;
  contentType?: 'text' | 'code' | 'quiz' | 'mixed';
}

interface ExplanationResult {
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  simplifiedExplanation: string;
  keyPoints: string[];
  confidenceScore: number;
  illustration: 'lightbulb' | 'book' | 'text' | 'brain' | 'sparkles';
}

const difficultyColors = {
  beginner: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100',
  intermediate: 'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-100',
  advanced: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100',
};

const illustrations = {
  lightbulb: <Lightbulb className="w-12 h-12 text-amber-500" />,
  book: <BookOpen className="w-12 h-12 text-blue-500" />,
  text: <FileText className="w-12 h-12 text-purple-500" />,
  brain: <Brain className="w-12 h-12 text-pink-500" />,
  sparkles: <Sparkles className="w-12 h-12 text-teal-500" />,
};

const ComplexityExplainer: React.FC<ComplexityExplainerProps> = ({
  content,
  contentType = 'mixed',
}) => {
  const { toast } = useToast();
  const [isExplaining, setIsExplaining] = useState(false);
  const [explanation, setExplanation] = useState<ExplanationResult | null>(null);

  const handleExplain = async () => {
    if (!content.trim()) {
      toast({
        title: "Empty Content",
        description: "Please add some content before requesting an explanation.",
        variant: "destructive",
      });
      return;
    }

    setIsExplaining(true);
    try {
      const response = await fetch('/api/ai/explain-complexity', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          content,
          contentType
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to explain content complexity');
      }

      const result = await response.json();
      setExplanation(result);
    } catch (error) {
      console.error('Error explaining content complexity:', error);
      toast({
        title: "Explanation Failed",
        description: error instanceof Error ? error.message : "Failed to explain content complexity",
        variant: "destructive",
      });
    } finally {
      setIsExplaining(false);
    }
  };

  const renderIllustration = () => {
    if (!explanation) return null;
    return (
      <div className="flex justify-center items-center mb-4">
        {illustrations[explanation.illustration]}
      </div>
    );
  };

  return (
    <Card className="w-full shadow-md border-0 bg-white/50 backdrop-blur-sm dark:bg-gray-900/50">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg font-semibold flex items-center">
          <Sparkles className="w-5 h-5 mr-2 text-primary" />
          Content Complexity Explainer
        </CardTitle>
        <CardDescription>
          Get a simplified explanation of complex content in one click
        </CardDescription>
      </CardHeader>
      
      <CardContent>
        {explanation ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Badge 
                className={`${difficultyColors[explanation.difficulty]} px-3 py-1 text-sm font-medium rounded-full`}
              >
                {explanation.difficulty.charAt(0).toUpperCase() + explanation.difficulty.slice(1)} Level
              </Badge>
              <span className="text-sm text-muted-foreground">
                Confidence: {Math.round(explanation.confidenceScore * 100)}%
              </span>
            </div>
            
            {renderIllustration()}
            
            <div className="p-4 bg-primary/5 rounded-lg">
              <h4 className="font-medium mb-2">Simplified Explanation:</h4>
              <p className="text-sm">{explanation.simplifiedExplanation}</p>
            </div>
            
            <div>
              <h4 className="font-medium mb-2">Key Points:</h4>
              <ul className="list-disc pl-5 space-y-1">
                {explanation.keyPoints.map((point, index) => (
                  <li key={index} className="text-sm">{point}</li>
                ))}
              </ul>
            </div>
          </div>
        ) : (
          <div className="py-4 text-center text-muted-foreground">
            Click the button below to get a simplified explanation
          </div>
        )}
      </CardContent>
      
      <CardFooter>
        <Button 
          onClick={handleExplain} 
          disabled={isExplaining} 
          className="w-full"
          variant="default"
        >
          {isExplaining ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Explaining...
            </>
          ) : (
            'Explain This Content'
          )}
        </Button>
      </CardFooter>
    </Card>
  );
};

export default ComplexityExplainer;