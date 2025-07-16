import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useLocation } from 'wouter';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Book, BookOpen, Globe, X } from 'lucide-react';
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
  const [, navigate] = useLocation();
  const [step, setStep] = useState<'type' | 'details'>('type');
  const [selectedType, setSelectedType] = useState<string>('');
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    hashtags: [] as string[],
    // Language Learning specific fields
    targetLanguage: '',
    nativeLanguage: '',
    difficultyLevel: '',
    learningGoals: '',
    focusAreas: [] as string[],
    culturalContext: '',
    immersionLevel: '',
    expectedOutcomes: '',
    // Standard Course specific fields
    category: '',
    duration: '',
    prerequisites: '',
    learningOutcomes: ''
  });
  const [hashtagInput, setHashtagInput] = useState('');

  const handleTypeSelect = (typeId: string) => {
    if (typeId === 'language-learning') {
      // Direct redirect to the new language course creator
      navigate('/course-creator');
      return;
    }
    setSelectedType(typeId);
    setStep('details');
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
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

    // Validate theme-specific required fields
    if (selectedType === 'language-learning') {
      if (!formData.targetLanguage || !formData.nativeLanguage || !formData.difficultyLevel || !formData.immersionLevel || formData.focusAreas.length === 0) {
        toast({
          title: "Missing Information",
          description: "Please fill in all required language learning fields including focus areas and immersion level.",
          variant: "destructive",
        });
        return;
      }
    }

    if (selectedType === 'standard') {
      if (!formData.category) {
        toast({
          title: "Missing Information",
          description: "Please select a category for your course.",
          variant: "destructive",
        });
        return;
      }
    }

    onComplete({
      title: formData.title,
      description: formData.description,
      hashtags: formData.hashtags,
      lessonTheme: selectedType,
      // Pass all additional fields
      ...formData
    });
  };

  const selectedCourseType = courseTypes.find(type => type.id === selectedType);

  if (step === 'type') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-4xl"
        >
          <Card className="shadow-xl border-emerald-200">
            <CardHeader className="text-center pb-8 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-t-lg">
              <CardTitle className="text-3xl font-bold mb-2">
                Create New Course
              </CardTitle>
              <p className="text-emerald-100 text-lg">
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
                      <Card className="h-full border-2 border-transparent hover:border-emerald-300 transition-all duration-300 hover:shadow-lg">
                        <CardContent className="p-6">
                          <div className={`w-16 h-16 rounded-full bg-gradient-to-br ${type.color} flex items-center justify-center mb-4 shadow-lg`}>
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
                                <div className="w-2 h-2 bg-emerald-500 rounded-full mr-2"></div>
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
                  className="px-8 border-emerald-300 text-emerald-700 hover:bg-emerald-50"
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

  const getThemeColors = () => {
    if (selectedType === 'language-learning') {
      return {
        background: 'from-emerald-50 via-teal-50 to-cyan-50',
        cardBorder: 'border-emerald-200',
        header: 'from-emerald-500 to-teal-600',
        headerText: 'text-emerald-100'
      };
    } else {
      return {
        background: 'from-blue-50 via-indigo-50 to-purple-50',
        cardBorder: 'border-blue-200',
        header: 'from-blue-500 to-indigo-600',
        headerText: 'text-blue-100'
      };
    }
  };

  const themeColors = getThemeColors();

  return (
    <div className={`min-h-screen bg-gradient-to-br ${themeColors.background} flex items-center justify-center p-6`}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-2xl"
      >
        <Card className={`shadow-xl ${themeColors.cardBorder}`}>
          <CardHeader className={`text-center pb-6 bg-gradient-to-r ${themeColors.header} text-white rounded-t-lg`}>
            <CardTitle className="text-2xl font-bold mb-2">
              Course Details
            </CardTitle>
            {selectedCourseType && (
              <div className={`flex items-center justify-center gap-2 ${themeColors.headerText}`}>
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
                className="w-full border-emerald-300 focus:ring-emerald-500"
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
                className="w-full min-h-[120px] border-emerald-300 focus:ring-emerald-500"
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
                  className="flex-1 border-emerald-300 focus:ring-emerald-500"
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addHashtag();
                    }
                  }}
                />
                <Button onClick={addHashtag} variant="outline" className="border-emerald-300 text-emerald-700 hover:bg-emerald-50">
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

            {/* Language Learning Specific Fields */}
            {selectedType === 'language-learning' && (
              <div className="space-y-6 pt-6 border-t border-emerald-200">
                <h3 className="text-lg font-semibold text-emerald-800 mb-4 flex items-center gap-2">
                  <Globe className="w-5 h-5" />
                  Language Learning Details
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="targetLanguage" className="text-sm font-medium text-gray-700">
                      Target Language *
                    </Label>
                    <select
                      id="targetLanguage"
                      name="targetLanguage"
                      value={formData.targetLanguage}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-emerald-300 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="">Select language</option>
                      <option value="english">English</option>
                      <option value="spanish">Spanish</option>
                      <option value="french">French</option>
                      <option value="german">German</option>
                      <option value="italian">Italian</option>
                      <option value="portuguese">Portuguese</option>
                      <option value="polish">Polish</option>
                      <option value="russian">Russian</option>
                      <option value="chinese">Chinese</option>
                      <option value="japanese">Japanese</option>
                      <option value="korean">Korean</option>
                      <option value="arabic">Arabic</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="nativeLanguage" className="text-sm font-medium text-gray-700">
                      Native Language *
                    </Label>
                    <select
                      id="nativeLanguage"
                      name="nativeLanguage"
                      value={formData.nativeLanguage}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-emerald-300 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="">Select language</option>
                      <option value="english">English</option>
                      <option value="spanish">Spanish</option>
                      <option value="french">French</option>
                      <option value="german">German</option>
                      <option value="italian">Italian</option>
                      <option value="portuguese">Portuguese</option>
                      <option value="polish">Polish</option>
                      <option value="russian">Russian</option>
                      <option value="chinese">Chinese</option>
                      <option value="japanese">Japanese</option>
                      <option value="korean">Korean</option>
                      <option value="arabic">Arabic</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="difficultyLevel" className="text-sm font-medium text-gray-700">
                    Difficulty Level *
                  </Label>
                  <select
                    id="difficultyLevel"
                    name="difficultyLevel"
                    value={formData.difficultyLevel}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-emerald-300 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="">Select level</option>
                    <option value="A1">A1 - Beginner</option>
                    <option value="A2">A2 - Elementary</option>
                    <option value="B1">B1 - Intermediate</option>
                    <option value="B2">B2 - Upper Intermediate</option>
                    <option value="C1">C1 - Advanced</option>
                    <option value="C2">C2 - Proficient</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="focusAreas" className="text-sm font-medium text-gray-700">
                    Focus Areas *
                  </Label>
                  <div className="grid grid-cols-2 gap-2">
                    {['Speaking', 'Listening', 'Reading', 'Writing', 'Grammar', 'Vocabulary', 'Pronunciation', 'Culture'].map((area) => (
                      <label key={area} className="flex items-center space-x-2 text-sm">
                        <input
                          type="checkbox"
                          checked={formData.focusAreas.includes(area)}
                          onChange={(e) => {
                            const newAreas = e.target.checked
                              ? [...formData.focusAreas, area]
                              : formData.focusAreas.filter(a => a !== area);
                            setFormData(prev => ({ ...prev, focusAreas: newAreas }));
                          }}
                          className="rounded border-emerald-300 text-emerald-600 focus:ring-emerald-500"
                        />
                        <span className="text-gray-700">{area}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="immersionLevel" className="text-sm font-medium text-gray-700">
                    Immersion Level *
                  </Label>
                  <select
                    id="immersionLevel"
                    name="immersionLevel"
                    value={formData.immersionLevel}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-emerald-300 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="">Select immersion level</option>
                    <option value="beginner">Beginner - Guided learning with native language support</option>
                    <option value="intermediate">Intermediate - Balanced approach with gradual immersion</option>
                    <option value="advanced">Advanced - Full immersion with minimal native language</option>
                    <option value="native">Native - Complete immersion, target language only</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="culturalContext" className="text-sm font-medium text-gray-700">
                    Cultural Context
                  </Label>
                  <Textarea
                    id="culturalContext"
                    name="culturalContext"
                    value={formData.culturalContext}
                    onChange={handleInputChange}
                    placeholder="Cultural themes, traditions, or contexts to include in the course..."
                    className="w-full min-h-[80px] border-emerald-300 focus:ring-emerald-500"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="expectedOutcomes" className="text-sm font-medium text-gray-700">
                    Expected Learning Outcomes
                  </Label>
                  <Textarea
                    id="expectedOutcomes"
                    name="expectedOutcomes"
                    value={formData.expectedOutcomes}
                    onChange={handleInputChange}
                    placeholder="What specific abilities will students gain? (e.g., 'Students will be able to hold 10-minute conversations about daily routines')"
                    className="w-full min-h-[80px] border-emerald-300 focus:ring-emerald-500"
                  />
                </div>
              </div>
            )}

            {/* Standard Course Specific Fields */}
            {selectedType === 'standard' && (
              <div className="space-y-6 pt-6 border-t border-blue-200">
                <h3 className="text-lg font-semibold text-blue-800 mb-4 flex items-center gap-2">
                  <Book className="w-5 h-5" />
                  Course Details
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="category" className="text-sm font-medium text-gray-700">
                      Category *
                    </Label>
                    <select
                      id="category"
                      name="category"
                      value={formData.category}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-blue-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Select category</option>
                      <option value="programming">Programming</option>
                      <option value="business">Business</option>
                      <option value="design">Design</option>
                      <option value="marketing">Marketing</option>
                      <option value="photography">Photography</option>
                      <option value="music">Music</option>
                      <option value="science">Science</option>
                      <option value="mathematics">Mathematics</option>
                      <option value="history">History</option>
                      <option value="literature">Literature</option>
                      <option value="health">Health & Wellness</option>
                      <option value="cooking">Cooking</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="duration" className="text-sm font-medium text-gray-700">
                      Estimated Duration
                    </Label>
                    <select
                      id="duration"
                      name="duration"
                      value={formData.duration}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-blue-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Select duration</option>
                      <option value="1-2 hours">1-2 hours</option>
                      <option value="3-5 hours">3-5 hours</option>
                      <option value="6-10 hours">6-10 hours</option>
                      <option value="11-20 hours">11-20 hours</option>
                      <option value="21+ hours">21+ hours</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="prerequisites" className="text-sm font-medium text-gray-700">
                    Prerequisites
                  </Label>
                  <Textarea
                    id="prerequisites"
                    name="prerequisites"
                    value={formData.prerequisites}
                    onChange={handleInputChange}
                    placeholder="What should students know before taking this course?"
                    className="w-full min-h-[80px] border-blue-300 focus:ring-blue-500"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="learningOutcomes" className="text-sm font-medium text-gray-700">
                    Learning Outcomes
                  </Label>
                  <Textarea
                    id="learningOutcomes"
                    name="learningOutcomes"
                    value={formData.learningOutcomes}
                    onChange={handleInputChange}
                    placeholder="What will students be able to do after completing this course?"
                    className="w-full min-h-[80px] border-blue-300 focus:ring-blue-500"
                  />
                </div>
              </div>
            )}

            <div className="flex justify-between pt-6">
              <Button 
                variant="outline" 
                onClick={() => setStep('type')}
                className={`px-6 ${selectedType === 'language-learning' 
                  ? 'border-emerald-300 text-emerald-700 hover:bg-emerald-50' 
                  : 'border-blue-300 text-blue-700 hover:bg-blue-50'}`}
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
              <Button 
                onClick={handleSubmit}
                className={`px-8 ${selectedType === 'language-learning' 
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700' 
                  : 'bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700'} text-white`}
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