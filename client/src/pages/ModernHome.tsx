import React, { useState } from "react";
import { motion } from "framer-motion";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { 
  ArrowRight, 
  Sparkles, 
  ShieldCheck, 
  BookOpen, 
  Layers, 
  Zap, 
  Globe, 
  Users, 
  Play,
  Star,
  TrendingUp,
  Award,
  PenTool,
  Brain,
  MessageSquare,
  Lightbulb
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

// Color tokens inspired by modern design
const colors = {
  accent: "#3b82f6", // Blue accent
  accentDark: "#2563eb",
  ink: "#0f172a",
  softInk: "#334155",
  bg: "#f8fafc",
};

const gradientBg = "bg-[radial-gradient(1200px_600px_at_80%_-10%,rgba(59,130,246,.15),transparent),radial-gradient(900px_500px_at_10%_-20%,rgba(139,92,246,.1),transparent)]";

export default function ModernHome() {
  const [activeFeature, setActiveFeature] = useState(0);

  // Fetch courses for stats
  const { data: allCourses = [] } = useQuery({
    queryKey: ['/api/courses'],
  });

  const coursesArray = Array.isArray(allCourses) ? allCourses : [];
  const featuredCourses = coursesArray.filter((course: any) => course.published).slice(0, 3);

  const features = [
    { 
      icon: <Sparkles />, 
      title: "AI Content Generation", 
      desc: "Generate quizzes, flashcards, and lessons that adapt to your learning style with advanced AI.",
      detail: "Our AI understands your learning pace and creates personalized content that challenges you at just the right level."
    },
    { 
      icon: <Layers />, 
      title: "Multi-Theme Courses", 
      desc: "Choose from Galaxy, DNA, Pixel RPG, and Language themes for immersive learning.",
      detail: "Each theme offers a unique visual experience and specialized tools designed for different learning approaches."
    },
    { 
      icon: <Zap />, 
      title: "Practice Blocks", 
      desc: "Interactive exercises, spaced repetition, and gamified challenges that stick.",
      detail: "8 different practice block types including flashcards, quizzes, and interactive games to reinforce learning."
    },
    { 
      icon: <Globe />, 
      title: "Language Learning", 
      desc: "Advanced language tools with speech recognition and cultural context.",
      detail: "Comprehensive language learning with pronunciation guides, cultural insights, and real-world conversation practice."
    },
  ];

  return (
    <div className="min-h-screen text-[15px]" style={{ color: colors.ink, backgroundColor: colors.bg }}>
      {/* Hero Section */}
      <section className={`relative overflow-hidden ${gradientBg}`}>
        <div className="mx-auto max-w-7xl px-4 py-20 md:py-28">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <motion.div
                initial={{ opacity: 0, y: 8 }} 
                animate={{ opacity: 1, y: 0 }} 
                transition={{ duration: 0.6 }}
              >
                <Badge className="mb-4 bg-blue-50 text-blue-700 border-blue-200">
                  🚀 AI-Powered Learning Platform
                </Badge>
                <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-tight">
                  Your gateway to{" "}
                  <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    smarter learning
                  </span>
                </h1>
                <p className="mt-6 text-lg text-gray-700 leading-relaxed max-w-2xl">
                  Create courses, generate content with AI, and track your progress across multiple immersive themes. 
                  Perfect for educators, students, and lifelong learners.
                </p>
                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <Link href="/dashboard">
                    <Button 
                      className="text-white px-6 py-3 text-base" 
                      style={{ backgroundColor: colors.accent }}
                    >
                      Get Started <ArrowRight className="ml-2 h-5 w-5" />
                    </Button>
                  </Link>
                  <Link href="/explore">
                    <Button 
                      variant="outline"
                      className="px-6 py-3 text-base border-gray-300"
                    >
                      <Play className="mr-2 h-4 w-4" />
                      Explore Courses
                    </Button>
                  </Link>
                </div>

                {/* Trust indicators */}
                <div className="mt-8 flex flex-wrap items-center gap-4">
                  {["AI-Generated", "Multi-Theme", "Progress Tracking", "Community"].map((tag) => (
                    <span 
                      key={tag} 
                      className="rounded-full border border-gray-200 bg-white/80 px-3 py-1 text-xs text-gray-700"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </motion.div>
            </div>

            {/* Hero Visual */}
            <div className="relative">
              <motion.div 
                initial={{ opacity: 0, y: 10 }} 
                animate={{ opacity: 1, y: 0 }} 
                transition={{ duration: 0.6, delay: 0.1 }}
                className="relative"
              >
                <Card className="relative rotate-[-2deg] bg-white border-gray-200">
                  <CardContent className="p-6">
                    <div className="aspect-[4/3] w-full rounded-xl bg-gradient-to-br from-blue-50 to-purple-50 border border-gray-100 p-6">
                      <div className="space-y-4">
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded-full bg-blue-600 flex items-center justify-center">
                            <Brain className="h-4 w-4 text-white" />
                          </div>
                          <div>
                            <div className="text-sm font-semibold">AI Course Generator</div>
                            <div className="text-xs text-gray-600">Creating personalized content...</div>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <div className="h-2 bg-blue-200 rounded-full">
                            <motion.div 
                              className="h-2 bg-blue-600 rounded-full"
                              initial={{ width: 0 }}
                              animate={{ width: "80%" }}
                              transition={{ duration: 2, repeat: Infinity }}
                            />
                          </div>
                          <div className="text-xs text-gray-600">Generating flashcards and quizzes...</div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <motion.div 
                  initial={{ opacity: 0, y: 12 }} 
                  animate={{ opacity: 1, y: 0 }} 
                  transition={{ duration: 0.6, delay: 0.25 }} 
                  className="absolute -bottom-6 -right-6"
                >
                  <Card className="rotate-3 bg-white border-gray-200">
                    <CardContent className="p-4">
                      <div className="flex items-center gap-2 text-sm">
                        <Star className="h-4 w-4 text-yellow-500 fill-current" />
                        <span className="font-semibold">4.9/5</span>
                        <span className="text-gray-600">from 2.1k learners</span>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="mx-auto max-w-7xl px-4 py-20">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight">
            Everything you need to learn, in one place
          </h2>
          <p className="mt-4 text-xl text-gray-700 max-w-3xl mx-auto">
            Pick up new skills, master languages, and build learning streaks with our comprehensive platform.
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              onHoverStart={() => setActiveFeature(index)}
            >
              <Card className="h-full bg-white border-gray-200 hover:shadow-lg transition-shadow duration-300">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div 
                      className="rounded-2xl p-3 flex-shrink-0" 
                      style={{ 
                        background: `${colors.accent}15`, 
                        color: colors.accent 
                      }}
                    >
                      {feature.icon}
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
                      <p className="text-sm text-gray-700 leading-relaxed">
                        {activeFeature === index ? feature.detail : feature.desc}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Featured Courses */}
      {featuredCourses.length > 0 && (
        <section className={`py-20 ${gradientBg}`}>
          <div className="mx-auto max-w-7xl px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold tracking-tight">
                Featured Courses
              </h2>
              <p className="mt-4 text-lg text-gray-700">
                Discover popular courses from our community
              </p>
            </div>

            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {featuredCourses.map((course: any, index: number) => (
                <motion.div
                  key={course.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                >
                  <Card className="bg-white border-gray-200 hover:shadow-lg transition-shadow duration-300">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h3 className="font-semibold text-lg mb-1">{course.title}</h3>
                          <p className="text-sm text-gray-600 line-clamp-2">
                            {course.description || "Explore this comprehensive course"}
                          </p>
                        </div>
                        <Badge variant="secondary" className="ml-2">
                          {course.lessonTheme || 'Standard'}
                        </Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Users className="h-4 w-4" />
                          <span>{Math.floor(Math.random() * 500) + 100} learners</span>
                        </div>
                        <Link href={`/courses/${course.id}`}>
                          <Button size="sm" variant="outline">
                            View Course
                          </Button>
                        </Link>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Stats Section */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4">
          <Card className="bg-white border-gray-200">
            <CardContent className="p-8">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
                {[
                  { k: `${coursesArray.length}+`, v: "courses available" },
                  { k: "50k+", v: "flashcards generated" },
                  { k: "98%", v: "completion rate" },
                  { k: "12+", v: "learning themes" },
                ].map((stat) => (
                  <div key={stat.v}>
                    <div className="text-3xl font-extrabold tracking-tight text-blue-600">
                      {stat.k}
                    </div>
                    <div className="text-sm text-gray-600 mt-1">{stat.v}</div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* CTA Section */}
      <section className={`py-20 ${gradientBg}`}>
        <div className="mx-auto max-w-4xl px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight">
              Ready to transform your learning?
            </h2>
            <p className="mt-4 text-lg text-gray-700 max-w-2xl mx-auto">
              Join thousands of learners who are already using Mentor to achieve their educational goals.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <Link href="/auth">
                <Button 
                  className="text-white px-8 py-3 text-lg" 
                  style={{ backgroundColor: colors.accent }}
                >
                  Get Started Free
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link href="/explore">
                <Button variant="outline" className="px-8 py-3 text-lg border-gray-300">
                  Browse Courses
                </Button>
              </Link>
            </div>
            <p className="mt-4 text-sm text-gray-600">
              <ShieldCheck className="inline h-4 w-4 mr-1" />
              No credit card required • Privacy-focused • Open source friendly
            </p>
          </motion.div>
        </div>
      </section>
    </div>
  );
}