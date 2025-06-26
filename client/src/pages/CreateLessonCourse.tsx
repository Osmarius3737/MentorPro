import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { 
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  BookOpen, 
  Plus, 
  X, 
  Volume2, 
  Brain,
  Lightbulb,
  Hash,
  Globe,
  Users,
  Clock,
  Target
} from 'lucide-react';

const courseSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().min(1, 'Description is required'),
  targetLanguage: z.string().min(1, 'Target language is required'),
  difficulty: z.enum(['beginner', 'intermediate', 'advanced']),
  hashtags: z.array(z.string()).min(1, 'At least one hashtag is required'),
  estimatedTime: z.string().default('30 minutes'),
});

const lessonSchema = z.object({
  title: z.string().min(1, 'Lesson title is required'),
  lessonText: z.string().min(50, 'Lesson text must be at least 50 characters'),
  difficulty: z.enum(['beginner', 'intermediate', 'advanced']),
  targetWords: z.array(z.string()).min(1, 'At least one target word is required'),
  vocabulary: z.array(z.object({
    word: z.string(),
    translation: z.string(),
    definition: z.string(),
  })),
  comprehensionQuestions: z.array(z.object({
    question: z.string(),
    options: z.array(z.string()).length(4),
    correctAnswer: z.number().min(0).max(3),
    explanation: z.string().optional(),
  })).min(3, 'At least 3 comprehension questions are required'),
});

type CourseFormValues = z.infer<typeof courseSchema>;
type LessonFormValues = z.infer<typeof lessonSchema>;

const CreateLessonCourse = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [courseData, setCourseData] = useState<Partial<CourseFormValues>>({});
  const [lessons, setLessons] = useState<LessonFormValues[]>([]);
  const [currentHashtag, setCurrentHashtag] = useState('');
  const [currentTargetWord, setCurrentTargetWord] = useState('');
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Course form
  const courseForm = useForm<CourseFormValues>({
    resolver: zodResolver(courseSchema),
    defaultValues: {
      title: '',
      description: '',
      targetLanguage: 'english',
      difficulty: 'beginner',
      hashtags: [],
      estimatedTime: '30 minutes',
    },
  });

  // Lesson form
  const lessonForm = useForm<LessonFormValues>({
    resolver: zodResolver(lessonSchema),
    defaultValues: {
      title: '',
      lessonText: '',
      difficulty: 'beginner',
      targetWords: [],
      vocabulary: [],
      comprehensionQuestions: [
        {
          question: '',
          options: ['', '', '', ''],
          correctAnswer: 0,
          explanation: '',
        }
      ],
    },
  });

  // Create course mutation
  const createCourseMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest('POST', '/api/courses', data);
    },
    onSuccess: (course) => {
      toast({
        title: "Course Created",
        description: "Your lesson course has been created successfully!",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/courses'] });
      // Reset forms
      courseForm.reset();
      lessonForm.reset();
      setLessons([]);
      setCurrentStep(1);
    },
    onError: (error: any) => {
      toast({
        title: "Creation Failed",
        description: error.message || "Failed to create course",
        variant: "destructive",
      });
    },
  });

  // Handle course form submission
  const onCourseSubmit = (data: CourseFormValues) => {
    setCourseData(data);
    setCurrentStep(2);
  };

  // Handle lesson form submission
  const onLessonSubmit = (data: LessonFormValues) => {
    setLessons([...lessons, data]);
    lessonForm.reset();
    toast({
      title: "Lesson Added",
      description: `Lesson "${data.title}" has been added to the course.`,
    });
  };

  // Add hashtag
  const addHashtag = () => {
    if (currentHashtag.trim()) {
      const currentHashtags = courseForm.getValues('hashtags');
      if (!currentHashtags.includes(currentHashtag.trim())) {
        courseForm.setValue('hashtags', [...currentHashtags, currentHashtag.trim()]);
      }
      setCurrentHashtag('');
    }
  };

  // Remove hashtag
  const removeHashtag = (hashtag: string) => {
    const currentHashtags = courseForm.getValues('hashtags');
    courseForm.setValue('hashtags', currentHashtags.filter(h => h !== hashtag));
  };

  // Add target word
  const addTargetWord = () => {
    if (currentTargetWord.trim()) {
      const currentWords = lessonForm.getValues('targetWords');
      if (!currentWords.includes(currentTargetWord.trim())) {
        lessonForm.setValue('targetWords', [...currentWords, currentTargetWord.trim()]);
      }
      setCurrentTargetWord('');
    }
  };

  // Remove target word
  const removeTargetWord = (word: string) => {
    const currentWords = lessonForm.getValues('targetWords');
    lessonForm.setValue('targetWords', currentWords.filter(w => w !== word));
  };

  // Add vocabulary item
  const addVocabularyItem = () => {
    const currentVocab = lessonForm.getValues('vocabulary');
    lessonForm.setValue('vocabulary', [
      ...currentVocab,
      { word: '', translation: '', definition: '' }
    ]);
  };

  // Remove vocabulary item
  const removeVocabularyItem = (index: number) => {
    const currentVocab = lessonForm.getValues('vocabulary');
    lessonForm.setValue('vocabulary', currentVocab.filter((_, i) => i !== index));
  };

  // Add comprehension question
  const addComprehensionQuestion = () => {
    const currentQuestions = lessonForm.getValues('comprehensionQuestions');
    lessonForm.setValue('comprehensionQuestions', [
      ...currentQuestions,
      {
        question: '',
        options: ['', '', '', ''],
        correctAnswer: 0,
        explanation: '',
      }
    ]);
  };

  // Remove comprehension question
  const removeComprehensionQuestion = (index: number) => {
    const currentQuestions = lessonForm.getValues('comprehensionQuestions');
    lessonForm.setValue('comprehensionQuestions', currentQuestions.filter((_, i) => i !== index));
  };

  // Finalize course creation
  const createFinalCourse = async () => {
    if (lessons.length === 0) {
      toast({
        title: "No Lessons",
        description: "Please add at least one lesson to the course.",
        variant: "destructive",
      });
      return;
    }

    const finalCourseData = {
      ...courseData,
      courseType: 'lesson',
      lessons: lessons.map((lesson, index) => ({
        ...lesson,
        order: index + 1,
        wordCount: lesson.lessonText.split(' ').length,
        estimatedReadingTime: Math.max(1, Math.ceil(lesson.lessonText.split(' ').length / 200)),
      })),
    };

    createCourseMutation.mutate(finalCourseData);
  };

  return (
    <div className="container mx-auto py-8 px-4 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Create Lesson Course</h1>
        <p className="text-muted-foreground">
          Create an interactive language learning course with comprehensible input methodology
        </p>
      </div>

      {/* Progress Steps */}
      <div className="flex items-center mb-8">
        <div className={`flex items-center ${currentStep >= 1 ? 'text-blue-600' : 'text-gray-400'}`}>
          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
            currentStep >= 1 ? 'bg-blue-600 text-white' : 'bg-gray-200'
          }`}>
            1
          </div>
          <span className="ml-2 font-medium">Course Details</span>
        </div>
        <div className={`w-16 h-1 mx-4 ${currentStep >= 2 ? 'bg-blue-600' : 'bg-gray-200'}`} />
        <div className={`flex items-center ${currentStep >= 2 ? 'text-blue-600' : 'text-gray-400'}`}>
          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
            currentStep >= 2 ? 'bg-blue-600 text-white' : 'bg-gray-200'
          }`}>
            2
          </div>
          <span className="ml-2 font-medium">Add Lessons</span>
        </div>
        <div className={`w-16 h-1 mx-4 ${currentStep >= 3 ? 'bg-blue-600' : 'bg-gray-200'}`} />
        <div className={`flex items-center ${currentStep >= 3 ? 'text-blue-600' : 'text-gray-400'}`}>
          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
            currentStep >= 3 ? 'bg-blue-600 text-white' : 'bg-gray-200'
          }`}>
            3
          </div>
          <span className="ml-2 font-medium">Review & Publish</span>
        </div>
      </div>

      {/* Step 1: Course Details */}
      {currentStep === 1 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <BookOpen className="h-6 w-6 mr-2 text-blue-500" />
              Course Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...courseForm}>
              <form onSubmit={courseForm.handleSubmit(onCourseSubmit)} className="space-y-6">
                <FormField
                  control={courseForm.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Course Title</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Spanish for Beginners - Daily Life" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={courseForm.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Course Description</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Describe what students will learn in this course..."
                          className="min-h-[100px]"
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={courseForm.control}
                    name="targetLanguage"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Target Language</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select language" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="english">English</SelectItem>
                            <SelectItem value="spanish">Spanish</SelectItem>
                            <SelectItem value="french">French</SelectItem>
                            <SelectItem value="german">German</SelectItem>
                            <SelectItem value="italian">Italian</SelectItem>
                            <SelectItem value="portuguese">Portuguese</SelectItem>
                            <SelectItem value="japanese">Japanese</SelectItem>
                            <SelectItem value="korean">Korean</SelectItem>
                            <SelectItem value="chinese">Chinese</SelectItem>
                            <SelectItem value="persian">Persian</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={courseForm.control}
                    name="difficulty"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Difficulty Level</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select difficulty" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="beginner">Beginner (A1-A2)</SelectItem>
                            <SelectItem value="intermediate">Intermediate (B1-B2)</SelectItem>
                            <SelectItem value="advanced">Advanced (C1-C2)</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={courseForm.control}
                  name="estimatedTime"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Estimated Time per Lesson</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., 15-20 minutes" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Hashtags */}
                <div>
                  <FormLabel>Hashtags</FormLabel>
                  <div className="flex items-center space-x-2 mt-2">
                    <Input
                      placeholder="Add hashtag..."
                      value={currentHashtag}
                      onChange={(e) => setCurrentHashtag(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addHashtag())}
                    />
                    <Button type="button" onClick={addHashtag} size="sm">
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {courseForm.watch('hashtags').map((hashtag) => (
                      <Badge key={hashtag} variant="secondary" className="flex items-center gap-1">
                        <Hash className="h-3 w-3" />
                        {hashtag}
                        <X 
                          className="h-3 w-3 cursor-pointer" 
                          onClick={() => removeHashtag(hashtag)}
                        />
                      </Badge>
                    ))}
                  </div>
                </div>

                <Button type="submit" className="w-full">
                  Continue to Add Lessons
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      )}

      {/* Step 2: Add Lessons */}
      {currentStep === 2 && (
        <div className="space-y-6">
          {/* Added Lessons */}
          {lessons.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Added Lessons ({lessons.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {lessons.map((lesson, index) => (
                    <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <div className="font-medium">{lesson.title}</div>
                        <div className="text-sm text-muted-foreground">
                          {lesson.lessonText.split(' ').length} words • {lesson.targetWords.length} target words
                        </div>
                      </div>
                      <Badge variant="outline">{lesson.difficulty}</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Lesson Form */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Lightbulb className="h-6 w-6 mr-2 text-yellow-500" />
                Add New Lesson
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Form {...lessonForm}>
                <form onSubmit={lessonForm.handleSubmit(onLessonSubmit)} className="space-y-6">
                  <FormField
                    control={lessonForm.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Lesson Title</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., At the Coffee Shop" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={lessonForm.control}
                    name="lessonText"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Lesson Text</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Write the main text for comprehensible input (80-150 words recommended)..."
                            className="min-h-[200px]"
                            {...field} 
                          />
                        </FormControl>
                        <FormDescription>
                          Write clear, simple text appropriate for the target level. Focus on repetition of target vocabulary.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={lessonForm.control}
                    name="difficulty"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Lesson Difficulty</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select difficulty" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="beginner">Beginner</SelectItem>
                            <SelectItem value="intermediate">Intermediate</SelectItem>
                            <SelectItem value="advanced">Advanced</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Target Words */}
                  <div>
                    <FormLabel>Target Words</FormLabel>
                    <FormDescription>
                      Key vocabulary words that students should focus on in this lesson
                    </FormDescription>
                    <div className="flex items-center space-x-2 mt-2">
                      <Input
                        placeholder="Add target word..."
                        value={currentTargetWord}
                        onChange={(e) => setCurrentTargetWord(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTargetWord())}
                      />
                      <Button type="button" onClick={addTargetWord} size="sm">
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {lessonForm.watch('targetWords').map((word) => (
                        <Badge key={word} variant="secondary" className="flex items-center gap-1">
                          <Target className="h-3 w-3" />
                          {word}
                          <X 
                            className="h-3 w-3 cursor-pointer" 
                            onClick={() => removeTargetWord(word)}
                          />
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <Button type="submit" className="w-full">
                    Add Lesson
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>

          {/* Navigation */}
          <div className="flex justify-between">
            <Button variant="outline" onClick={() => setCurrentStep(1)}>
              Back to Course Details
            </Button>
            <Button 
              onClick={() => setCurrentStep(3)}
              disabled={lessons.length === 0}
            >
              Review & Publish
            </Button>
          </div>
        </div>
      )}

      {/* Step 3: Review & Publish */}
      {currentStep === 3 && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Course Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium mb-2">Course Details</h4>
                  <div className="space-y-2 text-sm">
                    <div><strong>Title:</strong> {courseData.title}</div>
                    <div><strong>Language:</strong> {courseData.targetLanguage}</div>
                    <div><strong>Difficulty:</strong> {courseData.difficulty}</div>
                    <div><strong>Lessons:</strong> {lessons.length}</div>
                  </div>
                </div>
                <div>
                  <h4 className="font-medium mb-2">Hashtags</h4>
                  <div className="flex flex-wrap gap-2">
                    {courseData.hashtags?.map((hashtag) => (
                      <Badge key={hashtag} variant="secondary">
                        #{hashtag}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-between">
            <Button variant="outline" onClick={() => setCurrentStep(2)}>
              Back to Lessons
            </Button>
            <Button 
              onClick={createFinalCourse}
              disabled={createCourseMutation.isPending}
              className="bg-green-600 hover:bg-green-700"
            >
              {createCourseMutation.isPending ? 'Creating...' : 'Create Course'}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CreateLessonCourse;