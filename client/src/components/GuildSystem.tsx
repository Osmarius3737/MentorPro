import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Users, Crown, Shield, Sword, Star, Trophy, Target, Clock } from 'lucide-react';

interface Guild {
  id: string;
  name: string;
  motto: string;
  icon: string;
  memberCount: number;
  maxMembers: number;
  level: number;
  xp: number;
  isPrivate: boolean;
  createdAt: Date;
  objectives: GuildObjective[];
}

interface GuildMember {
  id: string;
  name: string;
  avatar: string;
  role: 'leader' | 'officer' | 'member';
  level: number;
  contribution: number;
  joinedAt: Date;
  isOnline: boolean;
}

interface GuildObjective {
  id: string;
  title: string;
  description: string;
  type: 'xp' | 'lessons' | 'quizzes' | 'time' | 'collaboration';
  target: number;
  current: number;
  deadline?: Date;
  reward: string;
  isActive: boolean;
}

interface TeamQuest {
  id: string;
  title: string;
  description: string;
  difficulty: 'easy' | 'medium' | 'hard' | 'legendary';
  requiredMembers: number;
  timeLimit: number; // in hours
  rewards: {
    xp: number;
    items?: string[];
    titles?: string[];
  };
  progress: {
    current: number;
    target: number;
  };
  participants: string[];
  isActive: boolean;
}

interface GuildSystemProps {
  currentGuild?: Guild;
  onJoinGuild: (guildId: string) => void;
  onCreateGuild: (guildData: any) => void;
  onLeaveGuild: () => void;
}

const mockGuilds: Guild[] = [
  {
    id: 'guild1',
    name: 'Knowledge Seekers',
    motto: 'Learning together, growing stronger',
    icon: '📚',
    memberCount: 15,
    maxMembers: 20,
    level: 8,
    xp: 3200,
    isPrivate: false,
    createdAt: new Date('2024-01-15'),
    objectives: [
      {
        id: 'obj1',
        title: 'Complete 100 Lessons',
        description: 'Guild members complete a total of 100 lessons this week',
        type: 'lessons',
        target: 100,
        current: 67,
        reward: 'Guild XP Boost for 3 days',
        isActive: true
      }
    ]
  },
  {
    id: 'guild2',
    name: 'Code Warriors',
    motto: 'Debug by day, code by night',
    icon: '⚔️',
    memberCount: 12,
    maxMembers: 15,
    level: 12,
    xp: 5800,
    isPrivate: false,
    createdAt: new Date('2023-11-20'),
    objectives: []
  },
  {
    id: 'guild3',
    name: 'Study Dragons',
    motto: 'Hoarding knowledge like treasure',
    icon: '🐉',
    memberCount: 8,
    maxMembers: 25,
    level: 5,
    xp: 1500,
    isPrivate: true,
    createdAt: new Date('2024-02-10'),
    objectives: []
  }
];

const mockTeamQuests: TeamQuest[] = [
  {
    id: 'quest1',
    title: 'Knowledge Gathering Expedition',
    description: 'Collect 500 knowledge points as a team through lessons and quizzes',
    difficulty: 'medium',
    requiredMembers: 3,
    timeLimit: 48,
    rewards: {
      xp: 200,
      items: ['Wisdom Scroll', 'Team Badge'],
      titles: ['Knowledge Gatherer']
    },
    progress: { current: 287, target: 500 },
    participants: [],
    isActive: true
  },
  {
    id: 'quest2',
    title: 'Speed Learning Challenge',
    description: 'Complete 20 lessons in under 24 hours with perfect scores',
    difficulty: 'hard',
    requiredMembers: 5,
    timeLimit: 24,
    rewards: {
      xp: 350,
      items: ['Lightning Badge', 'Speed Rune'],
      titles: ['Swift Learner']
    },
    progress: { current: 0, target: 20 },
    participants: [],
    isActive: true
  }
];

export default function GuildSystem({ currentGuild, onJoinGuild, onCreateGuild, onLeaveGuild }: GuildSystemProps) {
  const [showCreateGuild, setShowCreateGuild] = useState(false);
  const [newGuildData, setNewGuildData] = useState({
    name: '',
    motto: '',
    icon: '🛡️',
    isPrivate: false
  });

  const handleCreateGuild = () => {
    if (!newGuildData.name.trim()) return;
    onCreateGuild(newGuildData);
    setShowCreateGuild(false);
    setNewGuildData({ name: '', motto: '', icon: '🛡️', isPrivate: false });
  };

  const getDifficultyColor = (difficulty: TeamQuest['difficulty']) => {
    switch (difficulty) {
      case 'easy': return 'from-green-600 to-emerald-600';
      case 'medium': return 'from-yellow-600 to-orange-600';
      case 'hard': return 'from-red-600 to-rose-600';
      case 'legendary': return 'from-purple-600 to-violet-600';
      default: return 'from-gray-600 to-gray-700';
    }
  };

  const guildIcons = ['🛡️', '⚔️', '📚', '🏰', '🐉', '🦅', '🌟', '💎', '🔥', '⚡'];

  if (!currentGuild) {
    return (
      <Card className="bg-black/60 border-purple-500/30 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="text-purple-400 pixel-font flex items-center gap-2">
            <Users className="w-5 h-5" />
            Guild System
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="browse" className="w-full">
            <TabsList className="grid w-full grid-cols-2 bg-black/60 border border-gray-700">
              <TabsTrigger value="browse" className="data-[state=active]:bg-purple-600 data-[state=active]:text-white pixel-font">
                Browse Guilds
              </TabsTrigger>
              <TabsTrigger value="create" className="data-[state=active]:bg-purple-600 data-[state=active]:text-white pixel-font">
                Create Guild
              </TabsTrigger>
            </TabsList>

            <TabsContent value="browse" className="mt-4">
              <div className="space-y-3">
                {mockGuilds.map((guild) => (
                  <motion.div
                    key={guild.id}
                    className="p-4 bg-gray-800/50 rounded-lg border border-gray-600 hover:border-purple-500/50 transition-all cursor-pointer"
                    whileHover={{ scale: 1.02 }}
                    onClick={() => onJoinGuild(guild.id)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="text-2xl">{guild.icon}</div>
                        <div>
                          <h4 className="text-white font-bold pixel-font flex items-center gap-2">
                            {guild.name}
                            {guild.isPrivate && <Shield className="w-4 h-4 text-yellow-400" />}
                          </h4>
                          <p className="text-gray-300 text-sm italic">"{guild.motto}"</p>
                          <div className="flex items-center gap-3 mt-1">
                            <Badge variant="outline" className="border-purple-400/50 text-purple-400 text-xs">
                              Level {guild.level}
                            </Badge>
                            <span className="text-xs text-gray-400 pixel-font">
                              {guild.memberCount}/{guild.maxMembers} members
                            </span>
                          </div>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        className="bg-purple-600 hover:bg-purple-700 text-white pixel-font"
                      >
                        {guild.isPrivate ? 'Request' : 'Join'}
                      </Button>
                    </div>
                  </motion.div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="create" className="mt-4">
              <div className="space-y-4">
                <div>
                  <label className="text-sm text-gray-300 mb-2 block pixel-font">Guild Name</label>
                  <Input
                    value={newGuildData.name}
                    onChange={(e) => setNewGuildData({ ...newGuildData, name: e.target.value })}
                    placeholder="Enter guild name..."
                    className="bg-gray-800/50 border-gray-600 text-white pixel-font"
                    maxLength={30}
                  />
                </div>

                <div>
                  <label className="text-sm text-gray-300 mb-2 block pixel-font">Guild Motto</label>
                  <Input
                    value={newGuildData.motto}
                    onChange={(e) => setNewGuildData({ ...newGuildData, motto: e.target.value })}
                    placeholder="Your guild's motto..."
                    className="bg-gray-800/50 border-gray-600 text-white pixel-font"
                    maxLength={50}
                  />
                </div>

                <div>
                  <label className="text-sm text-gray-300 mb-2 block pixel-font">Guild Icon</label>
                  <div className="grid grid-cols-5 gap-2">
                    {guildIcons.map((icon) => (
                      <Button
                        key={icon}
                        variant="outline"
                        size="sm"
                        onClick={() => setNewGuildData({ ...newGuildData, icon })}
                        className={`p-3 ${newGuildData.icon === icon ? 'border-yellow-400 bg-yellow-400/10' : 'border-gray-600'}`}
                      >
                        <span className="text-xl">{icon}</span>
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="private"
                    checked={newGuildData.isPrivate}
                    onChange={(e) => setNewGuildData({ ...newGuildData, isPrivate: e.target.checked })}
                    className="rounded border-gray-600"
                  />
                  <label htmlFor="private" className="text-sm text-gray-300 pixel-font">
                    Private Guild (invitation only)
                  </label>
                </div>

                <Button
                  onClick={handleCreateGuild}
                  disabled={!newGuildData.name.trim()}
                  className="w-full bg-purple-600 hover:bg-purple-700 text-white pixel-font disabled:opacity-50"
                >
                  Create Guild
                </Button>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-black/60 border-purple-500/30 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="text-purple-400 pixel-font flex items-center gap-2 justify-between">
          <div className="flex items-center gap-2">
            <span className="text-lg">{currentGuild.icon}</span>
            {currentGuild.name}
          </div>
          <Badge className="bg-purple-600 text-white pixel-font">
            Level {currentGuild.level}
          </Badge>
        </CardTitle>
        <div className="text-sm text-gray-300 italic">"{currentGuild.motto}"</div>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid w-full grid-cols-3 bg-black/60 border border-gray-700">
            <TabsTrigger value="overview" className="data-[state=active]:bg-purple-600 data-[state=active]:text-white pixel-font text-xs">
              Overview
            </TabsTrigger>
            <TabsTrigger value="quests" className="data-[state=active]:bg-purple-600 data-[state=active]:text-white pixel-font text-xs">
              Team Quests
            </TabsTrigger>
            <TabsTrigger value="members" className="data-[state=active]:bg-purple-600 data-[state=active]:text-white pixel-font text-xs">
              Members
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="mt-4 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-3 bg-gray-800/50 rounded border border-gray-600">
                <div className="text-lg font-bold text-purple-400 pixel-font">{currentGuild.memberCount}</div>
                <div className="text-xs text-gray-400 pixel-font">Members</div>
              </div>
              <div className="text-center p-3 bg-gray-800/50 rounded border border-gray-600">
                <div className="text-lg font-bold text-blue-400 pixel-font">{currentGuild.xp}</div>
                <div className="text-xs text-gray-400 pixel-font">Guild XP</div>
              </div>
            </div>

            {currentGuild.objectives.length > 0 && (
              <div>
                <h4 className="text-yellow-400 pixel-font text-sm mb-2">🎯 Active Objectives</h4>
                {currentGuild.objectives.map((objective) => (
                  <div key={objective.id} className="p-3 bg-yellow-900/20 border border-yellow-500/40 rounded-lg">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h5 className="text-white pixel-font text-sm">{objective.title}</h5>
                        <p className="text-gray-300 text-xs">{objective.description}</p>
                      </div>
                      <Badge className="bg-yellow-600 text-white pixel-font text-xs">
                        {objective.reward}
                      </Badge>
                    </div>
                    <Progress 
                      value={(objective.current / objective.target) * 100} 
                      className="h-2 mb-1" 
                    />
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-400 pixel-font">
                        {objective.current}/{objective.target}
                      </span>
                      <span className="text-yellow-400 pixel-font">
                        {Math.round((objective.current / objective.target) * 100)}% complete
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <Button
              onClick={onLeaveGuild}
              variant="outline"
              size="sm"
              className="w-full border-red-500/50 text-red-400 hover:bg-red-500/10 pixel-font"
            >
              Leave Guild
            </Button>
          </TabsContent>

          <TabsContent value="quests" className="mt-4 space-y-3">
            <h4 className="text-cyan-400 pixel-font text-sm">⚔️ Available Team Quests</h4>
            {mockTeamQuests.map((quest) => (
              <motion.div
                key={quest.id}
                className={`p-4 bg-gradient-to-r ${getDifficultyColor(quest.difficulty)}/20 border border-cyan-500/40 rounded-lg`}
                whileHover={{ scale: 1.02 }}
              >
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h5 className="text-white pixel-font text-sm flex items-center gap-2">
                      {quest.title}
                      <Badge className={`bg-gradient-to-r ${getDifficultyColor(quest.difficulty)} text-white text-xs pixel-font`}>
                        {quest.difficulty}
                      </Badge>
                    </h5>
                    <p className="text-gray-300 text-xs">{quest.description}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-4 text-xs text-gray-400 mb-2">
                  <span className="flex items-center gap-1">
                    <Users className="w-3 h-3" />
                    {quest.requiredMembers} members needed
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {quest.timeLimit}h limit
                  </span>
                </div>

                <Progress 
                  value={(quest.progress.current / quest.progress.target) * 100} 
                  className="h-2 mb-2" 
                />
                
                <div className="flex justify-between items-center">
                  <span className="text-xs text-gray-400 pixel-font">
                    {quest.progress.current}/{quest.progress.target} progress
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-yellow-400 pixel-font">+{quest.rewards.xp} XP</span>
                    <Button size="sm" className="bg-cyan-600 hover:bg-cyan-700 text-white pixel-font text-xs">
                      Join Quest
                    </Button>
                  </div>
                </div>
              </motion.div>
            ))}
          </TabsContent>

          <TabsContent value="members" className="mt-4">
            <div className="text-center py-6 text-gray-400 pixel-font text-sm">
              Member list would show guild members, their roles, and contribution stats here.
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}