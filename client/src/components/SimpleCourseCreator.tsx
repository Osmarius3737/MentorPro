import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, BookOpen, Globe, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface SimpleCourseCreatorProps {
  onComplete: (courseData: {
    title: string;
    description: string;
    hashtags: string[];
    lessonTheme: string;
  }) => void;
  onCancel: () => void;
}

const courseTypes = [
  {
    id: 'standard',
    name: 'Standard Course',
    description: 'Traditional course format with lessons, quizzes, and text content',
    icon: BookOpen,
    color: 'from-blue-500 to-indigo-600',
    features: ['Text lessons', 'Quizzes', 'Progress tracking', 'Certificates']
  },
  {
    id: 'language-learning',
    name: 'Language Learning',
    description: 'Interactive language immersion with comprehensible input methodology',
    icon: Globe,
    color: 'from-emerald-500 to-teal-600',
    features: ['Video CI', 'Interactive comics', 'Podcast listening', 'Cultural context']
  }
];

export default function SimpleCourseCreator({ onComplete, onCancel }: SimpleCourseCreatorProps) {
  console.log('🎯 SimpleCourseCreator component loaded!');
  
  const { toast } = useToast();
  const [step, setStep] = useState<'type' | 'details'>('type');
  const [selectedType, setSelectedType] = useState<string>('');
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    hashtags: [] as string[]
  });
  const [hashtagInput, setHashtagInput] = useState('');

  const handleTypeSelect = (typeId: string) => {
    setSelectedType(typeId);
    setStep('details');
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const addHashtag = () => {
    const tag = hashtagInput.trim().toLowerCase();
    if (tag && !formData.hashtags.includes(tag)) {
      setFormData(prev => ({ 
        ...prev, 
        hashtags: [...prev.hashtags, tag] 
      }));
      setHashtagInput('');
    }
  };

  const removeHashtag = (tagToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      hashtags: prev.hashtags.filter(tag => tag !== tagToRemove)
    }));
  };

  const handleSubmit = () => {
    if (!formData.title.trim() || !formData.description.trim()) {
      toast({
        title: "Missing Information",
        description: "Please fill in title and description.",
        variant: "destructive",
      });
      return;
    }

    onComplete({
      title: formData.title,
      description: formData.description,
      hashtags: formData.hashtags,
      lessonTheme: selectedType
    });
  };

  const selectedCourseType = courseTypes.find(type => type.id === selectedType);

  if (step === 'type') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-4xl"
        >
          <Card className="shadow-xl">
            <CardHeader className="text-center pb-8">
              <CardTitle className="text-3xl font-bold text-gray-900 mb-2">
                Create New Course
              </CardTitle>
              <p className="text-gray-600 text-lg">
                Choose your course type to get started
              </p>
            </CardHeader>
            <CardContent className="p-8">
              <div className="grid md:grid-cols-2 gap-6">
                {courseTypes.map((type) => {
                  const IconComponent = type.icon;
                  return (
                    <motion.div
                      key={type.id}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleTypeSelect(type.id)}
                      className="cursor-pointer"
                    >
                      <Card className="h-full border-2 border-transparent hover:border-blue-300 transition-all duration-300">
                        <CardContent className="p-6">
                          <div className={`w-16 h-16 rounded-full bg-gradient-to-br ${type.color} flex items-center justify-center mb-4`}>
                            <IconComponent className="w-8 h-8 text-white" />
                          </div>
                          <h3 className="text-xl font-semibold text-gray-900 mb-2">
                            {type.name}
                          </h3>
                          <p className="text-gray-600 mb-4">
                            {type.description}
                          </p>
                          <div className="space-y-2">
                            {type.features.map((feature, index) => (
                              <div key={index} className="flex items-center text-sm text-gray-600">
                                <div className="w-2 h-2 bg-blue-500 rounded-full mr-2"></div>
                                {feature}
                              </div>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  );
                })}
              </div>
              
              <div className="flex justify-center mt-8">
                <Button 
                  variant="outline" 
                  onClick={onCancel}
                  className="px-8"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-2xl"
      >
        <Card className="shadow-xl">
          <CardHeader className="text-center pb-6">
            <CardTitle className="text-2xl font-bold text-gray-900 mb-2">
              Course Details
            </CardTitle>
            {selectedCourseType && (
              <div className="flex items-center justify-center gap-2 text-sm text-gray-600">
                <selectedCourseType.icon className="w-4 h-4" />
                {selectedCourseType.name}
              </div>
            )}
          </CardHeader>
          <CardContent className="p-8 space-y-6">
            <div className="space-y-2">
              <Label htmlFor="title" className="text-sm font-medium text-gray-700">
                Course Title *
              </Label>
              <Input
                id="title"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                placeholder="Enter course title"
                className="w-full"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description" className="text-sm font-medium text-gray-700">
                Course Description *
              </Label>
              <Textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Describe what students will learn..."
                className="w-full min-h-[120px]"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="hashtags" className="text-sm font-medium text-gray-700">
                Hashtags (Optional)
              </Label>
              <div className="flex gap-2">
                <Input
                  id="hashtags"
                  value={hashtagInput}
                  onChange={(e) => setHashtagInput(e.target.value)}
                  placeholder="Enter hashtag"
                  className="flex-1"
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addHashtag();
                    }
                  }}
                />
                <Button onClick={addHashtag} variant="outline">
                  Add
                </Button>
              </div>
              {formData.hashtags.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {formData.hashtags.map((tag, index) => (
                    <Badge key={index} variant="secondary" className="flex items-center gap-1">
                      #{tag}
                      <X
                        className="w-3 h-3 cursor-pointer"
                        onClick={() => removeHashtag(tag)}
                      />
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-between pt-6">
              <Button 
                variant="outline" 
                onClick={() => setStep('type')}
                className="px-6"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
              <Button 
                onClick={handleSubmit}
                className="px-8"
              >
                Create Course
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}