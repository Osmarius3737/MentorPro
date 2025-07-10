import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, ArrowRight, Sparkles, Hash, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface CourseCreationWizardProps {
  onComplete: (courseData: {
    title: string;
    description: string;
    hashtags: string[];
    lessonTheme: string;
  }) => void;
  onCancel: () => void;
}

const courseThemes = [
  {
    id: 'standard',
    name: 'Standard Learning',
    description: 'Traditional course format with lessons and quizzes',
    icon: '📚',
    color: 'from-blue-600 to-indigo-600',
    features: ['Text lessons', 'Quizzes', 'Progress tracking']
  },
  {
    id: 'language-learning',
    name: 'Language Learning',
    description: 'Interactive reading with comprehensible input methodology',
    icon: '🌍',
    color: 'from-emerald-600 to-cyan-600',
    features: ['Interactive reading', 'Vocabulary tracking', 'Comprehension quizzes']
  },
  {
    id: 'galaxy',
    name: 'Galaxy Adventure',
    description: 'Space-themed learning journey through the cosmos',
    icon: '🌌',
    color: 'from-purple-600 to-pink-600',
    features: ['Planet exploration', 'Cosmic quests', 'Star rewards']
  },
  {
    id: 'pixel-rpg',
    name: 'Pixel RPG Quest',
    description: 'Gamified RPG learning with heroes, quests, and adventures',
    icon: '⚔️',
    color: 'from-amber-600 to-red-600',
    features: ['Hero creation', 'Biome exploration', 'XP & leveling']
  },
  {
    id: 'dna',
    name: 'DNA Explorer',
    description: 'Molecular-themed discoveries and genetic adventures',
    icon: '🧬',
    color: 'from-green-600 to-teal-600',
    features: ['Molecular structures', 'Gene sequences', 'Bio rewards']
  }
];

export default function CourseCreationWizard({ onComplete, onCancel }: CourseCreationWizardProps) {
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    hashtags: [] as string[],
    lessonTheme: ''
  });
  const [hashtagInput, setHashtagInput] = useState('');

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name: string, value: string) => {
    console.log('Theme selection:', name, value);
    setFormData(prev => {
      const newData = { ...prev, [name]: value };
      console.log('Updated formData:', newData);
      return newData;
    });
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

  const handleNext = () => {
    if (currentStep === 1) {
      if (!formData.title.trim() || !formData.description.trim() || formData.hashtags.length === 0) {
        toast({
          title: "Missing Information",
          description: "Please fill in all fields and add at least one hashtag before continuing.",
          variant: "destructive",
        });
        return;
      }
    }
    
    if (currentStep === 2) {
      if (!formData.lessonTheme) {
        toast({
          title: "Select Theme",
          description: "Please choose a theme for your course.",
          variant: "destructive",
        });
        return;
      }
    }

    if (currentStep < 3) {
      setCurrentStep(currentStep + 1);
    } else {
      // Complete the wizard
      onComplete({
        title: formData.title,
        description: formData.description,
        hashtags: formData.hashtags,
        lessonTheme: formData.lessonTheme
      });
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    } else {
      onCancel();
    }
  };

  const selectedTheme = courseThemes.find(theme => theme.id === formData.lessonTheme);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 flex items-center justify-center p-6">
      <div className="w-full max-w-4xl">
        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-center space-x-8">
            {[1, 2, 3].map((step) => (
              <div key={step} className="flex items-center">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold ${
                  step === currentStep
                    ? 'bg-blue-600 text-white'
                    : step < currentStep
                    ? 'bg-green-600 text-white'
                    : 'bg-gray-200 text-gray-600'
                }`}>
                  {step < currentStep ? '✓' : step}
                </div>
                {step < 3 && (
                  <div className={`w-16 h-1 ${
                    step < currentStep ? 'bg-green-600' : 'bg-gray-200'
                  }`} />
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-center mt-4">
            <div className="text-center">
              <h2 className="text-lg font-semibold text-gray-900">
                {currentStep === 1 && 'Course Details'}
                {currentStep === 2 && 'Choose Theme'}
                {currentStep === 3 && 'Ready to Create'}
              </h2>
              <p className="text-sm text-gray-600">
                Step {currentStep} of 3
              </p>
            </div>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {/* Step 1: Basic Information */}
          {currentStep === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <Card className="shadow-lg">
                <CardHeader>
                  <CardTitle className="text-center">Course Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <Label htmlFor="title">Course Title *</Label>
                    <Input
                      id="title"
                      name="title"
                      value={formData.title}
                      onChange={handleInputChange}
                      placeholder="Enter your course title..."
                      className="mt-2"
                    />
                  </div>

                  <div>
                    <Label htmlFor="description">Description *</Label>
                    <Textarea
                      id="description"
                      name="description"
                      value={formData.description}
                      onChange={handleInputChange}
                      placeholder="Describe what students will learn..."
                      rows={4}
                      className="mt-2"
                    />
                  </div>

                  <div>
                    <Label htmlFor="hashtags">Hashtags *</Label>
                    <div className="mt-2 space-y-3">
                      <div className="flex gap-2">
                        <Input
                          id="hashtags"
                          value={hashtagInput}
                          onChange={(e) => setHashtagInput(e.target.value)}
                          placeholder="Enter a hashtag (e.g., javascript, beginner)"
                          onKeyPress={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              addHashtag();
                            }
                          }}
                          className="flex-1"
                        />
                        <Button
                          type="button"
                          onClick={addHashtag}
                          variant="outline"
                          size="sm"
                          className="whitespace-nowrap"
                        >
                          <Hash className="h-4 w-4 mr-1" />
                          Add
                        </Button>
                      </div>
                      
                      {formData.hashtags.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {formData.hashtags.map((tag, index) => (
                            <Badge
                              key={index}
                              variant="secondary"
                              className="flex items-center gap-1 px-3 py-1"
                            >
                              #{tag}
                              <button
                                type="button"
                                onClick={() => removeHashtag(tag)}
                                className="ml-1 hover:text-red-500"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </Badge>
                          ))}
                        </div>
                      )}
                      
                      <p className="text-sm text-gray-500">
                        Add hashtags to help others discover your course. Press Enter or click Add to add each tag.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Step 2: Theme Selection */}
          {currentStep === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <Card className="shadow-lg">
                <CardHeader>
                  <CardTitle className="text-center">Choose Your Learning Experience</CardTitle>
                  <p className="text-center text-gray-600">
                    Select a theme that matches your teaching style
                  </p>
                </CardHeader>
                <CardContent>
                  <div className="mb-4 text-sm text-gray-600">
                    Current selection: {formData.lessonTheme || 'None'}
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {courseThemes.map((theme) => (
                      <motion.div
                        key={theme.id}
                        className={`p-6 rounded-lg border-2 cursor-pointer transition-all ${
                          formData.lessonTheme === theme.id
                            ? 'border-blue-500 bg-blue-50 shadow-lg'
                            : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-md'
                        }`}
                        onClick={() => {
                          console.log('Clicked theme:', theme.id);
                          handleSelectChange('lessonTheme', theme.id);
                        }}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <div className="text-center">
                          <div className={`text-4xl mb-3 p-4 rounded-full bg-gradient-to-r ${theme.color} inline-block`}>
                            {theme.icon}
                          </div>
                          <h3 className="text-lg font-bold text-gray-900 mb-2">
                            {theme.name}
                          </h3>
                          <p className="text-sm text-gray-600 mb-4">
                            {theme.description}
                          </p>
                          <div className="space-y-1">
                            {theme.features.map((feature, index) => (
                              <div key={index} className="text-xs text-gray-500 flex items-center justify-center">
                                <span className="w-1 h-1 bg-gray-400 rounded-full mr-2"></span>
                                {feature}
                              </div>
                            ))}
                          </div>
                        </div>
                        {formData.lessonTheme === theme.id && (
                          <div className="mt-3 text-center text-blue-600 text-sm font-medium">
                            ✓ Selected
                          </div>
                        )}
                      </motion.div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Step 3: Confirmation */}
          {currentStep === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <Card className="shadow-lg">
                <CardHeader>
                  <CardTitle className="text-center flex items-center justify-center gap-2">
                    <Sparkles className="w-6 h-6 text-yellow-500" />
                    Ready to Create Your Course!
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="bg-gray-50 rounded-lg p-6 space-y-4">
                    <h3 className="font-semibold text-gray-900">Course Summary</h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label className="text-sm text-gray-600">Title</Label>
                        <p className="font-medium">{formData.title}</p>
                      </div>
                      
                      <div>
                        <Label className="text-sm text-gray-600">Hashtags</Label>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {formData.hashtags.map((tag, index) => (
                            <Badge key={index} variant="secondary" className="text-xs">
                              #{tag}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div>
                      <Label className="text-sm text-gray-600">Description</Label>
                      <p className="text-sm">{formData.description}</p>
                    </div>

                    {selectedTheme && (
                      <div className="flex items-center gap-4 p-4 bg-white rounded-lg border">
                        <div className={`text-2xl p-3 rounded-full bg-gradient-to-r ${selectedTheme.color}`}>
                          {selectedTheme.icon}
                        </div>
                        <div>
                          <h4 className="font-medium">{selectedTheme.name}</h4>
                          <p className="text-sm text-gray-600">{selectedTheme.description}</p>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="text-center text-sm text-gray-600">
                    You'll be taken to the course editor to add lessons and content
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Navigation */}
        <div className="flex justify-between mt-8">
          <Button variant="outline" onClick={handleBack}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            {currentStep === 1 ? 'Cancel' : 'Back'}
          </Button>
          
          <Button onClick={handleNext} className="bg-blue-600 hover:bg-blue-700">
            {currentStep === 3 ? (
              <>
                <Sparkles className="w-4 h-4 mr-2" />
                Create Course
              </>
            ) : (
              <>
                Next
                <ArrowRight className="w-4 h-4 ml-2" />
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}