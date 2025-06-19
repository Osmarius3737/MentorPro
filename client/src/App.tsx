import { Switch, Route } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Layout from "@/components/Layout";
import ProtectedRoute from "@/components/ProtectedRoute";
import { AuthProvider } from "@/components/AuthProvider";
import { ThemeProvider } from "@/components/themes/ThemeContext";
import ErrorBoundary from "@/components/ErrorBoundary";
import Home from "@/pages/Home";
import HashtagExplore from "@/pages/HashtagExplore";
import CourseManagement from "@/pages/CourseManagement";
import CourseDetail from "@/pages/CourseDetail";
import CoursePreview from "@/pages/CoursePreview";
import CoursePreviewPage from "@/pages/CoursePreviewPage";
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
import CourseEditor from "@/pages/CourseEditor";
import ThemedCourseEditor from "@/components/ThemedCourseEditor";
import ThemedCourseDemo from "@/pages/ThemedCourseDemo";
import NewThemedCourseEditor from "@/pages/NewThemedCourseEditor";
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
              <Route path="/courses/:id" component={CourseDetail} />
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
              <Route path="/lessons/:lessonId" component={ModernLessonView} />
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
                    <CourseEditor />
                  </ProtectedRoute>
                )}
              </Route>
              <Route path="/courses/:id/themed-edit">
                {({ id }) => (
                  <ProtectedRoute>
                    <NewThemedCourseEditor />
                  </ProtectedRoute>
                )}
              </Route>
              <Route path="/courses/new/themed">
                {() => (
                  <ProtectedRoute>
                    <NewThemedCourseEditor />
                  </ProtectedRoute>
                )}
              </Route>
              <Route path="/courses/create-themed">
                {() => (
                  <ProtectedRoute>
                    <NewThemedCourseEditor />
                  </ProtectedRoute>
                )}
              </Route>
              <Route path="/themed-courses">
                {() => (
                  <ProtectedRoute>
                    <ThemedCourseDemo />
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
                    <CreateLesson />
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