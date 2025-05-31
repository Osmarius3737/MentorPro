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
  // Generate unique pastel colors based on lesson number
  const getLessonColor = (lessonNumber: string | number) => {
    const colors = [
      { gradient: "bg-gradient-to-br from-blue-400 via-blue-500 to-indigo-500", shadow: "shadow-blue-500/30", ring: "ring-blue-300/50" },
      { gradient: "bg-gradient-to-br from-purple-400 via-purple-500 to-violet-500", shadow: "shadow-purple-500/30", ring: "ring-purple-300/50" },
      { gradient: "bg-gradient-to-br from-pink-400 via-pink-500 to-rose-500", shadow: "shadow-pink-500/30", ring: "ring-pink-300/50" },
      { gradient: "bg-gradient-to-br from-emerald-400 via-emerald-500 to-teal-500", shadow: "shadow-emerald-500/30", ring: "ring-emerald-300/50" },
      { gradient: "bg-gradient-to-br from-amber-400 via-yellow-500 to-orange-500", shadow: "shadow-amber-500/30", ring: "ring-amber-300/50" },
      { gradient: "bg-gradient-to-br from-cyan-400 via-cyan-500 to-sky-500", shadow: "shadow-cyan-500/30", ring: "ring-cyan-300/50" }
    ];
    const index = typeof lessonNumber === 'string' ? parseInt(lessonNumber) || 1 : lessonNumber;
    return colors[(index - 1) % colors.length];
  };

  const lessonColor = status !== 'locked' ? getLessonColor(children?.toString() || '1') : null;

  const statusConfig = {
    locked: {
      gradient: "bg-gradient-to-br from-gray-300 to-gray-400",
      textColor: "text-gray-600",
      shadow: "shadow-inner",
      ring: "ring-2 ring-gray-200",
      hover: "",
      interactive: false
    },
    inProgress: {
      gradient: lessonColor?.gradient || "bg-gradient-to-br from-yellow-400 via-yellow-500 to-orange-400",
      textColor: "text-white",
      shadow: `shadow-xl ${lessonColor?.shadow || "shadow-yellow-500/30"}`,
      ring: `ring-4 ${lessonColor?.ring || "ring-yellow-300/50"}`,
      hover: "hover:shadow-2xl hover:scale-105 transition-all duration-200",
      interactive: true
    },
    completed: {
      gradient: "bg-gradient-to-br from-green-500 via-green-600 to-emerald-500",
      textColor: "text-white",
      shadow: "shadow-xl shadow-green-500/30",
      ring: "ring-4 ring-green-300/50",
      hover: "hover:shadow-2xl hover:shadow-green-500/40 hover:scale-105 hover:ring-6 transition-all duration-300",
      interactive: true
    }
  };

  const config = statusConfig[status];

  return (
    <div className="relative">
      {/* Bottom shadow layer for Duolingo-style depth */}
      <div className={cn(
        "absolute inset-0 rounded-full translate-y-2",
        status === 'locked' ? "bg-gray-500/40" : 
        status === 'completed' ? "bg-green-700/40" : 
        "bg-black/20"
      )} />
      
      {/* Main button with authentic Duolingo styling */}
      <button
        className={cn(
          "relative rounded-full flex items-center justify-center font-bold text-lg",
          "border-b-4 active:border-b-2 active:translate-y-1",
          "transform transition-all duration-150 ease-out",
          config.gradient,
          config.textColor,
          config.shadow,
          config.interactive && config.hover,
          config.interactive && "active:scale-95",
          !config.interactive && "cursor-not-allowed",
          // Duolingo-style borders
          status === 'locked' ? "border-gray-600" : 
          status === 'completed' ? "border-green-700" : 
          "border-black/20",
          className
        )}
        onClick={config.interactive ? onClick : undefined}
        disabled={!config.interactive}
        aria-label={`Lesson ${children} - ${status}`}
      >
        {/* Top highlight for 3D effect */}
        <div className="absolute inset-2 rounded-full bg-gradient-to-t from-transparent via-white/10 to-white/30 pointer-events-none" />
        
        {/* Content */}
        <div className="relative z-10 flex flex-col items-center justify-center">
          {icon && status !== 'locked' ? (
            <>
              {(() => {
                const IconComponent = getIconByName(icon);
                return <IconComponent className="w-5 h-5 mb-0.5 drop-shadow-sm" />;
              })()}
              <span className="text-xs font-bold drop-shadow-sm">{children}</span>
            </>
          ) : (
            <span className="text-lg font-bold drop-shadow-sm">{children}</span>
          )}
        </div>
      </button>
    </div>
  );
}