import { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { getIconByName } from './IconPicker';

type LessonStatus = 'locked' | 'inProgress' | 'completed';

interface CircleButtonProps {
  status: LessonStatus;
  children: ReactNode;
  onClick?: () => void;
  className?: string;
  icon?: string;
}

export function CircleButton({ status, children, onClick, className, icon }: CircleButtonProps) {
  // Duolingo-style colors for each lesson
  const getDuolingoColors = (lessonNumber: string | number) => {
    const colors = [
      { outer: "border-yellow-400", inner: "bg-yellow-500", iconBg: "bg-yellow-400" }, // Yellow like "Basics"
      { outer: "border-orange-400", inner: "bg-orange-500", iconBg: "bg-orange-400" }, // Orange
      { outer: "border-red-400", inner: "bg-red-500", iconBg: "bg-red-400" },         // Red
      { outer: "border-green-400", inner: "bg-green-500", iconBg: "bg-green-400" },   // Green
      { outer: "border-blue-400", inner: "bg-blue-500", iconBg: "bg-blue-400" },      // Blue
      { outer: "border-purple-400", inner: "bg-purple-500", iconBg: "bg-purple-400" } // Purple
    ];
    const index = typeof lessonNumber === 'string' ? parseInt(lessonNumber) || 1 : lessonNumber;
    return colors[(index - 1) % colors.length];
  };

  const duoColors = getDuolingoColors(children?.toString() || '1');
  
  const getStatusStyles = () => {
    if (status === 'locked') {
      return {
        outerRing: "border-gray-300",
        innerCircle: "bg-gray-300",
        iconBg: "bg-gray-200",
        textColor: "text-gray-500",
        interactive: false
      };
    } else if (status === 'completed') {
      return {
        outerRing: duoColors.outer,
        innerCircle: duoColors.inner,
        iconBg: duoColors.iconBg,
        textColor: "text-white",
        interactive: true
      };
    } else { // inProgress
      return {
        outerRing: duoColors.outer,
        innerCircle: duoColors.inner,
        iconBg: duoColors.iconBg,
        textColor: "text-white",
        interactive: true
      };
    }
  };

  const styles = getStatusStyles();

  return (
    <div className="relative flex flex-col items-center">
      {/* Outer Ring - Thick Duolingo-style border */}
      <div className={cn(
        "relative w-20 h-20 rounded-full border-8 bg-white",
        styles.outerRing,
        styles.interactive && "hover:scale-105 transition-transform duration-200",
        !styles.interactive && "opacity-60"
      )}>
        
        {/* Inner Circle - Main colored background */}
        <button
          className={cn(
            "absolute inset-2 rounded-full flex items-center justify-center",
            styles.innerCircle,
            styles.interactive && "active:scale-95 transition-transform duration-150",
            !styles.interactive && "cursor-not-allowed",
            className
          )}
          onClick={styles.interactive ? onClick : undefined}
          disabled={!styles.interactive}
          aria-label={`Lesson ${children} - ${status}`}
        >
          {/* Icon or Number Content */}
          {icon && status !== 'locked' ? (
            <>
              {(() => {
                const IconComponent = getIconByName(icon);
                return <IconComponent className="w-6 h-6 text-white drop-shadow-sm" />;
              })()}
            </>
          ) : (
            <span className={cn("text-xl font-bold drop-shadow-sm", styles.textColor)}>
              {status === 'completed' ? '✓' : children}
            </span>
          )}
        </button>

        {/* Golden Star Badge for completed lessons */}
        {status === 'completed' && (
          <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-yellow-400 rounded-full border-4 border-white flex items-center justify-center shadow-lg">
            <span className="text-yellow-800 text-lg font-bold">★</span>
          </div>
        )}
      </div>
    </div>
  );
}