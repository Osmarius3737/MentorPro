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
}

interface CourseHeroCreatorProps {
  onHeroCreated: (hero: CourseHero) => void;
  onCancel: () => void;
}

const heroClasses: HeroClass[] = [
  {
    id: 'knight',
    name: 'Code Knight',
    description: 'Master of structured programming and debugging',
    icon: <Sword className="w-6 h-6" />,
    color: 'from-red-400 to-orange-500',
    stats: { strength: 8, intelligence: 6, agility: 4 }
  },
  {
    id: 'mage',
    name: 'Data Mage',
    description: 'Wielder of algorithms and complex calculations',
    icon: <Zap className="w-6 h-6" />,
    color: 'from-purple-400 to-blue-500',
    stats: { strength: 4, intelligence: 9, agility: 5 }
  },
  {
    id: 'scholar',
    name: 'Tech Scholar',
    description: 'Student of knowledge and continuous learning',
    icon: <BookOpen className="w-6 h-6" />,
    color: 'from-green-400 to-cyan-500',
    stats: { strength: 5, intelligence: 8, agility: 6 }
  },
  {
    id: 'guardian',
    name: 'System Guardian',
    description: 'Protector of code quality and best practices',
    icon: <Shield className="w-6 h-6" />,
    color: 'from-blue-400 to-indigo-500',
    stats: { strength: 7, intelligence: 6, agility: 7 }
  }
];

const heroAvatars: HeroAvatar[] = [
  { id: 'warrior', name: 'Pixel Warrior', sprite: '🧙‍♂️' },
  { id: 'archer', name: 'Code Archer', sprite: '🏹' },
  { id: 'wizard', name: 'Data Wizard', sprite: '🧙‍♀️' },
  { id: 'rogue', name: 'Bug Hunter', sprite: '🥷' },
  { id: 'paladin', name: 'Code Paladin', sprite: '⚔️' },
  { id: 'engineer', name: 'Tech Engineer', sprite: '👨‍💻' }
];

export default function CourseHeroCreator({ onHeroCreated, onCancel }: CourseHeroCreatorProps) {
  const [heroName, setHeroName] = useState('');
  const [selectedClass, setSelectedClass] = useState<HeroClass | null>(null);
  const [selectedAvatar, setSelectedAvatar] = useState<HeroAvatar | null>(null);

  const handleCreateHero = () => {
    if (!heroName.trim() || !selectedClass || !selectedAvatar) return;

    const hero: CourseHero = {
      name: heroName,
      class: selectedClass,
      avatar: selectedAvatar,
      level: 1,
      xp: 0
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
                        <div className="flex gap-2">
                          <Badge variant="outline" className="border-red-400/50 text-red-400 text-xs">
                            STR: {heroClass.stats.strength}
                          </Badge>
                          <Badge variant="outline" className="border-blue-400/50 text-blue-400 text-xs">
                            INT: {heroClass.stats.intelligence}
                          </Badge>
                          <Badge variant="outline" className="border-green-400/50 text-green-400 text-xs">
                            AGI: {heroClass.stats.agility}
                          </Badge>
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
                      <div className="flex gap-2 mt-2">
                        <Badge variant="outline" className="border-yellow-400/50 text-yellow-400 text-xs">
                          Level 1
                        </Badge>
                        <Badge variant="outline" className="border-blue-400/50 text-blue-400 text-xs">
                          XP: 0/100
                        </Badge>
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
              disabled={!heroName.trim() || !selectedClass || !selectedAvatar}
              className="bg-gradient-to-r from-yellow-600 to-orange-600 hover:from-yellow-700 hover:to-orange-700 text-white pixel-font disabled:opacity-50"
            >
              Begin Adventure!
            </Button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}