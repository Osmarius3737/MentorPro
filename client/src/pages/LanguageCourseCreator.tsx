import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useLocation, useRoute } from 'wouter';
import { apiRequest } from '@/lib/queryClient';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowLeft, BookOpen, Globe, Plus } from 'lucide-react';

const languageOptions = [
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
  { id: 'fa', name: 'Persian', flag: '🇮🇷' },
];

const formSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title must be less than 200 characters'),
  description: z.string().min(1, 'Description is required').max(1000, 'Description must be less than 1000 characters'),
  languageId: z.string().min(1, 'Language is required'),
  estimatedTime: z.number().min(1, 'Estimated time must be at least 1 hour').max(1000, 'Estimated time must be less than 1000 hours'),
  hashtags: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

export default function LanguageCourseCreator() {
  const [location, setLocation] = useLocation();
  const [match, params] = useRoute('/course-creator');
  const queryClient = useQueryClient();
  
  // Get URL parameters
  const urlParams = new URLSearchParams(location.split('?')[1] || '');
  const preselectedLanguage = urlParams.get('language');
  const courseType = urlParams.get('type') || 'language';
  
  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: '',
      description: '',
      languageId: preselectedLanguage || '',
      estimatedTime: 10,
      hashtags: '',
    },
  });

  const { data: user } = useQuery({
    queryKey: ['/api/user'],
  });

  const createCourseMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const courseData = {
        title: data.title,
        description: data.description,
        languageId: data.languageId,
        type: 'language',
        authorId: user?.id,
        categoryId: 1,
        price: 0,
        estimatedTime: data.estimatedTime,
        published: false,
        lessonTheme: 'language-learning',
        hashtags: data.hashtags ? data.hashtags.split(',').map(tag => tag.trim()).filter(Boolean) : [],
      };
      return apiRequest('/api/courses', {
        method: 'POST',
        body: JSON.stringify(courseData),
      });
    },
    onSuccess: (course) => {
      queryClient.invalidateQueries({ queryKey: ['/api/courses'] });
      setLocation(`/course-editor/${course.id}`);
    },
  });

  const onSubmit = (data: FormData) => {
    createCourseMutation.mutate(data);
  };

  const selectedLanguage = languageOptions.find(lang => lang.id === form.watch('languageId'));

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-50">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center space-x-4 mb-8">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setLocation('/dashboard')}
              className="flex items-center space-x-2"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Dashboard</span>
            </Button>
            <div className="flex items-center space-x-2">
              <Globe className="h-6 w-6 text-emerald-600" />
              <h1 className="text-3xl font-bold text-gray-900">Create Language Course</h1>
            </div>
          </div>

          <Card className="border-0 shadow-lg">
            <CardHeader className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white">
              <CardTitle className="flex items-center space-x-2">
                <BookOpen className="h-5 w-5" />
                <span>New Language Course</span>
              </CardTitle>
              <CardDescription className="text-emerald-100">
                Create an immersive language learning experience with AI-powered content generation
              </CardDescription>
            </CardHeader>
            <CardContent className="p-8">
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="title"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Course Title</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="e.g., Beginner Spanish Conversation"
                              {...field}
                              className="h-12"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="languageId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Target Language</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger className="h-12">
                                <SelectValue placeholder="Select a language">
                                  {selectedLanguage && (
                                    <div className="flex items-center space-x-2">
                                      <span className="text-lg">{selectedLanguage.flag}</span>
                                      <span>{selectedLanguage.name}</span>
                                    </div>
                                  )}
                                </SelectValue>
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {languageOptions.map((language) => (
                                <SelectItem key={language.id} value={language.id}>
                                  <div className="flex items-center space-x-2">
                                    <span className="text-lg">{language.flag}</span>
                                    <span>{language.name}</span>
                                  </div>
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Course Description</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Describe what students will learn in this course..."
                            className="min-h-[120px]"
                            {...field}
                          />
                        </FormControl>
                        <FormDescription>
                          Provide a detailed description of the course content, learning objectives, and target audience.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="estimatedTime"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Estimated Time (hours)</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              placeholder="10"
                              {...field}
                              onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                              className="h-12"
                            />
                          </FormControl>
                          <FormDescription>
                            How many hours will it take to complete this course?
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="hashtags"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Hashtags (optional)</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="beginner, conversation, travel"
                              {...field}
                              className="h-12"
                            />
                          </FormControl>
                          <FormDescription>
                            Separate hashtags with commas to help students find your course
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="flex justify-end space-x-4 pt-6">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setLocation('/dashboard')}
                      disabled={createCourseMutation.isPending}
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700"
                      disabled={createCourseMutation.isPending}
                    >
                      {createCourseMutation.isPending ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                          Creating Course...
                        </>
                      ) : (
                        <>
                          <Plus className="h-4 w-4 mr-2" />
                          Create Course
                        </>
                      )}
                    </Button>
                  </div>
                </form>
              </Form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}