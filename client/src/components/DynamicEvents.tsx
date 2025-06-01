import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Clock, Star, Gift, Zap, Brain, Users } from 'lucide-react';

interface DynamicEvent {
  id: string;
  title: string;
  description: string;
  type: 'portal' | 'puzzle' | 'treasure' | 'bonus' | 'community';
  icon: string;
  duration: number; // in minutes
  startTime: Date;
  rewards: {
    xp?: number;
    items?: string[];
    unlocks?: string[];
  };
  difficulty: 'easy' | 'medium' | 'hard';
  requirements?: {
    level?: number;
    attribute?: string;
    value?: number;
  };
  isActive: boolean;
  participantCount?: number;
  maxParticipants?: number;
}

interface DynamicEventsProps {
  onEventParticipate: (eventId: string) => void;
  playerLevel: number;
  playerAttributes: {
    INT: number;
    DEX: number;
    CHA: number;
    WIS: number;
    LCK: number;
  };
}

const eventTypes = {
  portal: {
    icon: '🌀',
    color: 'from-purple-600 to-violet-700',
    name: 'Mentor\'s Portal'
  },
  puzzle: {
    icon: '🧩',
    color: 'from-blue-600 to-indigo-700',
    name: 'Puzzle Gate'
  },
  treasure: {
    icon: '💎',
    color: 'from-yellow-600 to-orange-700',
    name: 'Wisdom Chest'
  },
  bonus: {
    icon: '⚡',
    color: 'from-green-600 to-emerald-700',
    name: 'Power Surge'
  },
  community: {
    icon: '👥',
    color: 'from-pink-600 to-rose-700',
    name: 'Community Rally'
  }
};

export default function DynamicEvents({ onEventParticipate, playerLevel, playerAttributes }: DynamicEventsProps) {
  const [activeEvents, setActiveEvents] = useState<DynamicEvent[]>([]);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    // Simulate dynamic event generation
    const generateRandomEvent = (): DynamicEvent => {
      const types = Object.keys(eventTypes) as Array<keyof typeof eventTypes>;
      const randomType = types[Math.floor(Math.random() * types.length)];
      const difficulties: DynamicEvent['difficulty'][] = ['easy', 'medium', 'hard'];
      const randomDifficulty = difficulties[Math.floor(Math.random() * difficulties.length)];
      
      const baseEvents = [
        {
          portal: {
            title: 'Ancient Knowledge Portal',
            description: 'A mystical gateway has opened, revealing hidden learning paths',
            rewards: { xp: 150, unlocks: ['Portal Explorer Badge'] },
            duration: 30
          },
          puzzle: {
            title: 'Logic Nexus Challenge',
            description: 'Solve the floating puzzle to unlock bonus wisdom',
            rewards: { xp: 100, items: ['Logic Crystal'] },
            duration: 20
          },
          treasure: {
            title: 'Scholar\'s Treasure Cache',
            description: 'A hidden chest filled with learning rewards has appeared',
            rewards: { xp: 200, items: ['Wisdom Scroll', 'XP Boost Potion'] },
            duration: 15
          },
          bonus: {
            title: 'Lightning Learning Boost',
            description: 'Double XP for all activities during this power surge',
            rewards: { unlocks: ['2x XP Multiplier (1 hour)'] },
            duration: 60
          },
          community: {
            title: 'Guild Knowledge Sharing',
            description: 'Work together with other learners for collective rewards',
            rewards: { xp: 75, items: ['Teamwork Badge'] },
            duration: 45,
            maxParticipants: 50
          }
        }
      ];

      const eventData = baseEvents[0][randomType];
      
      return {
        id: `event_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        type: randomType,
        icon: eventTypes[randomType].icon,
        difficulty: randomDifficulty,
        startTime: new Date(),
        isActive: true,
        participantCount: randomType === 'community' ? Math.floor(Math.random() * 20) : undefined,
        requirements: randomDifficulty === 'hard' ? { level: 5 } : undefined,
        ...eventData
      };
    };

    // Generate initial events
    const initialEvents = [generateRandomEvent(), generateRandomEvent()];
    setActiveEvents(initialEvents);

    // Set up timer for event updates
    const timer = setInterval(() => {
      setCurrentTime(new Date());
      
      // Randomly generate new events (10% chance every minute)
      if (Math.random() < 0.1 && activeEvents.length < 4) {
        const newEvent = generateRandomEvent();
        setActiveEvents(prev => [...prev, newEvent]);
      }
    }, 60000); // Check every minute

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    // Remove expired events
    const updateEvents = () => {
      setActiveEvents(prev => prev.filter(event => {
        const timeElapsed = (currentTime.getTime() - event.startTime.getTime()) / (1000 * 60);
        return timeElapsed < event.duration;
      }));
    };

    updateEvents();
  }, [currentTime]);

  const getTimeRemaining = (event: DynamicEvent) => {
    const timeElapsed = (currentTime.getTime() - event.startTime.getTime()) / (1000 * 60);
    const remaining = Math.max(0, event.duration - timeElapsed);
    return Math.ceil(remaining);
  };

  const canParticipate = (event: DynamicEvent) => {
    if (!event.requirements) return true;
    
    if (event.requirements.level && playerLevel < event.requirements.level) {
      return false;
    }
    
    if (event.requirements.attribute && event.requirements.value) {
      const attrValue = playerAttributes[event.requirements.attribute as keyof typeof playerAttributes];
      if (attrValue < event.requirements.value) {
        return false;
      }
    }
    
    return true;
  };

  const getDifficultyColor = (difficulty: DynamicEvent['difficulty']) => {
    switch (difficulty) {
      case 'easy': return 'border-green-500/50 text-green-400';
      case 'medium': return 'border-yellow-500/50 text-yellow-400';
      case 'hard': return 'border-red-500/50 text-red-400';
      default: return 'border-gray-500/50 text-gray-400';
    }
  };

  if (activeEvents.length === 0) {
    return (
      <Card className="bg-black/60 border-cyan-500/30 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="text-cyan-400 pixel-font flex items-center gap-2">
            <Zap className="w-5 h-5" />
            Dynamic Events
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-6">
            <Star className="w-12 h-12 text-gray-500 mx-auto mb-2" />
            <p className="text-gray-400 pixel-font text-sm">No active events</p>
            <p className="text-gray-500 text-xs">New events spawn randomly as you learn!</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-black/60 border-cyan-500/30 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="text-cyan-400 pixel-font flex items-center gap-2">
          <Zap className="w-5 h-5" />
          Active Events ({activeEvents.length})
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 max-h-96 overflow-y-auto">
        <AnimatePresence>
          {activeEvents.map((event) => {
            const timeRemaining = getTimeRemaining(event);
            const eventType = eventTypes[event.type];
            const canJoin = canParticipate(event);
            
            return (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, scale: 0.8, x: -20 }}
                animate={{ opacity: 1, scale: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.8, x: 20 }}
                className={`p-4 bg-gradient-to-r ${eventType.color}/20 border border-cyan-500/40 rounded-lg relative overflow-hidden`}
              >
                {/* Animated background effect */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent animate-pulse"></div>
                
                <div className="relative z-10">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{eventType.icon}</span>
                      <div>
                        <h4 className="text-white pixel-font text-sm font-bold">{event.title}</h4>
                        <p className="text-cyan-300 text-xs pixel-font">{eventType.name}</p>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <Badge variant="outline" className={getDifficultyColor(event.difficulty)}>
                        {event.difficulty}
                      </Badge>
                      <div className="flex items-center gap-1 text-xs text-gray-400">
                        <Clock className="w-3 h-3" />
                        <span className="pixel-font">{timeRemaining}m left</span>
                      </div>
                    </div>
                  </div>
                  
                  <p className="text-gray-300 text-xs mb-3">{event.description}</p>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex flex-wrap gap-1">
                      {event.rewards.xp && (
                        <Badge variant="outline" className="border-yellow-400/50 text-yellow-400 text-xs">
                          +{event.rewards.xp} XP
                        </Badge>
                      )}
                      {event.rewards.items?.length && (
                        <Badge variant="outline" className="border-blue-400/50 text-blue-400 text-xs">
                          {event.rewards.items.length} item{event.rewards.items.length > 1 ? 's' : ''}
                        </Badge>
                      )}
                      {event.rewards.unlocks?.length && (
                        <Badge variant="outline" className="border-purple-400/50 text-purple-400 text-xs">
                          Unlock
                        </Badge>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-2">
                      {event.type === 'community' && event.maxParticipants && (
                        <div className="flex items-center gap-1 text-xs text-gray-400">
                          <Users className="w-3 h-3" />
                          <span className="pixel-font">{event.participantCount}/{event.maxParticipants}</span>
                        </div>
                      )}
                      
                      <Button
                        size="sm"
                        onClick={() => onEventParticipate(event.id)}
                        disabled={!canJoin}
                        className={`${
                          canJoin 
                            ? 'bg-cyan-600 hover:bg-cyan-700 text-white' 
                            : 'bg-gray-600 text-gray-400 cursor-not-allowed'
                        } pixel-font text-xs`}
                      >
                        {canJoin ? 'Join' : 'Locked'}
                      </Button>
                    </div>
                  </div>
                  
                  {!canJoin && event.requirements && (
                    <div className="mt-2 text-xs text-red-400 pixel-font">
                      Requires: {event.requirements.level && `Level ${event.requirements.level}`}
                      {event.requirements.attribute && ` ${event.requirements.attribute} ${event.requirements.value}+`}
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}