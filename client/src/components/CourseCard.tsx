import { Link } from 'wouter';
import { 
  Card, 
  CardContent, 
  CardHeader,
  CardFooter 
} from '@/components/ui/card';
import { User, Clock, Star } from 'lucide-react';
import { Course } from '@/types';

interface CourseCardProps {
  course: Course;
  authorName: string;
  lessonCount?: number;
}

const CourseCard = ({ course, authorName, lessonCount = 0 }: CourseCardProps) => {
  return (
    <Link href={`/courses/${course.id}`}>
      <Card className="course-card flex flex-col overflow-hidden border border-neutral-200 transition-all duration-300 h-full hover:-translate-y-1 hover:shadow-md cursor-pointer">
        <div className="flex-shrink-0 h-48 w-full relative">
          <img 
            className="h-full w-full object-cover" 
            src={course.thumbnail || "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=600&h=300"} 
            alt={course.title} 
          />
          {course.rating > 0 && (
            <div className="absolute top-2 right-2 bg-white px-2 py-1 rounded text-xs font-medium text-primary-700">
              {course.rating.toFixed(1)} ★
            </div>
          )}
        </div>
        
        <CardContent className="flex-1 bg-white p-6 flex flex-col justify-between">
          <div className="flex-1">
            <div className="flex items-center space-x-1 text-sm text-neutral-500 mb-2">
              <User className="text-secondary-500 h-3 w-3" />
              <p>{authorName}</p>
            </div>
            <div className="block mt-2">
              <p className="text-xl font-semibold text-neutral-900">{course.title}</p>
              <p className="mt-3 text-base text-neutral-500 line-clamp-2">
                {course.description}
              </p>
            </div>
          </div>
          
          <div className="mt-6 flex items-center justify-between">
            <div className="flex items-center space-x-1 text-sm text-neutral-500">
              <Clock className="h-3 w-3" />
              <p>{lessonCount} lessons</p>
            </div>
            {course.price > 0 && (
              <div className="flex items-center space-x-1">
                <span className="text-sm font-medium text-accent-600">{course.price}</span>
                <Star className="text-accent-500 h-4 w-4" />
              </div>
            )}
            {course.price === 0 && (
              <div className="text-sm font-medium text-secondary-600">Free</div>
            )}
          </div>
        </CardContent>
      </Card>
    </Link>
  );
};

export default CourseCard;
