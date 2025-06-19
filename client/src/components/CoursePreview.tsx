import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  Play, 
  BookOpen, 
  Clock, 
  Users, 
  Star, 
  Award,
  ChevronRight,
  Lock,
  CheckCircle,
  Eye,
  Heart
} from 'lucide-react';

interface Course {
  id: number;
  title: string;
  description: string;
  thumbnail?: string;
  authorName: string;
  authorAvatar?: string;
  price: number;
  estimatedTime: string;
  rating: number;
  enrollmentCount: number;
  categoryName: string;
  hashtags: string[];
  lessonTheme: string;
}

interface Lesson {
  id: number;
  title: string;
  content: any;
  order: number;
  completed?: boolean;
  duration?: string;
  type?: 'text' | 'video' | 'quiz' | 'interactive';
}

interface CoursePreviewProps {
  course: Course;
  lessons: Lesson[];
  isEnrolled: boolean;
  userProgress?: number;
  onEnroll: () => void;
  onStartLesson: (lessonId: number) => void;
  onToggleFavorite?: () => void;
  isFavorite?: boolean;
  mode: 'student' | 'preview';
}

const CoursePreview: React.FC<CoursePreviewProps> = ({
  course,
  lessons,
  isEnrolled,
  userProgress = 0,
  onEnroll,
  onStartLesson,
  onToggleFavorite,
  isFavorite = false,
  mode = 'student'
}) => {
  const [selectedLesson, setSelectedLesson] = useState<number | null>(null);

  const getThemeStyles = (theme: string) => {
    const themes = {
      standard: {
        bg: 'bg-gradient-to-br from-blue-50 to-indigo-100',
        accent: 'text-blue-600',
        border: 'border-blue-200'
      },
      'pixel-rpg': {
        bg: 'bg-gradient-to-br from-purple-900 to-blue-900',
        accent: 'text-yellow-400',
        border: 'border-purple-500'
      },
      galaxy: {
        bg: 'bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900',
        accent: 'text-cyan-400',
        border: 'border-purple-400'
      },
      dna: {
        bg: 'bg-gradient-to-br from-green-50 to-emerald-100',
        accent: 'text-green-600',
        border: 'border-green-200'
      }
    };
    return themes[theme as keyof typeof themes] || themes.standard;
  };

  const themeStyles = getThemeStyles(course.lessonTheme);

  const getLessonIcon = (lesson: Lesson) => {
    if (lesson.completed) return <CheckCircle className="h-4 w-4 text-green-500" />;
    if (!isEnrolled) return <Lock className="h-4 w-4 text-gray-400" />;
    
    switch (lesson.type) {
      case 'video': return <Play className="h-4 w-4 text-blue-500" />;
      case 'quiz': return <Award className="h-4 w-4 text-purple-500" />;
      default: return <BookOpen className="h-4 w-4 text-gray-600" />;
    }
  };

  const formatPrice = (price: number) => {
    if (price === 0) return 'Darmowy';
    return `${price} MC`;
  };

  const renderStars = (rating: number) => (
    <div className="flex items-center space-x-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`h-4 w-4 ${star <= rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`}
        />
      ))}
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {mode === 'preview' && (
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <Eye className="h-5 w-5 text-orange-600" />
            <span className="font-medium text-orange-800">Tryb podglądu</span>
          </div>
          <p className="text-sm text-orange-700 mt-1">
            Tak będzie wyglądać Twój kurs dla uczniów. To jest tylko podgląd - kurs nie jest jeszcze opublikowany.
          </p>
        </div>
      )}

      {/* Course Hero Section */}
      <Card className={`${themeStyles.bg} ${themeStyles.border} overflow-hidden`}>
        <CardContent className="p-0">
          <div className="relative">
            {course.thumbnail && (
              <div className="h-48 bg-cover bg-center" style={{ backgroundImage: `url(${course.thumbnail})` }}>
                <div className="absolute inset-0 bg-black bg-opacity-40"></div>
              </div>
            )}
            <div className="p-6 relative">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <Badge className="mb-2">{course.categoryName}</Badge>
                    <h1 className={`text-3xl font-bold ${themeStyles.accent}`}>{course.title}</h1>
                    <p className="text-gray-700 mt-2">{course.description}</p>
                  </div>

                  <div className="flex items-center space-x-4">
                    <Avatar>
                      <AvatarImage src={course.authorAvatar} />
                      <AvatarFallback>{course.authorName.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="font-medium">{course.authorName}</div>
                      <div className="text-sm text-gray-600">Instruktor</div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-4 text-sm">
                    <div className="flex items-center space-x-1">
                      <Clock className="h-4 w-4 text-gray-500" />
                      <span>{course.estimatedTime}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Users className="h-4 w-4 text-gray-500" />
                      <span>{course.enrollmentCount.toLocaleString()} uczniów</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      {renderStars(course.rating)}
                      <span>({course.rating.toFixed(1)})</span>
                    </div>
                  </div>

                  {course.hashtags.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {course.hashtags.map((tag, index) => (
                        <Badge key={index} variant="outline">#{tag}</Badge>
                      ))}
                    </div>
                  )}
                </div>

                <div className="space-y-4">
                  <Card className="bg-white/90 backdrop-blur">
                    <CardContent className="p-4">
                      <div className="text-center space-y-4">
                        <div className="text-2xl font-bold">{formatPrice(course.price)}</div>
                        
                        {isEnrolled ? (
                          <div className="space-y-3">
                            <div className="text-sm text-gray-600">
                              Postęp kursu: {userProgress}%
                            </div>
                            <Progress value={userProgress} className="w-full" />
                            <Button 
                              className="w-full"
                              onClick={() => {
                                const nextLesson = lessons.find(l => !l.completed);
                                if (nextLesson) onStartLesson(nextLesson.id);
                              }}
                            >
                              {userProgress > 0 ? 'Kontynuuj naukę' : 'Rozpocznij kurs'}
                            </Button>
                          </div>
                        ) : (
                          <Button 
                            className="w-full" 
                            onClick={onEnroll}
                            disabled={mode === 'preview'}
                          >
                            {course.price > 0 ? `Kup za ${formatPrice(course.price)}` : 'Zapisz się za darmo'}
                          </Button>
                        )}

                        {onToggleFavorite && (
                          <Button 
                            variant="outline" 
                            className="w-full"
                            onClick={onToggleFavorite}
                            disabled={mode === 'preview'}
                          >
                            <Heart className={`h-4 w-4 mr-2 ${isFavorite ? 'fill-red-500 text-red-500' : ''}`} />
                            {isFavorite ? 'Usuń z ulubionych' : 'Dodaj do ulubionych'}
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Course Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Lessons List */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <BookOpen className="h-5 w-5" />
              <span>Zawartość kursu ({lessons.length} lekcji)</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {lessons.map((lesson, index) => (
                <div
                  key={lesson.id}
                  className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-colors ${
                    selectedLesson === lesson.id 
                      ? 'bg-blue-50 border-blue-200' 
                      : 'hover:bg-gray-50'
                  } ${!isEnrolled && mode !== 'preview' ? 'opacity-60' : ''}`}
                  onClick={() => {
                    if (isEnrolled || mode === 'preview') {
                      setSelectedLesson(lesson.id);
                      onStartLesson(lesson.id);
                    }
                  }}
                >
                  <div className="flex items-center space-x-3">
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-gray-100">
                      {getLessonIcon(lesson)}
                    </div>
                    <div>
                      <div className="font-medium">{lesson.title}</div>
                      {lesson.duration && (
                        <div className="text-sm text-gray-600">{lesson.duration}</div>
                      )}
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-gray-400" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Course Info Sidebar */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Co się nauczysz</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm">
                <li className="flex items-start space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                  <span>Podstawowe koncepcje i terminologia</span>
                </li>
                <li className="flex items-start space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                  <span>Praktyczne zastosowanie wiedzy</span>
                </li>
                <li className="flex items-start space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                  <span>Rozwiązywanie problemów krok po kroku</span>
                </li>
                <li className="flex items-start space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                  <span>Przygotowanie do dalszej nauki</span>
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Wymagania</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-1 text-sm text-gray-600">
                <li>• Brak wcześniejszego doświadczenia</li>
                <li>• Chęć do nauki</li>
                <li>• Dostęp do komputera z internetem</li>
              </ul>
            </CardContent>
          </Card>

          {mode === 'preview' && (
            <Card className="border-orange-200 bg-orange-50">
              <CardHeader>
                <CardTitle className="text-lg text-orange-800">Podgląd</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-orange-700">
                  W trybie podglądu możesz zobaczyć, jak Twój kurs będzie wyglądać dla uczniów. 
                  Wszystkie funkcje są dostępne, ale żadne akcje nie zostaną zapisane.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default CoursePreview;