import React from 'react';
import { GameGenerator } from '@/components/ai-tools/GameGenerator';
import { useAuth } from '@/components/AuthProvider';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AlertCircle, Gamepad2 } from 'lucide-react';
import { Link } from 'wouter';

export default function GameGeneratorPage() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="container py-10">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="container py-10">
        <Card className="w-full shadow-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-destructive" />
              Authentication Required
            </CardTitle>
            <CardDescription>
              You need to be logged in to use the Educational Game Generator
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center">
            <p className="mb-4 text-center">
              Please log in to create interactive educational games for your courses and lessons.
            </p>
            <Link href="/login">
              <Button>Log In</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container py-10">
      <div className="mb-10 space-y-2">
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
          <Gamepad2 className="h-8 w-8 text-primary" />
          Educational Game Generator
        </h1>
        <p className="text-muted-foreground">
          Create interactive educational games to enhance learning and increase engagement.
          These games can be added to your lessons or played independently.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8">
        <GameGenerator />
        
        <Card className="shadow-md">
          <CardHeader>
            <CardTitle>About Educational Games</CardTitle>
            <CardDescription>
              How games can improve learning outcomes
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <p>
                Educational games have been shown to significantly improve student engagement and knowledge retention.
                By incorporating elements of play, competition, and immediate feedback, games can make learning more
                effective and enjoyable.
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
                <div className="border rounded-lg p-4">
                  <h3 className="font-medium mb-2">Memory Match</h3>
                  <p className="text-sm text-muted-foreground">
                    Perfect for learning terms and definitions, helping students build connections between concepts.
                  </p>
                </div>
                
                <div className="border rounded-lg p-4">
                  <h3 className="font-medium mb-2">Quiz Games</h3>
                  <p className="text-sm text-muted-foreground">
                    Test knowledge and reinforce learning through interactive questions and challenges.
                  </p>
                </div>
                
                <div className="border rounded-lg p-4">
                  <h3 className="font-medium mb-2">Drag & Drop</h3>
                  <p className="text-sm text-muted-foreground">
                    Help students categorize and organize information in a visual, interactive way.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}