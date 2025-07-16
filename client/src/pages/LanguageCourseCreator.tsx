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
import { ArrowLeft, BookOpen, Globe, Plus, Languages, Target, Clock, Hash } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';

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

const difficultyLevels = [
  { id: 'beginner', name: 'Beginner', description: 'No prior knowledge required' },
  { id: 'elementary', name: 'Elementary', description: 'Basic understanding of language' },
  { id: 'intermediate', name: 'Intermediate', description: 'Comfortable with basic conversations' },
  { id: 'advanced', name: 'Advanced', description: 'Fluent in most situations' },
  { id: 'expert', name: 'Expert', description: 'Native-level proficiency' },
];

const formSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title must be less than 200 characters'),
  description: z.string().min(1, 'Description is required').max(1000, 'Description must be less than 1000 characters'),
  languageId: z.string().min(1, 'Target language is required'),
  nativeLanguage: z.string().min(1, 'Native language is required'),
  difficultyLevel: z.string().min(1, 'Difficulty level is required'),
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
      nativeLanguage: 'en',
      difficultyLevel: 'beginner',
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
        metadata: {
          nativeLanguage: data.nativeLanguage,
          difficultyLevel: data.difficultyLevel,
        },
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
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-3xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLocation('/dashboard')}
              className="mb-6 text-gray-600 hover:text-gray-900"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Dashboard
            </Button>
          </div>

          {/* Form Card */}
          <Card className="border-0 shadow-lg bg-white overflow-hidden">
            <CardContent className="p-0">
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-0">
                  {/* Course Details Header */}
                  <div className="bg-emerald-500 text-white p-6 text-center">
                    <div className="flex items-center justify-center space-x-2 mb-2">
                      <Globe className="h-5 w-5" />
                      <h2 className="text-xl font-medium">Course Details</h2>
                    </div>
                    <div className="inline-flex items-center px-3 py-1 rounded-full bg-emerald-400 text-emerald-50 text-sm font-medium">
                      <Globe className="h-4 w-4 mr-1" />
                      Language Learning
                    </div>
                  </div>

                  {/* Form Content */}
                  <div className="p-8 space-y-8">
                    {/* Course Title */}
                    <FormField
                      control={form.control}
                      name="title"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm font-medium text-gray-700">Course Title *</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Enter course title"
                              {...field}
                              className="h-12 border-gray-300 focus:border-emerald-500 focus:ring-emerald-500 text-base"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Course Description */}
                    <FormField
                      control={form.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm font-medium text-gray-700">Course Description *</FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder="Describe what students will learn..."
                              className="min-h-[120px] border-gray-300 focus:border-emerald-500 focus:ring-emerald-500 text-base"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Hashtags */}
                    <FormField
                      control={form.control}
                      name="hashtags"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm font-medium text-gray-700">Hashtags (Optional)</FormLabel>
                          <div className="flex items-center space-x-2">
                            <FormControl>
                              <Input
                                placeholder="Enter hashtag"
                                className="h-12 border-gray-300 focus:border-emerald-500 focus:ring-emerald-500 text-base"
                                {...field}
                              />
                            </FormControl>
                            <Button type="button" variant="outline" size="default" className="text-emerald-600 border-emerald-300 h-12">
                              Add
                            </Button>
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Language Learning Details Section */}
                    <div className="space-y-6">
                      <div className="bg-gray-100 p-4 rounded-lg">
                        <div className="flex items-center justify-center space-x-2">
                          <Languages className="h-5 w-5 text-gray-700" />
                          <h2 className="text-lg font-medium text-gray-900">Language Learning Details</h2>
                        </div>
                      </div>

                      {/* Target and Native Language */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <FormField
                          control={form.control}
                          name="languageId"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-sm font-medium text-gray-700">Target Language *</FormLabel>
                              <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl>
                                  <SelectTrigger className="h-12 border-gray-300 focus:border-emerald-500 focus:ring-emerald-500">
                                    <SelectValue placeholder="Select language">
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

                        <FormField
                          control={form.control}
                          name="nativeLanguage"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-sm font-medium text-gray-700">Native Language *</FormLabel>
                              <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl>
                                  <SelectTrigger className="h-12 border-gray-300 focus:border-emerald-500 focus:ring-emerald-500">
                                    <SelectValue placeholder="Select language" />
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

                      {/* Difficulty Level */}
                      <FormField
                        control={form.control}
                        name="difficultyLevel"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-sm font-medium text-gray-700">Difficulty Level *</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                              <FormControl>
                                <SelectTrigger className="h-12 border-gray-300 focus:border-emerald-500 focus:ring-emerald-500">
                                  <SelectValue placeholder="Select level" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {difficultyLevels.map((level) => (
                                  <SelectItem key={level.id} value={level.id}>
                                    <div>
                                      <div className="font-medium">{level.name}</div>
                                      <div className="text-sm text-gray-500">{level.description}</div>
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

                    {/* Submit Button */}
                    <div className="flex justify-end space-x-4 pt-6 border-t">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setLocation('/dashboard')}
                        disabled={createCourseMutation.isPending}
                        className="h-12 px-6"
                      >
                        Cancel
                      </Button>
                      <Button
                        type="submit"
                        className="bg-emerald-600 hover:bg-emerald-700 h-12 px-6"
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