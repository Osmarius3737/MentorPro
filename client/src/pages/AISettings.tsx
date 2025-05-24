import { useState } from 'react';
import { useAuth } from '@/components/AuthProvider';
import { useToast } from '@/hooks/use-toast';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { 
  CheckCircle, 
  XCircle, 
  Loader2, 
  Settings, 
  Sparkles, 
  AlertCircle 
} from 'lucide-react';

/**
 * AI Settings page to verify and test OpenAI API connections
 */
const AISettings = () => {
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{
    success: boolean;
    message: string;
    details?: string;
    apiKeyPreview?: string;
  } | null>(null);

  // Test OpenAI API connection
  const testOpenAIConnection = async () => {
    setTesting(true);
    setTestResult(null);
    
    try {
      const response = await fetch('/api/ai/test-openai-connection', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      const data = await response.json();
      
      setTestResult({
        success: data.success,
        message: data.message,
        details: data.success ? `API Key: ${data.api_key_preview} - Response: ${data.response_preview}` : data.error,
        apiKeyPreview: data.api_key_preview
      });
      
      toast({
        title: data.success ? 'Connection Successful' : 'Connection Failed',
        description: data.message,
        variant: data.success ? 'default' : 'destructive',
      });
    } catch (error) {
      console.error('Error testing OpenAI connection:', error);
      setTestResult({
        success: false,
        message: 'Failed to test connection',
        details: error instanceof Error ? error.message : 'Unknown error'
      });
      
      toast({
        title: 'Connection Test Failed',
        description: 'There was an error testing the OpenAI connection.',
        variant: 'destructive',
      });
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="container mx-auto py-10">
      <h1 className="text-3xl font-bold mb-6">AI Integration Settings</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Sparkles className="mr-2 h-5 w-5 text-purple-500" />
              OpenAI Connection
            </CardTitle>
            <CardDescription>
              Test your connection to OpenAI's API for AI-powered content generation
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600 mb-4">
              Your OpenAI API key is stored securely as an environment variable. 
              Use this tool to verify that your connection is working properly.
            </p>
            
            {testResult && (
              <Alert className={`mb-4 ${testResult.success ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
                {testResult.success ? (
                  <CheckCircle className="h-4 w-4 text-green-600" />
                ) : (
                  <XCircle className="h-4 w-4 text-red-600" />
                )}
                <AlertTitle>{testResult.success ? 'Connection Successful' : 'Connection Failed'}</AlertTitle>
                <AlertDescription>
                  {testResult.message}
                  {testResult.details && (
                    <div className="text-xs mt-2 text-gray-600">
                      {testResult.details}
                    </div>
                  )}
                </AlertDescription>
              </Alert>
            )}
            
            <div className="space-y-2">
              <div className="flex items-center">
                <Settings className="h-4 w-4 text-gray-500 mr-2 flex-shrink-0" />
                <span className="text-sm">Tests basic connectivity to OpenAI's API</span>
              </div>
              <div className="flex items-center">
                <Settings className="h-4 w-4 text-gray-500 mr-2 flex-shrink-0" />
                <span className="text-sm">Verifies your API key is valid</span>
              </div>
              <div className="flex items-center">
                <Settings className="h-4 w-4 text-gray-500 mr-2 flex-shrink-0" />
                <span className="text-sm">Checks for quota and rate limit issues</span>
              </div>
            </div>
          </CardContent>
          <CardFooter>
            <Button 
              onClick={testOpenAIConnection} 
              disabled={testing}
              className="w-full"
            >
              {testing ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Testing Connection...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4" />
                  Test OpenAI Connection
                </>
              )}
            </Button>
          </CardFooter>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <AlertCircle className="mr-2 h-5 w-5 text-amber-500" />
              Troubleshooting
            </CardTitle>
            <CardDescription>
              Common issues and solutions for OpenAI API connectivity
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <h3 className="font-medium mb-1">API Key Issues</h3>
                <p className="text-sm text-gray-600">
                  Make sure your OpenAI API key is correct and has not expired. 
                  The key should start with "sk-" and contain a long string of characters.
                </p>
              </div>
              
              <div>
                <h3 className="font-medium mb-1">Quota Limitations</h3>
                <p className="text-sm text-gray-600">
                  Free trial accounts have limited quota. If you're seeing "quota exceeded" errors, 
                  you may need to upgrade your account or wait for the quota to reset.
                </p>
              </div>
              
              <div>
                <h3 className="font-medium mb-1">Connection Issues</h3>
                <p className="text-sm text-gray-600">
                  Network problems can prevent connections to the API. Ensure your server has 
                  internet access and can reach the OpenAI API endpoints.
                </p>
              </div>
              
              <div>
                <h3 className="font-medium mb-1">Rate Limiting</h3>
                <p className="text-sm text-gray-600">
                  OpenAI limits the number of requests you can make in a given timeframe. 
                  If you're making many requests quickly, you might hit these limits.
                </p>
              </div>
            </div>
          </CardContent>
          <CardFooter>
            <a 
              href="https://help.openai.com/en/articles/6891831-api-error-code-guidance" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-sm text-blue-600 hover:text-blue-800 hover:underline"
            >
              Learn more about OpenAI API errors and solutions
            </a>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
};

export default AISettings;