import { Switch, Route } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Layout from "@/components/Layout";
import Home from "@/pages/Home";
import CourseDiscovery from "@/pages/CourseDiscovery";
import CourseDetail from "@/pages/CourseDetail";
import CourseEditor from "@/pages/CourseEditor";
import LessonView from "@/pages/LessonView";
import LessonEditor from "@/pages/LessonEditor";
import Dashboard from "@/pages/Dashboard";
import CurrencyStore from "@/pages/CurrencyStore";
import Profile from "@/pages/Profile";
import RegisterPage from "@/pages/RegisterPage";
import LoginPage from "@/pages/LoginPage";
import NotFound from "@/pages/not-found";

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Layout>
          <Switch>
            <Route path="/" component={Home} />
            <Route path="/explore" component={CourseDiscovery} />
            <Route path="/courses/:id" component={CourseDetail} />
            <Route path="/courses/:courseId/lessons/:lessonId" component={LessonView} />
            <Route path="/dashboard" component={Dashboard} />
            <Route path="/create-course" component={CourseEditor} />
            <Route path="/courses/:id/edit" component={CourseEditor} />
            <Route path="/create" component={LessonEditor} />
            <Route path="/courses/:courseId/edit-lesson/:lessonId?" component={LessonEditor} />
            <Route path="/currency" component={CurrencyStore} />
            <Route path="/profile" component={Profile} />
            <Route path="/register" component={RegisterPage} />
            <Route path="/login" component={LoginPage} />
            <Route component={NotFound} />
          </Switch>
        </Layout>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
