import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface CourseHero {
  name: string;
  class: {
    id: string;
    name: string;
    description: string;
    icon: React.ReactNode;
    color: string;
  };
  avatar: {
    id: string;
    name: string;
    sprite: string;
  };
  level: number;
  xp: number;
  attributePoints: number;
  attributes: {
    INT: number;
    DEX: number;
    CHA: number;
    WIS: number;
    LCK: number;
  };
  completedQuests: string[];
  unlockedPerks: string[];
}

interface LevelUpModalProps {
  hero: CourseHero;
  newLevel: number;
  onLevelUpComplete: (updatedHero: CourseHero) => void;
}

export default function LevelUpModal({ hero, newLevel, onLevelUpComplete }: LevelUpModalProps) {
  const [availablePoints, setAvailablePoints] = useState(1); // 1 point per level up
  const [tempAttributes, setTempAttributes] = useState({ ...hero.attributes });

  const handleAttributeChange = (attr: keyof typeof tempAttributes, change: number) => {
    if (change > 0 && availablePoints <= 0) return;
    if (change < 0 && tempAttributes[attr] <= hero.attributes[attr]) return;
    
    setTempAttributes(prev => ({
      ...prev,
      [attr]: prev[attr] + change
    }));
    setAvailablePoints(prev => prev - change);
  };

  const handleConfirmLevelUp = () => {
    const updatedHero: CourseHero = {
      ...hero,
      level: newLevel,
      attributes: { ...tempAttributes },
      attributePoints: hero.attributePoints
    };
    
    onLevelUpComplete(updatedHero);
  };

  const getAttributeDescription = (attr: string) => {
    switch (attr) {
      case 'INT': return 'Increases quiz XP bonuses and unlocks logic challenges';
      case 'DEX': return 'Grants speed completion bonuses and time-based rewards';
      case 'CHA': return 'Enhances community interactions and social quest rewards';
      case 'WIS': return 'Improves memory retention and flashcard effectiveness';
      case 'LCK': return 'Increases chances for rare rewards and bonus side quests';
      default: return '';
    }
  };

  const getUnlockedPerks = (attr: string, value: number) => {
    const perks = [];
    if (value >= 5) {
      switch (attr) {
        case 'INT': perks.push('Insightful Learner: +10% quiz XP'); break;
        case 'DEX': perks.push('Speed Demon: Completion time bonuses'); break;
        case 'CHA': perks.push('Community Leader: Enhanced social rewards'); break;
        case 'WIS': perks.push('Memory Master: Flashcard recall bonus'); break;
        case 'LCK': perks.push('Fortune Favored: Random treasure events'); break;
      }
    }
    if (value >= 10) {
      switch (attr) {
        case 'INT': perks.push('Genius Mind: Advanced logic puzzles'); break;
        case 'DEX': perks.push('Lightning Fast: Speed trial access'); break;
        case 'CHA': perks.push('Inspiring Presence: Team quest bonuses'); break;
        case 'WIS': perks.push('Ancient Knowledge: Hidden content unlocks'); break;
        case 'LCK': perks.push('Blessed by RNG: Daily lucky draws'); break;
      }
    }
    return perks;
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div
        className="bg-gradient-to-b from-yellow-600 to-orange-700 border-4 border-yellow-400 rounded-lg p-2 max-w-2xl w-full"
        initial={{ scale: 0.5, opacity: 0, rotateY: 180 }}
        animate={{ scale: 1, opacity: 1, rotateY: 0 }}
        transition={{ type: "spring", duration: 0.8 }}
      >
        <Card className="bg-gradient-to-b from-gray-900 via-gray-800 to-black border-2 border-yellow-500/50">
          <CardHeader className="text-center">
            <motion.div
              className="text-6xl mb-4"
              animate={{ 
                scale: [1, 1.2, 1],
                rotate: [0, 10, -10, 0]
              }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              🎉
            </motion.div>
            <CardTitle className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 via-orange-400 to-red-400 pixel-font">
              LEVEL UP!
            </CardTitle>
            <div className="text-center mt-4">
              <div className="text-2xl text-white pixel-font mb-2">{hero.name}</div>
              <div className="flex items-center justify-center gap-4">
                <Badge className="bg-gray-600 text-white pixel-font text-lg px-4 py-2">
                  Level {hero.level}
                </Badge>
                <div className="text-yellow-400 pixel-font text-2xl">→</div>
                <Badge className="bg-yellow-600 text-white pixel-font text-lg px-4 py-2">
                  Level {newLevel}
                </Badge>
              </div>
            </div>
          </CardHeader>
          
          <CardContent className="space-y-6">
            <div className="text-center">
              <div className="text-lg text-yellow-300 pixel-font mb-2">
                You have gained 1 attribute point!
              </div>
              <Badge className="bg-orange-600 text-white pixel-font">
                {availablePoints} point{availablePoints !== 1 ? 's' : ''} remaining
              </Badge>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              {Object.entries(tempAttributes).map(([attr, value]) => (
                <div key={attr} className="bg-gray-800/70 rounded-lg border border-gray-600 p-4">
                  <div className="text-center mb-3">
                    <div className="text-sm text-gray-300 pixel-font mb-1">
                      {attr === 'INT' && '🧠 Intelligence'}
                      {attr === 'DEX' && '⚡ Dexterity'}
                      {attr === 'CHA' && '💬 Charisma'}
                      {attr === 'WIS' && '📚 Wisdom'}
                      {attr === 'LCK' && '🍀 Luck'}
                    </div>
                    
                    <div className="flex items-center justify-center gap-2 mb-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleAttributeChange(attr as keyof typeof tempAttributes, -1)}
                        disabled={value <= hero.attributes[attr as keyof typeof hero.attributes]}
                        className="w-6 h-6 p-0 border-red-500/50 text-red-400 hover:bg-red-500/10"
                      >
                        -
                      </Button>
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-yellow-600 to-orange-600 border-2 border-yellow-400/70 flex items-center justify-center">
                        <span className="text-white font-bold pixel-font">{value}</span>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleAttributeChange(attr as keyof typeof tempAttributes, 1)}
                        disabled={availablePoints <= 0}
                        className="w-6 h-6 p-0 border-green-500/50 text-green-400 hover:bg-green-500/10"
                      >
                        +
                      </Button>
                    </div>
                    
                    {value !== hero.attributes[attr as keyof typeof hero.attributes] && (
                      <div className="text-xs text-yellow-400 pixel-font">
                        +{value - hero.attributes[attr as keyof typeof hero.attributes]}
                      </div>
                    )}
                  </div>
                  
                  <div className="text-xs text-gray-400 pixel-font text-center mb-2">
                    {getAttributeDescription(attr)}
                  </div>
                  
                  {getUnlockedPerks(attr, value).length > 0 && (
                    <div className="space-y-1">
                      {getUnlockedPerks(attr, value).map((perk, index) => (
                        <div key={index} className="text-xs bg-green-900/30 border border-green-500/30 rounded px-2 py-1">
                          <span className="text-green-400 pixel-font">{perk}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {availablePoints > 0 && (
              <div className="text-center p-3 bg-orange-900/30 border border-orange-500/50 rounded-lg">
                <p className="text-orange-300 text-sm pixel-font">
                  Assign your remaining {availablePoints} attribute point{availablePoints !== 1 ? 's' : ''} to continue!
                </p>
              </div>
            )}

            <div className="flex justify-center">
              <Button
                onClick={handleConfirmLevelUp}
                disabled={availablePoints > 0}
                className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white pixel-font text-lg px-8 py-3 disabled:opacity-50"
              >
                {availablePoints > 0 ? `Assign ${availablePoints} more point${availablePoints !== 1 ? 's' : ''}` : 'Confirm Level Up!'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}