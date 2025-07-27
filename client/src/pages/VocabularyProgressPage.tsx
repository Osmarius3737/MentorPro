import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import VocabularyDashboard from '@/components/VocabularyDashboard';
import { BookOpen, Globe, ArrowLeft } from 'lucide-react';
import { Link } from 'wouter';

const languages = [
  { id: 'en', name: 'English', flag: '🇺🇸' },
  { id: 'es', name: 'Spanish', flag: '🇪🇸' },
  { id: 'fr', name: 'French', flag: '🇫🇷' },
  { id: 'de', name: 'German', flag: '🇩🇪' },
  { id: 'it', name: 'Italian', flag: '🇮🇹' },
  { id: 'pt', name: 'Portuguese', flag: '🇵🇹' },
  { id: 'ru', name: 'Russian', flag: '🇷🇺' },
  { id: 'zh', name: 'Chinese', flag: '🇨🇳' },
  { id: 'ja', name: 'Japanese', flag: '🇯🇵' },
  { id: 'ko', name: 'Korean', flag: '🇰🇷' },
  { id: 'ar', name: 'Arabic', flag: '🇸🇦' },
  { id: 'fa', name: 'Persian', flag: '🇮🇷' }
];

export default function VocabularyProgressPage() {
  const [selectedLanguage, setSelectedLanguage] = useState<string>('');

  if (selectedLanguage) {
    const language = languages.find(l => l.id === selectedLanguage);
    if (!language) return null;

    return (
      <VocabularyDashboard 
        languageId={language.id}
        languageName={language.name}
        flag={language.flag}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <Link href="/dashboard">
            <Button variant="ghost" className="mb-4 text-gray-600 hover:text-gray-900">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Dashboard
            </Button>
          </Link>
          
          <div className="flex items-center gap-3 mb-4">
            <BookOpen className="h-8 w-8 text-emerald-600" />
            <h1 className="text-4xl font-bold text-gray-900">Vocabulary Progress</h1>
          </div>
          <p className="text-gray-600 text-lg">
            Track your vocabulary learning progress with advanced spaced repetition algorithms
          </p>
        </div>

        {/* Language Selection */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Globe className="h-5 w-5 text-emerald-600" />
              Select Your Language
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <p className="text-gray-600">
                Choose a language to view your vocabulary progress and start practicing with spaced repetition.
              </p>
              
              <Select value={selectedLanguage} onValueChange={setSelectedLanguage}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Choose a language to start learning..." />
                </SelectTrigger>
                <SelectContent>
                  {languages.map((language) => (
                    <SelectItem key={language.id} value={language.id}>
                      <div className="flex items-center gap-2">
                        <span>{language.flag}</span>
                        <span>{language.name}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Features Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-emerald-100 rounded-lg">
                  <BookOpen className="h-6 w-6 text-emerald-600" />
                </div>
                <h3 className="font-semibold">Smart Reviews</h3>
              </div>
              <p className="text-gray-600 text-sm">
                SM2 algorithm optimizes review timing based on your performance, ensuring efficient learning.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Globe className="h-6 w-6 text-blue-600" />
                </div>
                <h3 className="font-semibold">Multi-Language</h3>
              </div>
              <p className="text-gray-600 text-sm">
                Support for 12 languages with native script support and cultural context.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <ArrowLeft className="h-6 w-6 text-purple-600" />
                </div>
                <h3 className="font-semibold">Progress Tracking</h3>
              </div>
              <p className="text-gray-600 text-sm">
                Detailed analytics show your learning progress, streaks, and vocabulary growth.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Getting Started */}
        <Card>
          <CardHeader>
            <CardTitle>Getting Started</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-6 h-6 bg-emerald-600 text-white rounded-full flex items-center justify-center text-sm font-bold">
                  1
                </div>
                <div>
                  <h4 className="font-medium">Choose Your Language</h4>
                  <p className="text-gray-600 text-sm">Select the language you want to learn from the dropdown above.</p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-6 h-6 bg-emerald-600 text-white rounded-full flex items-center justify-center text-sm font-bold">
                  2
                </div>
                <div>
                  <h4 className="font-medium">Add Your First Words</h4>
                  <p className="text-gray-600 text-sm">Start with sample words or add your own vocabulary to begin learning.</p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-6 h-6 bg-emerald-600 text-white rounded-full flex items-center justify-center text-sm font-bold">
                  3
                </div>
                <div>
                  <h4 className="font-medium">Practice Daily</h4>
                  <p className="text-gray-600 text-sm">Review words when they're due and watch your vocabulary grow with spaced repetition.</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}