import React from 'react';
import { useLocation } from 'wouter';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft } from 'lucide-react';
import ThemeSelector from '@/components/themes/ThemeSelector';
import { ThemeProvider } from '@/components/themes/ThemeContext';

const ThemeSettings = () => {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const handleGoBack = () => {
    setLocation('/profile');
  };
  
  const handleSave = () => {
    toast({
      title: "Theme preferences saved",
      description: "Your theme settings have been saved successfully.",
    });
  };
  
  return (
    <ThemeProvider>
      <div className="container max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center mb-6">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={handleGoBack}
            className="mr-2"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <h1 className="text-2xl font-bold">Theme Settings</h1>
        </div>
        
        <div className="grid grid-cols-1 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Course Visualization Themes</CardTitle>
              <CardDescription>
                Choose how you want your courses and lessons to be displayed in the application.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ThemeSelector />
            </CardContent>
          </Card>
          
          <div className="flex justify-end mt-4">
            <Button onClick={handleGoBack} variant="outline" className="mr-2">
              Cancel
            </Button>
            <Button onClick={handleSave}>
              Save Preferences
            </Button>
          </div>
        </div>
      </div>
    </ThemeProvider>
  );
};

export default ThemeSettings;