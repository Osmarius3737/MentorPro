import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, BookOpen, Globe, X, Sparkles, Rocket, Dna, Gamepad2 } from 'lucide-react';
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
    description: 'Traditional educational format perfect for academic subjects, professional training, and structured learning',
    icon: BookOpen,
    color: 'from-blue-500 to-indigo-600',
    features: [
      'Rich text lessons with multimedia support',
      'Interactive quizzes and assessments',
      'Progress tracking and analytics',
      'Downloadable certificates',
      'Discussion forums and Q&A',
      'Assignment submissions'
    ],
    bestFor: 'Academic courses, professional training, certification programs',
    examples: 'Mathematics, History, Business, Science, Technology',
    duration: '4-12 weeks',
    difficulty: 'Beginner to Advanced'
  },
  {
    id: 'language-learning',
    name: 'Language Learning',
    description: 'Immersive language acquisition using comprehensible input methodology and interactive multimedia',
    icon: Globe,
    color: 'from-emerald-500 to-teal-600',
    features: [
      'AI-generated Video CI with native speakers',
      'Interactive comic strips with dialogue',
      'Podcast listening with transcripts',
      'Cultural context and real-world scenarios',
      'Pronunciation practice and feedback',
      'Vocabulary building games'
    ],
    bestFor: 'Language learners of all levels, cultural immersion, conversation practice',
    examples: 'Spanish, French, German, Chinese, Japanese, Arabic',
    duration: '6-18 months',
    difficulty: 'A1 to C2 levels'
  },
  {
    id: 'galaxy',
    name: 'Galaxy Explorer',
    description: 'Space-themed learning adventure with missions, discoveries, and cosmic exploration',
    icon: Rocket,
    color: 'from-purple-500 to-pink-600',
    features: [
      'Mission-based learning quests',
      'Stellar dashboard and progress tracking',
      'Space experiments and simulations',
      'Captain\'s log journal system',
      'Cosmic achievements and rewards',
      'Interactive star maps and navigation'
    ],
    bestFor: 'Science education, astronomy, physics, engaging younger learners',
    examples: 'Astronomy, Physics, Space Science, STEM Education',
    duration: '8-16 weeks',
    difficulty: 'Intermediate'
  },
  {
    id: 'dna',
    name: 'DNA Laboratory',
    description: 'Molecular biology and genetics learning with virtual lab experiments and genome analysis',
    icon: Dna,
    color: 'from-green-500 to-cyan-600',
    features: [
      'Virtual laboratory experiments',
      'Genome analysis and visualization',
      'DNA sequencing simulations',
      'Lab notes and research journals',
      'Molecular structure interactions',
      'Genetic pathway explorations'
    ],
    bestFor: 'Biology, genetics, molecular science, medical education',
    examples: 'Biology, Genetics, Biochemistry, Medical Science',
    duration: '10-20 weeks',
    difficulty: 'Advanced'
  },
  {
    id: 'pixel-rpg',
    name: 'Pixel RPG Adventure',
    description: 'Gamified learning experience with heroes, quests, XP rewards, and skill progression',
    icon: Gamepad2,
    color: 'from-orange-500 to-red-600',
    features: [
      'Hero character progression',
      'Quest-based learning missions',
      'XP points and skill trees',
      'Boss battles and challenges',
      'Inventory and achievement system',
      'Multiplayer guild features'
    ],
    bestFor: 'Gamified education, engaging students, skill-based learning',
    examples: 'Programming, Math, History, Any subject with progression',
    duration: '6-12 weeks',
    difficulty: 'All levels'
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
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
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
                      <Card className="h-full border-2 border-transparent hover:border-blue-300 transition-all duration-300 shadow-lg">
                        <CardContent className="p-6">
                          <div className={`w-16 h-16 rounded-full bg-gradient-to-br ${type.color} flex items-center justify-center mb-4`}>
                            <IconComponent className="w-8 h-8 text-white" />
                          </div>
                          <h3 className="text-xl font-semibold text-gray-900 mb-2">
                            {type.name}
                          </h3>
                          <p className="text-gray-600 mb-4 text-sm leading-relaxed">
                            {type.description}
                          </p>
                          
                          <div className="mb-4">
                            <h4 className="font-semibold text-gray-800 text-sm mb-2">Key Features:</h4>
                            <div className="space-y-1">
                              {type.features.map((feature, index) => (
                                <div key={index} className="flex items-start text-xs text-gray-600">
                                  <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mr-2 mt-1.5 flex-shrink-0"></div>
                                  {feature}
                                </div>
                              ))}
                            </div>
                          </div>

                          <div className="mb-4">
                            <h4 className="font-semibold text-gray-800 text-sm mb-1">Best For:</h4>
                            <p className="text-xs text-gray-600 italic">{type.bestFor}</p>
                          </div>

                          <div className="mb-4">
                            <h4 className="font-semibold text-gray-800 text-sm mb-1">Examples:</h4>
                            <p className="text-xs text-gray-600">{type.examples}</p>
                          </div>

                          <div className="grid grid-cols-2 gap-3 mb-4">
                            <div className="bg-gray-50 rounded-lg p-2">
                              <h5 className="font-medium text-gray-700 text-xs mb-1">Duration:</h5>
                              <p className="text-xs text-gray-600">{type.duration}</p>
                            </div>
                            <div className="bg-gray-50 rounded-lg p-2">
                              <h5 className="font-medium text-gray-700 text-xs mb-1">Difficulty:</h5>
                              <p className="text-xs text-gray-600">{type.difficulty}</p>
                            </div>
                          </div>

                          <div className="mt-4 pt-4 border-t border-gray-200">
                            <button className={`w-full py-2 px-4 rounded-md bg-gradient-to-r ${type.color} text-white font-medium text-sm hover:opacity-90 transition-opacity`}>
                              Choose {type.name}
                            </button>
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