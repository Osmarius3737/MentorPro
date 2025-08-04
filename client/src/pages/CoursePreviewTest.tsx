import { useEffect, useState } from 'react';
import { useParams } from 'wouter';
import { useAuth } from '@/components/AuthProvider';
import { Card, CardContent } from '@/components/ui/card';

export default function CoursePreviewTest() {
  const { courseId } = useParams<{ courseId: string }>();
  const { user, isAuthenticated } = useAuth();
  const [debugInfo, setDebugInfo] = useState<any>({});

  useEffect(() => {
    console.log('🔍 CoursePreviewTest Component Loaded');
    console.log('User:', user);
    console.log('Course ID:', courseId);
    console.log('Authenticated:', isAuthenticated);
    
    setDebugInfo({
      courseId,
      userId: user?.id,
      isAuthenticated,
      timestamp: new Date().toISOString()
    });
  }, [user, courseId, isAuthenticated]);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Course Preview Test Page</h1>
        
        {/* ALWAYS VISIBLE DEBUG BOX */}
        <Card className="mb-8 border-4 border-red-500 bg-red-50">
          <CardContent className="p-6">
            <h2 className="text-xl font-bold text-red-800 mb-4">🚨 MANDATORY DEBUG INFO 🚨</h2>
            <div className="space-y-2 text-sm">
              <div><strong>Course ID:</strong> {courseId || 'NOT SET'}</div>
              <div><strong>User Object:</strong> {user ? JSON.stringify(user, null, 2) : 'NULL/UNDEFINED'}</div>
              <div><strong>User ID:</strong> {user?.id || 'NOT SET'}</div>
              <div><strong>Is Authenticated:</strong> {isAuthenticated ? 'YES' : 'NO'}</div>
              <div><strong>Component Rendered At:</strong> {debugInfo.timestamp || 'NOT SET'}</div>
              <div><strong>This box should ALWAYS be visible</strong></div>
            </div>
          </CardContent>
        </Card>

        <p>If you can see this text and the red debug box above, the component is working.</p>
      </div>
    </div>
  );
}