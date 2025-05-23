import { useState } from 'react';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import {
  Brain,
  Gauge,
  Loader2,
  CheckCircle,
  AlertCircle,
  Sparkles,
  MessageSquareWarning
} from 'lucide-react';

interface DifficultyAnalysisResult {
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  confidenceScore: number;
  analysis: string;
  recommendations: string[];
}

interface ContentAdjustmentResult {
  adjustedContent: string;
  changesSummary: string;
}

interface AIDifficultyAdjusterProps {
  content: string;
  contentType?: 'text' | 'code' | 'quiz' | 'mixed';
  onContentChange?: (newContent: string) => void;
  currentDifficulty?: string;
}

const AIDifficultyAdjuster = ({
  content,
  contentType = 'mixed',
  onContentChange,
  currentDifficulty = 'intermediate'
}: AIDifficultyAdjusterProps) => {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('analyze');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isAdjusting, setIsAdjusting] = useState(false);
  const [analysis, setAnalysis] = useState<DifficultyAnalysisResult | null>(null);
  const [targetDifficulty, setTargetDifficulty] = useState<'beginner' | 'intermediate' | 'advanced'>('intermediate');
  const [adjustedContent, setAdjustedContent] = useState<string | null>(null);
  const [changesSummary, setChangesSummary] = useState<string | null>(null);
  const [contentSample, setContentSample] = useState<string>(content.length > 1000 ? content.substring(0, 1000) + '...' : content);

  // Function to analyze content difficulty
  const handleAnalyze = async () => {
    if (!content.trim()) {
      toast({
        title: "Empty Content",
        description: "Please add some content before analyzing difficulty.",
        variant: "destructive",
      });
      return;
    }

    setIsAnalyzing(true);
    try {
      const response = await fetch('/api/ai/analyze-difficulty', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          content,
          contentType
        }),
      });

      const data = await response.json();
      
      if (!response.ok) {
        // Handle error but check if we have simulated response for demonstration
        if (data.simulatedResponse) {
          setAnalysis(data.simulatedResponse);
          setTargetDifficulty(data.simulatedResponse.difficulty);
          
          toast({
            title: "Simulated Analysis",
            description: "Using simulated data as OpenAI API is not configured.",
          });
        } else {
          throw new Error(data.error || 'Failed to analyze content');
        }
      } else {
        setAnalysis(data);
        setTargetDifficulty(data.difficulty);
        
        toast({
          title: "Analysis Complete",
          description: `Content analyzed as ${data.difficulty} level.`,
        });
      }
    } catch (error) {
      console.error("Error analyzing content:", error);
      toast({
        title: "Analysis Failed",
        description: "Unable to analyze content. Please try again later.",
        variant: "destructive",
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Function to adjust content difficulty
  const handleAdjust = async () => {
    if (!content.trim()) {
      toast({
        title: "Empty Content",
        description: "Please add some content before adjusting difficulty.",
        variant: "destructive",
      });
      return;
    }

    setIsAdjusting(true);
    try {
      const currentLevel = analysis?.difficulty || currentDifficulty;
      
      const response = await fetch('/api/ai/adjust-difficulty', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          content,
          currentDifficulty: currentLevel,
          targetDifficulty,
          contentType
        }),
      });

      const data = await response.json();
      
      if (!response.ok) {
        // Handle error but check if we have simulated response for demonstration
        if (data.simulatedResponse) {
          setAdjustedContent(data.simulatedResponse.adjustedContent);
          setChangesSummary(data.simulatedResponse.changesSummary);
          
          toast({
            title: "Simulated Adjustment",
            description: "Using simulated data as OpenAI API is not configured.",
          });
        } else {
          throw new Error(data.error || 'Failed to adjust content');
        }
      } else {
        setAdjustedContent(data.adjustedContent);
        setChangesSummary(data.changesSummary);
        
        toast({
          title: "Adjustment Complete",
          description: `Content adjusted to ${targetDifficulty} level.`,
        });
      }
    } catch (error) {
      console.error("Error adjusting content:", error);
      toast({
        title: "Adjustment Failed",
        description: "Unable to adjust content difficulty. Please try again later.",
        variant: "destructive",
      });
    } finally {
      setIsAdjusting(false);
    }
  };

  // Function to apply the adjusted content
  const handleApplyChanges = () => {
    if (adjustedContent && onContentChange) {
      onContentChange(adjustedContent);
      
      toast({
        title: "Changes Applied",
        description: "The adjusted content has been applied to your lesson.",
      });
    }
  };

  // Function to get confidence color based on score
  const getConfidenceColor = (score: number) => {
    if (score >= 0.7) return "bg-green-500";
    if (score >= 0.4) return "bg-yellow-500";
    return "bg-red-500";
  };

  // Function to get badge color for difficulty level
  const getDifficultyBadgeColor = (level: string) => {
    switch (level) {
      case 'beginner': return 'bg-blue-100 text-blue-800';
      case 'intermediate': return 'bg-yellow-100 text-yellow-800';
      case 'advanced': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center">
          <Brain className="mr-2 h-5 w-5" />
          AI Difficulty Adjuster
        </CardTitle>
        <CardDescription>
          Analyze and adjust the difficulty level of your lesson content
        </CardDescription>
      </CardHeader>
      
      <CardContent>
        <div className="flex space-x-4 mb-6">
          <Button 
            variant={activeTab === 'analyze' ? "default" : "outline"}
            className="flex-1"
            onClick={() => setActiveTab('analyze')}
            disabled={isAnalyzing || isAdjusting}
          >
            <Gauge className="mr-2 h-4 w-4" />
            Analyze
          </Button>
          <Button 
            variant={activeTab === 'adjust' ? "default" : "outline"}
            className="flex-1"
            onClick={() => setActiveTab('adjust')}
            disabled={!analysis || isAnalyzing || isAdjusting}
          >
            <Sparkles className="mr-2 h-4 w-4" />
            Adjust
          </Button>
        </div>
          
        {/* Analysis Tab */}
        {activeTab === 'analyze' && (
          <div className="space-y-4">
            <div>
              <h3 className="text-sm font-medium mb-2">Content Sample</h3>
              <div className="border rounded-md p-3 bg-gray-50 text-sm max-h-48 overflow-y-auto whitespace-pre-wrap">
                {contentSample}
              </div>
            </div>
            
            <div>
              <h3 className="text-sm font-medium mb-2">Content Type</h3>
              <select 
                className="w-full p-2 border rounded"
                disabled={isAnalyzing}
                defaultValue={contentType}
              >
                <option value="text">Text</option>
                <option value="code">Code</option>
                <option value="quiz">Quiz</option>
                <option value="mixed">Mixed Content</option>
              </select>
            </div>
            
            {analysis && (
              <div className="space-y-4">
                <Separator />
                
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-medium">Detected Difficulty</h3>
                    <div className="flex items-center mt-1">
                      <Badge className={getDifficultyBadgeColor(analysis.difficulty)}>
                        {analysis.difficulty.charAt(0).toUpperCase() + analysis.difficulty.slice(1)}
                      </Badge>
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="font-medium text-right">Confidence</h3>
                    <div className="flex items-center justify-end mt-1">
                      <span className="text-sm mr-2">
                        {Math.round(analysis.confidenceScore * 100)}%
                      </span>
                      <div className="w-24 h-2 rounded-full bg-gray-200">
                        <div 
                          className={`h-2 rounded-full ${getConfidenceColor(analysis.confidenceScore)}`}
                          style={{ width: `${analysis.confidenceScore * 100}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h3 className="font-medium">Analysis</h3>
                  <p className="text-sm text-gray-700 mt-1">{analysis.analysis}</p>
                </div>
                
                <div>
                  <h3 className="font-medium">Recommendations</h3>
                  <ul className="text-sm text-gray-700 mt-1 list-disc pl-5 space-y-1">
                    {analysis.recommendations.map((rec, index) => (
                      <li key={index}>{rec}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
            
            {!analysis && !isAnalyzing && (
              <Alert className="bg-blue-50 border-blue-200">
                <MessageSquareWarning className="h-4 w-4 text-blue-600" />
                <AlertTitle>Analysis Required</AlertTitle>
                <AlertDescription>
                  Click the Analyze button to have AI assess the difficulty level of your content.
                </AlertDescription>
              </Alert>
            )}

            <Button
              onClick={handleAnalyze}
              disabled={isAnalyzing || !content}
              className="w-full mt-4"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Gauge className="mr-2 h-4 w-4" />
                  Analyze Difficulty
                </>
              )}
            </Button>
          </div>
        )}
        
        {/* Adjust Tab */}
        {activeTab === 'adjust' && analysis && (
          <div className="space-y-4">
            <div>
              <h3 className="text-sm font-medium mb-2">Current Difficulty</h3>
              <Badge className={getDifficultyBadgeColor(analysis.difficulty)}>
                {analysis.difficulty.charAt(0).toUpperCase() + analysis.difficulty.slice(1)}
              </Badge>
            </div>
            
            <div>
              <h3 className="text-sm font-medium mb-2">Target Difficulty</h3>
              <RadioGroup 
                value={targetDifficulty} 
                onValueChange={(value) => 
                  setTargetDifficulty(value as 'beginner' | 'intermediate' | 'advanced')
                }
                className="flex space-x-4"
                disabled={isAdjusting}
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="beginner" id="beginner" />
                  <Label htmlFor="beginner">Beginner</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="intermediate" id="intermediate" />
                  <Label htmlFor="intermediate">Intermediate</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="advanced" id="advanced" />
                  <Label htmlFor="advanced">Advanced</Label>
                </div>
              </RadioGroup>
            </div>
            
            {adjustedContent && (
              <div className="space-y-4 mt-4">
                <Separator />
                
                <div>
                  <h3 className="font-medium">Changes Summary</h3>
                  <p className="text-sm text-gray-700 mt-1">{changesSummary}</p>
                </div>
                
                <div>
                  <h3 className="font-medium">Adjusted Content Preview</h3>
                  <div className="border rounded-md p-3 bg-gray-50 text-sm max-h-48 overflow-y-auto mt-1 whitespace-pre-wrap">
                    {adjustedContent.length > 1000 
                      ? adjustedContent.substring(0, 1000) + '...' 
                      : adjustedContent
                    }
                  </div>
                </div>
                
                <Alert className="bg-green-50 border-green-200">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <AlertTitle>Adjustment Complete</AlertTitle>
                  <AlertDescription>
                    Review the changes and apply them to your lesson if they look good.
                  </AlertDescription>
                </Alert>
              </div>
            )}
            
            {!adjustedContent && !isAdjusting && (
              <Alert className="bg-yellow-50 border-yellow-200">
                <AlertCircle className="h-4 w-4 text-yellow-600" />
                <AlertTitle>Ready to Adjust</AlertTitle>
                <AlertDescription>
                  Select your target difficulty level and click the Adjust button to
                  have AI modify your content accordingly.
                </AlertDescription>
              </Alert>
            )}

            <div className="mt-4">
              {adjustedContent ? (
                <Button
                  onClick={handleApplyChanges}
                  className="w-full"
                  disabled={!onContentChange}
                >
                  <CheckCircle className="mr-2 h-4 w-4" />
                  Apply Changes
                </Button>
              ) : (
                <Button
                  onClick={handleAdjust}
                  disabled={isAdjusting || !content || analysis?.difficulty === targetDifficulty}
                  className="w-full"
                >
                  {isAdjusting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Adjusting...
                    </>
                  ) : (
                    <>
                      <Sparkles className="mr-2 h-4 w-4" />
                      Adjust Difficulty
                    </>
                  )}
                </Button>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default AIDifficultyAdjuster;