import { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { 
  Card, 
  CardContent, 
  CardHeader,
  CardFooter,
  CardTitle 
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { 
  User, 
  Clock, 
  Star, 
  PlayCircle, 
  Sparkles, 
  Atom, 
  BookOpen,
  MoreVertical,
  Edit,
  Trash2,
  Copy,
  Settings,
  Users,
  FileText,
  BarChart3,
  Eye,
  EyeOff,
  Share,
  Download,
  Archive,
  RefreshCw
} from 'lucide-react';
import { Course } from '@/types';
import { useToast } from '@/hooks/use-toast';

interface CourseManagementCardProps {
  course: Course;
  authorName: string;
  lessonCount?: number;
  enrollmentCount?: number;
  isOwner?: boolean;
  onUpdate?: () => void;
  isSelected?: boolean;
  onSelect?: (courseId: number, selected: boolean) => void;
}

const CourseManagementCard = ({ 
  course, 
  authorName, 
  lessonCount = 0,
  enrollmentCount = 0,
  isOwner = false,
  onUpdate,
  isSelected = false,
  onSelect
}: CourseManagementCardProps) => {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [isDeleting, setIsDeleting] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  const handleViewCourse = () => {
    const courseUrl = course.lessonTheme === 'galaxy' ? `/galaxy/${course.id}` :
                     course.lessonTheme === 'dna' ? `/dna/${course.id}` :
                     course.lessonTheme === 'pixelrpg' ? `/pixel/${course.id}` :
                     course.lessonTheme === 'language-learning' ? `/language-courses/${course.id}` :
                     course.lessonTheme === 'language' ? `/language-courses/${course.id}` :
                     `/standard-courses/${course.id}`;
    setLocation(courseUrl);
  };

  const handleEditCourse = () => {
    setLocation(`/courses/${course.id}/edit`);
  };

  const handleManageLessons = () => {
    setLocation(`/courses/${course.id}/lessons`);
  };

  const handleViewAnalytics = () => {
    setLocation(`/courses/${course.id}/analytics`);
  };

  const handleDuplicateCourse = async () => {
    try {
      const response = await fetch(`/api/courses/${course.id}/duplicate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });

      if (!response.ok) {
        throw new Error('Failed to duplicate course');
      }

      const duplicatedCourse = await response.json();
      toast({
        title: "Course duplicated",
        description: `Created "${duplicatedCourse.title}" successfully`,
      });

      if (onUpdate) onUpdate();
    } catch (error) {
      toast({
        title: "Duplication failed",
        description: "Could not duplicate the course. Please try again.",
        variant: "destructive"
      });
    }
  };

  const handleTogglePublished = async () => {
    setIsUpdating(true);
    try {
      const response = await fetch(`/api/courses/${course.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ published: !course.published })
      });

      if (!response.ok) {
        throw new Error('Failed to update course');
      }

      toast({
        title: course.published ? "Course unpublished" : "Course published",
        description: course.published ? 
          "Course is now hidden from public view" : 
          "Course is now visible to all users",
      });

      if (onUpdate) onUpdate();
    } catch (error) {
      toast({
        title: "Update failed",
        description: "Could not update course status. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDeleteCourse = async () => {
    setIsDeleting(true);
    try {
      const response = await fetch(`/api/courses/${course.id}`, {
        method: 'DELETE'
      });

      if (!response.ok) {
        throw new Error('Failed to delete course');
      }

      toast({
        title: "Course deleted",
        description: "Course has been permanently removed",
      });

      if (onUpdate) onUpdate();
    } catch (error) {
      toast({
        title: "Deletion failed",
        description: "Could not delete the course. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const handleShareCourse = async () => {
    const shareUrl = `${window.location.origin}/courses/${course.id}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      toast({
        title: "Link copied",
        description: "Course link copied to clipboard",
      });
    } catch (error) {
      toast({
        title: "Share failed",
        description: "Could not copy link to clipboard",
        variant: "destructive"
      });
    }
  };

  const getThemeIcon = () => {
    switch (course.lessonTheme) {
      case 'galaxy':
        return <Sparkles className="h-4 w-4" />;
      case 'dna':
        return <Atom className="h-4 w-4" />;
      case 'pixelrpg':
        return <PlayCircle className="h-4 w-4" />;
      default:
        return <BookOpen className="h-4 w-4" />;
    }
  };

  const getThemeGradient = () => {
    switch (course.lessonTheme) {
      case 'galaxy':
        return 'from-purple-600 via-blue-600 to-indigo-700';
      case 'dna':
        return 'from-green-500 via-teal-600 to-blue-600';
      case 'pixelrpg':
        return 'from-red-500 via-pink-500 to-purple-600';
      default:
        return 'from-gray-600 via-gray-700 to-gray-800';
    }
  };

  return (
    <Card className="group hover:shadow-xl transition-all duration-300 border-0 bg-gradient-to-br from-white to-gray-50">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-start space-x-3 flex-1">
            {onSelect && (
              <Checkbox
                checked={isSelected}
                onCheckedChange={(checked) => onSelect(course.id, checked as boolean)}
                className="mt-1"
              />
            )}
            <div className="flex-1">
              <div className="flex items-center space-x-2 mb-2">
                <div className={`p-2 rounded-lg bg-gradient-to-r ${getThemeGradient()} text-white`}>
                  {getThemeIcon()}
                </div>
                <Badge variant={course.published ? "default" : "secondary"} className="text-xs">
                  {course.published ? "Published" : "Draft"}
                </Badge>
                {course.featured && (
                  <Badge variant="outline" className="text-xs border-yellow-500 text-yellow-700">
                    <Star className="h-3 w-3 mr-1" />
                    Featured
                  </Badge>
                )}
              </div>
              <CardTitle className="text-lg font-bold text-gray-900 group-hover:text-blue-600 transition-colors">
                {course.title}
              </CardTitle>
              <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                {course.description}
              </p>
            </div>
          </div>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>Course Actions</DropdownMenuLabel>
              <DropdownMenuSeparator />
              
              <DropdownMenuItem onClick={handleViewCourse}>
                <Eye className="mr-2 h-4 w-4" />
                View Course
              </DropdownMenuItem>
              
              {isOwner && (
                <>
                  <DropdownMenuItem onClick={handleEditCourse}>
                    <Edit className="mr-2 h-4 w-4" />
                    Edit Course
                  </DropdownMenuItem>
                  
                  <DropdownMenuItem onClick={handleManageLessons}>
                    <FileText className="mr-2 h-4 w-4" />
                    Manage Lessons
                  </DropdownMenuItem>
                  
                  <DropdownMenuItem onClick={handleViewAnalytics}>
                    <BarChart3 className="mr-2 h-4 w-4" />
                    View Analytics
                  </DropdownMenuItem>
                  
                  <DropdownMenuSeparator />
                  
                  <DropdownMenuItem onClick={handleDuplicateCourse}>
                    <Copy className="mr-2 h-4 w-4" />
                    Duplicate Course
                  </DropdownMenuItem>
                  
                  <DropdownMenuItem onClick={handleTogglePublished} disabled={isUpdating}>
                    {course.published ? (
                      <EyeOff className="mr-2 h-4 w-4" />
                    ) : (
                      <Eye className="mr-2 h-4 w-4" />
                    )}
                    {course.published ? "Unpublish" : "Publish"}
                  </DropdownMenuItem>
                </>
              )}
              
              <DropdownMenuItem onClick={handleShareCourse}>
                <Share className="mr-2 h-4 w-4" />
                Share Course
              </DropdownMenuItem>
              
              {isOwner && (
                <>
                  <DropdownMenuSeparator />
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                        <Trash2 className="mr-2 h-4 w-4 text-red-500" />
                        <span className="text-red-500">Delete Course</span>
                      </DropdownMenuItem>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete Course</AlertDialogTitle>
                        <AlertDialogDescription>
                          Are you sure you want to delete "{course.title}"? This action cannot be undone and will permanently remove the course and all its lessons.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={handleDeleteCourse}
                          className="bg-red-600 hover:bg-red-700"
                          disabled={isDeleting}
                        >
                          {isDeleting ? "Deleting..." : "Delete Course"}
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>

      <CardContent className="pt-0">
        <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
          <div className="flex items-center space-x-2">
            <User className="h-4 w-4" />
            <span>by {authorName}</span>
          </div>
          
          <div className="flex items-center space-x-2">
            <FileText className="h-4 w-4" />
            <span>{lessonCount} lessons</span>
          </div>
          
          <div className="flex items-center space-x-2">
            <Users className="h-4 w-4" />
            <span>{enrollmentCount} enrolled</span>
          </div>
          
          <div className="flex items-center space-x-2">
            <Clock className="h-4 w-4" />
            <span>{course.estimatedDuration || "2-4"} hours</span>
          </div>
        </div>

        {course.tags && course.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-3">
            {course.tags.slice(0, 3).map((tag, index) => (
              <Badge key={index} variant="outline" className="text-xs">
                #{tag}
              </Badge>
            ))}
            {course.tags.length > 3 && (
              <Badge variant="outline" className="text-xs">
                +{course.tags.length - 3} more
              </Badge>
            )}
          </div>
        )}
      </CardContent>

      <CardFooter className="pt-0">
        <div className="flex items-center justify-between w-full">
          <Button 
            variant="default" 
            size="sm"
            onClick={handleViewCourse}
            className={`bg-gradient-to-r ${getThemeGradient()} hover:opacity-90 text-white border-0`}
          >
            <PlayCircle className="h-4 w-4 mr-2" />
            Open Course
          </Button>
          
          {isOwner && (
            <div className="flex items-center space-x-2">
              <Button 
                variant="outline" 
                size="sm"
                onClick={handleEditCourse}
              >
                <Settings className="h-4 w-4" />
              </Button>
              
              <Button 
                variant="outline" 
                size="sm"
                onClick={handleViewAnalytics}
              >
                <BarChart3 className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      </CardFooter>
    </Card>
  );
};

export default CourseManagementCard;