import { Switch, Route } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient, apiRequest } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Layout from "@/components/Layout";
import ProtectedRoute from "@/components/ProtectedRoute";
import { AuthProvider } from "@/components/AuthProvider";
import { ThemeProvider } from "@/components/themes/ThemeContext";
import ErrorBoundary from "@/components/ErrorBoundary";
import Home from "@/pages/ModernHome";
import HashtagExplore from "@/pages/HashtagExplore";
import CourseManagement from "@/pages/CourseManagement";
import CourseDetail from "@/pages/CourseDetail";
import CoursePreview from "@/pages/CoursePreview";
import CoursePreviewTest from "@/pages/CoursePreviewTest";
import CoursePreviewPage from "@/pages/CoursePreviewPage";
import LanguageLearningCoursePreview from "@/pages/LanguageLearningCoursePreview";
import EnrolledLanguageCoursePreview from "@/pages/EnrolledLanguageCoursePreview";
import StandardCoursePreview from "@/pages/StandardCoursePreview";
import LanguageLessonPreview from "@/pages/LanguageLessonPreview";
import GalaxyCoursePreview from "@/pages/GalaxyCoursePreview";
import GalaxyLessonView from "@/pages/GalaxyLessonView";
import DNACoursePreview from "@/pages/DNACoursePreview";
import DNALessonView from "@/pages/DNALessonView";
import DNALabNotes from "@/pages/DNALabNotes";
import DNAGenomeDashboard from "@/pages/DNAGenomeDashboard";
import DNACreateExperiment from "@/pages/DNACreateExperiment";
import GalaxyCaptainsLog from "@/pages/GalaxyCaptainsLog";
import GalaxyStellarDashboard from "@/pages/GalaxyStellarDashboard";
import GalaxySpaceExperiments from "@/pages/GalaxySpaceExperiments";
import PixelRPGCoursePreview from "@/pages/PixelRPGCoursePreview";
import PixelRPGLessonView from "@/pages/PixelRPGLessonView";
import SimplifiedCourseEditor from "@/pages/SimplifiedCourseEditor";
import LessonViewPage from "@/pages/LessonViewPage";
import ModernLessonView from "@/pages/ModernLessonView";
import LessonEditor from "@/pages/NewLessonEditor";
import CreateCourse from "@/pages/CreateCourse";
import CreateLesson from "@/pages/CreateLesson";
import CreateLessonCourse from "@/pages/CreateLessonCourse";
import LessonView from "@/pages/LessonView";
import Dashboard from "@/pages/ImprovedDashboard";
import MyCourses from "@/pages/MyCourses";
import MentorStore from "@/pages/MentorStore";
import SocialProfile from "@/pages/SocialProfile";
import Achievements from "@/pages/Achievements";
import AuthPage from "@/pages/AuthPage";
import AIContentAdjuster from "@/pages/AIContentAdjuster";
import GameGenerator from "@/pages/GameGenerator";
import Checkout from "@/pages/Checkout";
import CheckoutCredits from "@/pages/CheckoutCredits";
import CreditCheckout from "@/pages/CreditCheckout";
import CreditSystemDemo from "@/pages/CreditSystemDemo";
import WorkingLessonEditor from "@/pages/WorkingLessonEditor";
import AdvancedAILessonEditor from "@/components/AdvancedAILessonEditor";
import AdvancedCourseCreator from "@/components/AdvancedCourseCreator";
import AnalogicalLanguageLessonEditor from "@/components/AnalogicalLanguageLessonEditor";
import AdvancedAIDemo from "@/pages/AdvancedAIDemo";
import VideoCICreator from "@/pages/VideoCICreator";
import MentorNotes from "@/pages/MentorNotes";
import LanguageProgressPage from "@/pages/LanguageProgressPage";
import VocabularyProgressPage from "@/pages/VocabularyProgressPage";
import LanguageCourseCreator from "@/pages/LanguageCourseCreator";
import EnrolledCourseDemo from "@/pages/EnrolledCourseDemo";

import NotFound from "@/pages/not-found";

function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <ThemeProvider>
            <TooltipProvider>
              <Toaster />
              <Layout>
              <Switch>
              <Route path="/checkout/credits" component={CreditCheckout} />
              <Route path="/credit-demo">
                {() => (
                  <ProtectedRoute>
                    <CreditSystemDemo />
                  </ProtectedRoute>
                )}
              </Route>
              <Route path="/" component={Home} />
              <Route path="/auth" component={AuthPage} />
              <Route path="/explore" component={HashtagExplore} />
              <Route path="/courses/manage">
                {() => (
                  <ProtectedRoute>
                    <CourseManagement />
                  </ProtectedRoute>
                )}
              </Route>
              <Route path="/courses/:id" component={CoursePreview} />
              <Route path="/courses/:courseId/test" component={CoursePreviewTest} />
              <Route path="/language-courses/:id" component={LanguageLearningCoursePreview} />
              <Route path="/enrolled-language-courses/:id">
                {() => (
                  <ProtectedRoute>
                    <EnrolledLanguageCoursePreview />
                  </ProtectedRoute>
                )}
              </Route>
              <Route path="/standard-courses/:id" component={StandardCoursePreview} />
              <Route path="/galaxy/:courseId" component={GalaxyCoursePreview} />
              <Route path="/galaxy-lesson/:lessonId" component={GalaxyLessonView} />
              <Route path="/dna/:courseId" component={DNACoursePreview} />
              <Route path="/dna-lesson/:lessonId" component={DNALessonView} />
              <Route path="/dna/:courseId/notes" component={DNALabNotes} />
              <Route path="/dna/:courseId/genome" component={DNAGenomeDashboard} />
              <Route path="/dna/:courseId/experiment" component={DNACreateExperiment} />
              <Route path="/galaxy/:courseId/log" component={GalaxyCaptainsLog} />
              <Route path="/galaxy/:courseId/stellar" component={GalaxyStellarDashboard} />
              <Route path="/galaxy/:courseId/experiments" component={GalaxySpaceExperiments} />
              <Route path="/pixel/:courseId" component={PixelRPGCoursePreview} />
              <Route path="/pixel-lesson/:lessonId" component={PixelRPGLessonView} />
              <Route path="/courses/:id/detail" component={CourseDetail} />
              <Route path="/courses/:courseId/lessons/:lessonId" component={ModernLessonView} />
              <Route path="/lessons/:lessonId" component={LanguageLessonPreview} />
              <Route path="/standard-lessons/:lessonId" component={ModernLessonView} />
              <Route path="/dashboard">
                {() => (
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                )}
              </Route>
              <Route path="/create-course">
                {() => (
                  <ProtectedRoute>
                    <CreateCourse />
                  </ProtectedRoute>
                )}
              </Route>
              <Route path="/course-creator">
                {() => (
                  <ProtectedRoute>
                    <LanguageCourseCreator />
                  </ProtectedRoute>
                )}
              </Route>
              <Route path="/create-lesson-course">
                {() => (
                  <ProtectedRoute>
                    <CreateLessonCourse />
                  </ProtectedRoute>
                )}
              </Route>
              <Route path="/lessons/:lessonId">
                {({ lessonId }) => <LessonView />}
              </Route>
              <Route path="/courses/:id/edit">
                {({ id }) => (
                  <ProtectedRoute>
                    <SimplifiedCourseEditor />
                  </ProtectedRoute>
                )}
              </Route>
              <Route path="/create">
                {() => (
                  <ProtectedRoute>
                    <LessonEditor />
                  </ProtectedRoute>
                )}
              </Route>
              <Route path="/courses/:courseId/edit-lesson/:lessonId?">
                {(params) => (
                  <ProtectedRoute>
                    <WorkingLessonEditor />
                  </ProtectedRoute>
                )}
              </Route>
              <Route path="/courses/:courseId/edit-lesson">
                {(params) => (
                  <ProtectedRoute>
                    <AdvancedAILessonEditor
                      courseId={params.courseId ? parseInt(params.courseId) : undefined}
                      onSave={async (lessonData) => {
                        try {
                          const response = await fetch('/api/lessons', {
                            method: 'POST',
                            headers: {
                              'Content-Type': 'application/json',
                            },
                            body: JSON.stringify({
                              title: lessonData.title,
                              courseId: lessonData.courseId,
                              content: { blocks: lessonData.blocks },
                              order: 0
                            })
                          });
                          
                          if (!response.ok) {
                            throw new Error('Failed to save lesson');
                          }
                          
                          const result = await response.json();
                          console.log('Lesson saved successfully:', result);
                          window.history.back();
                        } catch (error) {
                          console.error('Error saving lesson:', error);
                          throw error;
                        }
                      }}
                      onCancel={() => {
                        window.history.back();
                      }}
                    />
                  </ProtectedRoute>
                )}
              </Route>
              <Route path="/courses/:courseId/video-ci-creator">
                {() => (
                  <ProtectedRoute>
                    <VideoCICreator />
                  </ProtectedRoute>
                )}
              </Route>
              <Route path="/lessons/:lessonId/edit">
                {(params) => (
                  <ProtectedRoute>
                    <AdvancedAILessonEditor
                      lessonId={params.lessonId ? parseInt(params.lessonId) : undefined}
                      onSave={async (lessonData) => {
                        try {
                          const lessonId = params.lessonId ? parseInt(params.lessonId) : undefined;
                          if (!lessonId) {
                            throw new Error('Lesson ID is required for updating');
                          }
                          
                          const response = await fetch(`/api/lessons/${lessonId}`, {
                            method: 'PUT',
                            headers: {
                              'Content-Type': 'application/json',
                            },
                            body: JSON.stringify({
                              title: lessonData.title,
                              description: lessonData.description,
                              content: { blocks: lessonData.blocks }
                            })
                          });
                          
                          if (!response.ok) {
                            throw new Error('Failed to update lesson');
                          }
                          
                          const result = await response.json();
                          console.log('Lesson updated successfully:', result);
                          window.history.back();
                        } catch (error) {
                          console.error('Error updating lesson:', error);
                          throw error;
                        }
                      }}
                      onCancel={() => {
                        window.history.back();
                      }}
                    />
                  </ProtectedRoute>
                )}
              </Route>
              <Route path="/ai-lesson-editor/:courseId/:lessonId?">
                {(params) => (
                  <ProtectedRoute>
                    <AdvancedAILessonEditor
                      courseId={params.courseId ? parseInt(params.courseId) : undefined}
                      lessonId={params.lessonId ? parseInt(params.lessonId) : undefined}
                      onSave={async (lessonData) => {
                        try {
                          const lessonId = params.lessonId ? parseInt(params.lessonId) : undefined;
                          
                          if (lessonId) {
                            // Update existing lesson
                            const response = await fetch(`/api/lessons/${lessonId}`, {
                              method: 'PUT',
                              headers: {
                                'Content-Type': 'application/json',
                              },
                              body: JSON.stringify({
                                title: lessonData.title,
                                description: lessonData.description,
                                content: { blocks: lessonData.blocks }
                              })
                            });
                            
                            if (!response.ok) {
                              throw new Error('Failed to update lesson');
                            }
                            
                            const result = await response.json();
                            console.log('Lesson updated successfully:', result);
                          } else {
                            // Create new lesson
                            const response = await fetch('/api/lessons', {
                              method: 'POST',
                              headers: {
                                'Content-Type': 'application/json',
                              },
                              body: JSON.stringify({
                                title: lessonData.title,
                                courseId: lessonData.courseId,
                                content: { blocks: lessonData.blocks },
                                order: 0
                              })
                            });
                            
                            if (!response.ok) {
                              throw new Error('Failed to create lesson');
                            }
                            
                            const result = await response.json();
                            console.log('Lesson created successfully:', result);
                          }
                          
                          window.history.back();
                        } catch (error) {
                          console.error('Error saving lesson:', error);
                          throw error;
                        }
                      }}
                      onCancel={() => {
                        window.history.back();
                      }}
                    />
                  </ProtectedRoute>
                )}
              </Route>
              <Route path="/lesson-editor/:courseId/:lessonId?">
                {(params) => (
                  <ProtectedRoute>
                    <CreateLesson />
                  </ProtectedRoute>
                )}
              </Route>
              <Route path="/language-lesson-editor/:courseId/:lessonId?">
                {(params) => (
                  <ProtectedRoute>
                    <AnalogicalLanguageLessonEditor
                      courseId={params.courseId ? parseInt(params.courseId) : undefined}
                      lessonId={params.lessonId ? parseInt(params.lessonId) : undefined}
                      onSave={async (lessonData) => {
                        try {
                          const lessonId = params.lessonId ? parseInt(params.lessonId) : undefined;
                          
                          if (lessonId) {
                            // Update existing lesson
                            const response = await fetch(`/api/lessons/${lessonId}`, {
                              method: 'PUT',
                              headers: {
                                'Content-Type': 'application/json',
                              },
                              body: JSON.stringify({
                                title: lessonData.title,
                                description: lessonData.description,
                                content: { 
                                  blocks: lessonData.blocks,
                                  metadata: lessonData.metadata 
                                }
                              })
                            });
                            
                            if (!response.ok) {
                              throw new Error('Failed to update lesson');
                            }
                            
                            const result = await response.json();
                            console.log('Analogical lesson updated successfully:', result);
                          } else {
                            // Create new lesson
                            const response = await fetch('/api/lessons', {
                              method: 'POST',  
                              headers: {
                                'Content-Type': 'application/json',
                              },
                              body: JSON.stringify({
                                title: lessonData.title,
                                description: lessonData.description,
                                courseId: lessonData.courseId,
                                content: { 
                                  blocks: lessonData.blocks,
                                  metadata: lessonData.metadata 
                                },
                                order: 0
                              })
                            });
                            
                            if (!response.ok) {
                              throw new Error('Failed to create lesson');
                            }
                            
                            const result = await response.json();
                            console.log('Analogical lesson created successfully:', result);
                          }
                          
                          window.history.back();
                        } catch (error) {
                          console.error('Error saving analogical lesson:', error);
                          throw error;
                        }
                      }}
                      onCancel={() => {
                        window.history.back();
                      }}
                    />
                  </ProtectedRoute>
                )}
              </Route>
              <Route path="/store">
                {() => (
                  <ProtectedRoute>
                    <MentorStore />
                  </ProtectedRoute>
                )}
              </Route>
              <Route path="/my-courses">
                {() => (
                  <ProtectedRoute>
                    <MyCourses />
                  </ProtectedRoute>
                )}
              </Route>
              <Route path="/profile">
                {() => (
                  <ProtectedRoute>
                    <SocialProfile />
                  </ProtectedRoute>
                )}
              </Route>
              <Route path="/achievements">
                {() => (
                  <ProtectedRoute>
                    <Achievements />
                  </ProtectedRoute>
                )}
              </Route>
              <Route path="/courses/:courseId/lessons/:lessonId/ai-adjuster">
                {(params) => (
                  <ProtectedRoute>
                    <AIContentAdjuster />
                  </ProtectedRoute>
                )}
              </Route>

              <Route path="/games">
                {() => (
                  <ProtectedRoute>
                    <GameGenerator />
                  </ProtectedRoute>
                )}
              </Route>

              <Route path="/checkout/:courseId">
                {(params) => (
                  <ProtectedRoute>
                    <Checkout courseId={parseInt(params.courseId)} />
                  </ProtectedRoute>
                )}
              </Route>

              <Route path="/ai-demo" component={AdvancedAIDemo} />

              <Route path="/mentor-notes">
                {() => (
                  <ProtectedRoute>
                    <MentorNotes />
                  </ProtectedRoute>
                )}
              </Route>

              <Route path="/language-progress">
                {() => (
                  <ProtectedRoute>
                    <LanguageProgressPage />
                  </ProtectedRoute>
                )}
              </Route>
              <Route path="/vocabulary-progress">
                {() => (
                  <ProtectedRoute>
                    <VocabularyProgressPage />
                  </ProtectedRoute>
                )}
              </Route>
              <Route path="/enrolled-course-demo" component={EnrolledCourseDemo} />

              <Route component={NotFound} />
            </Switch>
          </Layout>
        </TooltipProvider>
        </ThemeProvider>
      </AuthProvider>
    </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;