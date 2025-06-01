import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Sword, BookOpen, Zap, Shield } from 'lucide-react';

interface HeroClass {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  stats: {
    strength: number;
    intelligence: number;
    agility: number;
  };
  attributeBonuses: {
    INT: number;
    DEX: number;
    CHA: number;
    WIS: number;
    LCK: number;
  };
}

interface HeroAvatar {
  id: string;
  name: string;
  sprite: string;
}

interface CourseHero {
  name: string;
  class: HeroClass;
  avatar: HeroAvatar;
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

interface CourseHeroCreatorProps {
  onHeroCreated: (hero: CourseHero) => void;
  onCancel: () => void;
}

const heroClasses: HeroClass[] = [
  {
    id: 'warrior',
    name: 'Brave Warrior',
    description: 'Strong and determined, faces challenges head-on',
    icon: <Sword className="w-6 h-6" />,
    color: 'from-red-400 to-orange-500',
    stats: { strength: 8, intelligence: 6, agility: 4 },
    attributeBonuses: { INT: 0, DEX: 2, CHA: 1, WIS: 0, LCK: 0 }
  },
  {
    id: 'mage',
    name: 'Wise Mage',
    description: 'Master of knowledge and ancient wisdom',
    icon: <Zap className="w-6 h-6" />,
    color: 'from-purple-400 to-blue-500',
    stats: { strength: 4, intelligence: 9, agility: 5 },
    attributeBonuses: { INT: 2, DEX: 0, CHA: 0, WIS: 1, LCK: 0 }
  },
  {
    id: 'rogue',
    name: 'Swift Rogue',
    description: 'Quick and cunning, relies on speed and luck',
    icon: <BookOpen className="w-6 h-6" />,
    color: 'from-green-400 to-cyan-500',
    stats: { strength: 5, intelligence: 7, agility: 8 },
    attributeBonuses: { INT: 0, DEX: 1, CHA: 0, WIS: 0, LCK: 2 }
  },
  {
    id: 'paladin',
    name: 'Noble Paladin',
    description: 'Charismatic leader who inspires others',
    icon: <Shield className="w-6 h-6" />,
    color: 'from-blue-400 to-indigo-500',
    stats: { strength: 7, intelligence: 6, agility: 6 },
    attributeBonuses: { INT: 0, DEX: 0, CHA: 2, WIS: 1, LCK: 0 }
  }
];

const heroAvatars: HeroAvatar[] = [
  { id: 'warrior', name: 'Battle Warrior', sprite: '⚔️' },
  { id: 'knight', name: 'Noble Knight', sprite: '🛡️' },
  { id: 'wizard', name: 'Ancient Wizard', sprite: '🧙‍♂️' },
  { id: 'mage', name: 'Mystic Mage', sprite: '🧙‍♀️' },
  { id: 'rogue', name: 'Shadow Rogue', sprite: '🥷' },
  { id: 'archer', name: 'Swift Archer', sprite: '🏹' }
];

export default function CourseHeroCreator({ onHeroCreated, onCancel }: CourseHeroCreatorProps) {
  const [heroName, setHeroName] = useState('');
  const [selectedClass, setSelectedClass] = useState<HeroClass | null>(null);
  const [selectedAvatar, setSelectedAvatar] = useState<HeroAvatar | null>(null);
  const [availablePoints, setAvailablePoints] = useState(2); // Reduced from 5 to 2 since classes provide 3 bonus points
  const [attributes, setAttributes] = useState({
    INT: 1,
    DEX: 1,
    CHA: 1,
    WIS: 1,
    LCK: 1
  });

  const handleAttributeChange = (attr: keyof typeof attributes, change: number) => {
    if (change > 0 && availablePoints <= 0) return;
    if (change < 0 && attributes[attr] <= 1) return;
    
    setAttributes(prev => ({
      ...prev,
      [attr]: prev[attr] + change
    }));
    setAvailablePoints(prev => prev - change);
  };

  const handleCreateHero = () => {
    if (!heroName.trim() || !selectedClass || !selectedAvatar || availablePoints !== 0) return;

    // Apply class bonuses to base attributes
    const finalAttributes = {
      INT: attributes.INT + selectedClass.attributeBonuses.INT,
      DEX: attributes.DEX + selectedClass.attributeBonuses.DEX,
      CHA: attributes.CHA + selectedClass.attributeBonuses.CHA,
      WIS: attributes.WIS + selectedClass.attributeBonuses.WIS,
      LCK: attributes.LCK + selectedClass.attributeBonuses.LCK
    };

    const hero: CourseHero = {
      name: heroName,
      class: selectedClass,
      avatar: selectedAvatar,
      level: 1,
      xp: 0,
      attributePoints: 0,
      attributes: finalAttributes,
      completedQuests: [],
      unlockedPerks: []
    };

    onHeroCreated(hero);
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div
        className="bg-gradient-to-b from-gray-900 to-black border-2 border-yellow-400 rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto"
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        <div className="p-6">
          <div className="text-center mb-6">
            <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 via-orange-400 to-red-400 mb-2 pixel-font">
              CREATE YOUR COURSE HERO
            </h1>
            <p className="text-gray-300 pixel-font">Choose your learning adventure character</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Hero Name */}
            <div className="lg:col-span-3">
              <Card className="bg-black/60 border-yellow-500/30">
                <CardHeader>
                  <CardTitle className="text-yellow-400 pixel-font">Hero Name</CardTitle>
                </CardHeader>
                <CardContent>
                  <Input
                    value={heroName}
                    onChange={(e) => setHeroName(e.target.value)}
                    placeholder="Enter your hero's name..."
                    className="bg-gray-800/50 border-gray-600 text-white placeholder-gray-400 pixel-font text-lg"
                    maxLength={20}
                  />
                </CardContent>
              </Card>
            </div>

            {/* Class Selection */}
            <div className="lg:col-span-2">
              <Card className="bg-black/60 border-purple-500/30">
                <CardHeader>
                  <CardTitle className="text-purple-400 pixel-font">Choose Your Class</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {heroClasses.map((heroClass) => (
                      <motion.div
                        key={heroClass.id}
                        className={`p-4 rounded-lg cursor-pointer border-2 transition-all ${
                          selectedClass?.id === heroClass.id
                            ? 'border-yellow-400 bg-yellow-400/10'
                            : 'border-gray-600 bg-gray-800/50 hover:border-gray-500'
                        }`}
                        onClick={() => setSelectedClass(heroClass)}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <div className="flex items-center gap-3 mb-2">
                          <div className={`p-2 rounded bg-gradient-to-br ${heroClass.color}`}>
                            {heroClass.icon}
                          </div>
                          <div>
                            <h3 className="text-white font-bold pixel-font">{heroClass.name}</h3>
                          </div>
                        </div>
                        <p className="text-gray-300 text-sm mb-3">{heroClass.description}</p>
                        <div className="space-y-2">
                          <div className="text-xs text-gray-400 pixel-font">Class Bonuses:</div>
                          <div className="flex flex-wrap gap-1">
                            {Object.entries(heroClass.attributeBonuses).map(([attr, bonus]) => (
                              bonus > 0 && (
                                <Badge key={attr} variant="outline" className="border-yellow-400/50 text-yellow-400 text-xs">
                                  +{bonus} {attr}
                                </Badge>
                              )
                            ))}
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Avatar Selection */}
            <div className="lg:col-span-1">
              <Card className="bg-black/60 border-cyan-500/30">
                <CardHeader>
                  <CardTitle className="text-cyan-400 pixel-font">Choose Avatar</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-3">
                    {heroAvatars.map((avatar) => (
                      <motion.div
                        key={avatar.id}
                        className={`p-4 rounded-lg cursor-pointer border-2 text-center transition-all ${
                          selectedAvatar?.id === avatar.id
                            ? 'border-yellow-400 bg-yellow-400/10'
                            : 'border-gray-600 bg-gray-800/50 hover:border-gray-500'
                        }`}
                        onClick={() => setSelectedAvatar(avatar)}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        <div className="text-3xl mb-2">{avatar.sprite}</div>
                        <div className="text-white text-xs pixel-font">{avatar.name}</div>
                      </motion.div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Attribute Assignment */}
            <div className="lg:col-span-3">
              <Card className="bg-black/60 border-orange-500/30">
                <CardHeader>
                  <CardTitle className="text-orange-400 pixel-font flex items-center justify-between">
                    <span>⚡ Assign Attributes</span>
                    <Badge className="bg-orange-600 text-white pixel-font">
                      {availablePoints} points left
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                    {Object.entries(attributes).map(([attr, value]) => (
                      <div key={attr} className="text-center p-4 bg-gray-800/50 rounded-lg border border-gray-600">
                        <div className="text-sm text-gray-300 pixel-font mb-2">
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
                            onClick={() => handleAttributeChange(attr as keyof typeof attributes, -1)}
                            disabled={value <= 1}
                            className="w-8 h-8 p-0 border-red-500/50 text-red-400 hover:bg-red-500/10"
                          >
                            -
                          </Button>
                          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-yellow-600 to-orange-600 border-2 border-yellow-400/70 flex items-center justify-center">
                            <span className="text-white font-bold pixel-font">{value}</span>
                          </div>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleAttributeChange(attr as keyof typeof attributes, 1)}
                            disabled={availablePoints <= 0}
                            className="w-8 h-8 p-0 border-green-500/50 text-green-400 hover:bg-green-500/10"
                          >
                            +
                          </Button>
                        </div>
                        <div className="text-xs text-gray-400 pixel-font">
                          {attr === 'INT' && 'Quiz bonuses'}
                          {attr === 'DEX' && 'Speed rewards'}
                          {attr === 'CHA' && 'Community perks'}
                          {attr === 'WIS' && 'Memory bonuses'}
                          {attr === 'LCK' && 'Random rewards'}
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  {availablePoints > 0 && (
                    <div className="mt-4 p-3 bg-orange-900/30 border border-orange-500/50 rounded-lg">
                      <p className="text-orange-300 text-sm pixel-font text-center">
                        You must assign all {availablePoints} remaining attribute points to continue!
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Hero Preview */}
          {heroName && selectedClass && selectedAvatar && (
            <motion.div
              className="mt-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Card className="bg-black/60 border-green-500/30">
                <CardHeader>
                  <CardTitle className="text-green-400 pixel-font">Hero Preview</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-4 p-4 bg-gray-800/50 rounded-lg">
                    <div className="text-4xl">{selectedAvatar.sprite}</div>
                    <div>
                      <h3 className="text-white font-bold text-lg pixel-font">{heroName}</h3>
                      <p className="text-gray-300 pixel-font">{selectedClass.name}</p>
                      <div className="flex gap-2 mt-2 mb-3">
                        <Badge variant="outline" className="border-yellow-400/50 text-yellow-400 text-xs">
                          Level 1
                        </Badge>
                        <Badge variant="outline" className="border-blue-400/50 text-blue-400 text-xs">
                          XP: 0/100
                        </Badge>
                      </div>
                      <div className="grid grid-cols-5 gap-1 text-xs">
                        {Object.entries(attributes).map(([attr, value]) => {
                          const classBonus = selectedClass?.attributeBonuses[attr as keyof typeof selectedClass.attributeBonuses] || 0;
                          const finalValue = value + classBonus;
                          return (
                            <div key={attr} className="text-center">
                              <div className="text-gray-400 pixel-font">{attr}</div>
                              <div className="text-white font-bold pixel-font">
                                {finalValue}
                                {classBonus > 0 && (
                                  <span className="text-yellow-400 text-xs"> (+{classBonus})</span>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-4 mt-6 justify-end">
            <Button
              onClick={onCancel}
              variant="outline"
              className="border-gray-600 text-gray-300 pixel-font"
            >
              Cancel
            </Button>
            <Button
              onClick={handleCreateHero}
              disabled={!heroName.trim() || !selectedClass || !selectedAvatar || availablePoints > 0}
              className="bg-gradient-to-r from-yellow-600 to-orange-600 hover:from-yellow-700 hover:to-orange-700 text-white pixel-font disabled:opacity-50"
            >
              {availablePoints > 0 ? `Assign ${availablePoints} more points` : 'Begin Adventure!'}
            </Button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}