import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { Coins, Sparkles, CreditCard, Activity, TrendingUp } from 'lucide-react';

interface CreditCosts {
  flashcard: { basic: number; high: number; premium: number };
  quiz: { basic: number; high: number; premium: number };
  text: { basic: number; high: number; premium: number };
  lesson: { basic: number; high: number; premium: number };
}

interface CreditInfo {
  balance: number;
  transactions: Array<{
    description: string;
    creditsCost: number;
    createdAt: string;
    operationType: string;
    aiModel: string;
  }>;
}

export default function CreditSystemDemo() {
  const [creditCosts, setCreditCosts] = useState<CreditCosts | null>(null);
  const [creditInfo, setCreditInfo] = useState<CreditInfo | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedContent, setGeneratedContent] = useState<string>('');
  const { toast } = useToast();

  useEffect(() => {
    fetchCreditCosts();
    fetchCreditInfo();
  }, []);

  const fetchCreditCosts = async () => {
    try {
      const response = await apiRequest('GET', '/api/credits/cost-estimates');
      const data = await response.json();
      setCreditCosts(data);
    } catch (error) {
      console.error('Failed to fetch credit costs:', error);
    }
  };

  const fetchCreditInfo = async () => {
    try {
      const response = await apiRequest('GET', '/api/credits/balance');
      const data = await response.json();
      setCreditInfo(data);
    } catch (error) {
      console.error('Failed to fetch credit info:', error);
    }
  };

  const handleGenerateContent = async (operation: string, quality: 'basic' | 'high' | 'premium') => {
    setIsGenerating(true);
    try {
      const response = await apiRequest('POST', '/api/ai-advanced-generation', {
        operation: 'custom_generate',
        inputMode: 'prompt',
        difficulty: 'beginner',
        tone: 'conversational',
        contentLanguage: 'en',
        targetBlockType: operation,
        length: 'medium',
        quality: quality,
        textOrContext: 'Create educational content about renewable energy',
        customPrompt: `Generate a ${operation} about renewable energy sources`,
        settings: {
          includeDefinitions: true,
          citationsMode: false,
          creativeTwist: false
        }
      });

      const result = await response.json();
      
      if (result.success) {
        setGeneratedContent(JSON.stringify(result.content, null, 2));
        toast({
          title: "Content Generated Successfully",
          description: `${result.metadata?.creditsRequired || 'Unknown'} credits used`,
        });
        // Refresh credit info after generation
        fetchCreditInfo();
      } else {
        toast({
          title: "Generation Failed",
          description: result.error || "Unknown error occurred",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Generation Error",
        description: "Failed to generate content",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const navigateToStore = () => {
    window.location.href = '/checkout/credits';
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Credit-Based AI Generator System
        </h1>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
          Complete integration of AI content generation with credit management and Stripe payments
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Credit Balance & Info */}
        <div className="lg:col-span-1">
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Coins className="mr-2 h-5 w-5 text-yellow-500" />
                Credit Balance
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-600 mb-4">
                {creditInfo?.balance || 0} Credits
              </div>
              <Button 
                onClick={navigateToStore}
                className="w-full"
                variant="outline"
              >
                <CreditCard className="mr-2 h-4 w-4" />
                Buy More Credits
              </Button>
            </CardContent>
          </Card>

          {/* Recent Transactions */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Activity className="mr-2 h-5 w-5 text-blue-500" />
                Recent Activity
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 max-h-64 overflow-y-auto">
                {creditInfo?.transactions?.slice(0, 5).map((tx, index) => (
                  <div key={index} className="flex justify-between items-center text-sm">
                    <div>
                      <p className="font-medium">{tx.operationType}</p>
                      <p className="text-gray-500">{tx.aiModel}</p>
                    </div>
                    <Badge variant={tx.creditsCost < 0 ? "default" : "secondary"}>
                      {tx.creditsCost < 0 ? '+' : '-'}{Math.abs(tx.creditsCost)}
                    </Badge>
                  </div>
                )) || (
                  <p className="text-gray-500 text-center">No transactions yet</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* AI Generation Interface */}
        <div className="lg:col-span-2">
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Sparkles className="mr-2 h-5 w-5 text-purple-500" />
                AI Content Generator
              </CardTitle>
              <CardDescription>
                Generate educational content with different quality levels
              </CardDescription>
            </CardHeader>
            <CardContent>
              {creditCosts && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {Object.entries(creditCosts).map(([type, costs]) => (
                    <div key={type} className="border rounded-lg p-4">
                      <h3 className="font-semibold text-lg mb-3 capitalize">
                        {type} Generation
                      </h3>
                      <div className="space-y-2">
                        {Object.entries(costs as Record<string, number>).map(([quality, cost]) => (
                          <div key={quality} className="flex justify-between items-center">
                            <div className="flex items-center space-x-2">
                              <Badge variant={quality === 'basic' ? 'secondary' : quality === 'high' ? 'default' : 'destructive'}>
                                {quality}
                              </Badge>
                              <span className="text-sm text-gray-600">
                                {cost} credits
                              </span>
                            </div>
                            <Button
                              size="sm"
                              onClick={() => handleGenerateContent(type, quality as 'basic' | 'high' | 'premium')}
                              disabled={isGenerating || !creditInfo || creditInfo.balance < (cost as number)}
                              variant="outline"
                            >
                              Generate
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Generated Content Display */}
          {generatedContent && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <TrendingUp className="mr-2 h-5 w-5 text-green-500" />
                  Generated Content
                </CardTitle>
              </CardHeader>
              <CardContent>
                <pre className="bg-gray-50 p-4 rounded-lg text-sm overflow-auto max-h-64">
                  {generatedContent}
                </pre>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <Separator className="my-8" />

      {/* System Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Credit Packages</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm">
              <li>• 500 Credits - $9.99</li>
              <li>• 1,200 Credits - $19.99</li>
              <li>• 2,500 Credits - $39.99</li>
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">AI Quality Levels</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm">
              <li>• Basic: GPT-3.5 Turbo</li>
              <li>• High: GPT-4 Turbo</li>
              <li>• Premium: GPT-4</li>
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">System Features</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm">
              <li>• Real-time credit tracking</li>
              <li>• Automatic cost calculation</li>
              <li>• Stripe payment integration</li>
              <li>• Transaction history</li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}