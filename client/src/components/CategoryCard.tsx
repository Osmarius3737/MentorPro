import { Link } from 'wouter';
import { Category } from '@/types';
import { 
  Code, 
  Globe, 
  Brush, 
  FlaskRound,
  Music,
  Calculator,
  Heart,
  BookOpen,
  Coffee
} from 'lucide-react';

interface CategoryCardProps {
  category: Category;
}

const CategoryCard = ({ category }: CategoryCardProps) => {
  // Map of category icons
  const iconMap: Record<string, JSX.Element> = {
    language: <Globe className="text-primary-600 h-5 w-5" />,
    code: <Code className="text-secondary-600 h-5 w-5" />,
    brush: <Brush className="text-accent-600 h-5 w-5" />,
    science: <FlaskRound className="text-rose-600 h-5 w-5" />,
    music: <Music className="text-purple-600 h-5 w-5" />,
    math: <Calculator className="text-emerald-600 h-5 w-5" />,
    health: <Heart className="text-red-600 h-5 w-5" />,
    business: <Coffee className="text-amber-600 h-5 w-5" />,
    default: <BookOpen className="text-primary-600 h-5 w-5" />
  };

  // Map of category colors
  const colorMap: Record<string, string> = {
    primary: 'bg-primary-100',
    secondary: 'bg-secondary-100',
    accent: 'bg-accent-100',
    rose: 'bg-rose-100',
    purple: 'bg-purple-100',
    emerald: 'bg-emerald-100',
    default: 'bg-primary-100'
  };

  const icon = iconMap[category.icon] || iconMap.default;
  const bgColor = colorMap[category.color] || colorMap.default;

  return (
    <Link href={`/explore?category=${category.id}`}>
      <div className="relative rounded-lg border border-neutral-200 bg-white px-6 py-5 shadow-sm flex items-center space-x-3 hover:border-neutral-300 hover:shadow-md cursor-pointer transition-all duration-300">
        <div className={`flex-shrink-0 h-10 w-10 rounded-full ${bgColor} flex items-center justify-center`}>
          {icon}
        </div>
        <div className="flex-1 min-w-0">
          <span className="absolute inset-0" aria-hidden="true"></span>
          <p className="text-sm font-medium text-neutral-900">{category.name}</p>
          <p className="text-xs text-neutral-500">{category.courseCount} courses</p>
        </div>
      </div>
    </Link>
  );
};

export default CategoryCard;
