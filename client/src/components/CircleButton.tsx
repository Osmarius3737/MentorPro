import { ReactNode } from 'react';
import { cn } from '@/lib/utils';

type LessonStatus = 'locked' | 'inProgress' | 'completed';

interface CircleButtonProps {
  status: LessonStatus;
  children: ReactNode;
  onClick?: () => void;
  className?: string;
}

export function CircleButton({ status, children, onClick, className }: CircleButtonProps) {
  const statusStyles = {
    locked: "bg-gray-300 text-gray-600 cursor-not-allowed shadow-sm",
    inProgress: "bg-yellow-400 text-yellow-900 animate-pulse shadow-lg hover:bg-yellow-500 transition-colors cursor-pointer",
    completed: "bg-green-500 text-white shadow-lg hover:bg-green-600 transition-colors cursor-pointer",
  };

  const isInteractive = status !== 'locked';

  return (
    <button
      className={cn(
        "w-16 h-16 rounded-full flex items-center justify-center font-semibold text-lg",
        "transform transition-all duration-200",
        isInteractive && "hover:scale-105 active:scale-95",
        statusStyles[status],
        className
      )}
      onClick={isInteractive ? onClick : undefined}
      disabled={!isInteractive}
      aria-label={`Lesson ${children} - ${status}`}
    >
      {children}
    </button>
  );
}