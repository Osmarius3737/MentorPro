import { Switch, Route } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Layout from "@/components/Layout";
import ProtectedRoute from "@/components/ProtectedRoute";
import { AuthProvider } from "@/components/AuthProvider";
import { ThemeProvider } from "@/components/themes/ThemeContext";
import Home from "@/pages/Home";
import CourseDiscovery from "@/pages/CourseDiscovery";
import CourseDetail from "@/pages/CourseDetail";
import CoursePreview from "@/pages/CoursePreview";
import CourseEditor from "@/pages/NewCourseEditor";
import LessonView from "@/pages/LessonView";
import LessonEditor from "@/pages/NewLessonEditor";
import Dashboard from "@/pages/Dashboard";
import MyCourses from "@/pages/MyCourses";
import CurrencyStore from "@/pages/CurrencyStore";
import Profile from "@/pages/Profile";
import AuthPage from "@/pages/AuthPage";
import AIContentAdjuster from "@/pages/AIContentAdjuster";
import AISettings from "@/pages/AISettings";
import GameGenerator from "@/pages/GameGenerator";
import ThemeSettings from "@/pages/ThemeSettings";
import StudyCompanion from "@/pages/StudyCompanion";

import NotFound from "@/pages/not-found";

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ThemeProvider>
          <TooltipProvider>
            <Toaster />
            <Layout>
              <Switch>
              <Route path="/" component={Home} />
              <Route path="/auth" component={AuthPage} />
              <Route path="/explore" component={CourseDiscovery} />
              <Route path="/courses/:id" component={CoursePreview} />
              <Route path="/courses/:id/detail" component={CourseDetail} />
              <Route path="/courses/:courseId/lessons/:lessonId" component={LessonView} />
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
                    <CourseEditor />
                  </ProtectedRoute>
                )}
              </Route>
              <Route path="/courses/:id/edit">
                {({ id }) => (
                  <ProtectedRoute>
                    <CourseEditor />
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
                    <LessonEditor />
                  </ProtectedRoute>
                )}
              </Route>
              <Route path="/currency">
                {() => (
                  <ProtectedRoute>
                    <CurrencyStore />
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
                    <Profile />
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
              <Route path="/ai-settings">
                {() => (
                  <ProtectedRoute>
                    <AISettings />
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
              <Route path="/theme-settings">
                {() => (
                  <ProtectedRoute>
                    <ThemeSettings />
                  </ProtectedRoute>
                )}
              </Route>
              <Route path="/study-companion">
                {() => (
                  <ProtectedRoute>
                    <StudyCompanion />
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
  );
}

export default App;
