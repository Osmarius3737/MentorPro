import React, { useState } from 'react';
import { useRoute, useLocation } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Save, Plus, Telescope, FileText, Trash2 } from 'lucide-react';

interface Course {
  id: number;
  title: string;
  description: string;
  categoryId: number;
  lessonTheme?: string;
}

interface LogEntry {
  id: string;
  title: string;
  content: string;
  missionId?: number;
  stardate: Date;
  updatedAt: Date;
}

export default function GalaxyCaptainsLog() {
  const [, params] = useRoute('/galaxy/:courseId/log');
  const [, setLocation] = useLocation();
  const [logEntries, setLogEntries] = useState<LogEntry[]>([]);
  const [newEntry, setNewEntry] = useState({ title: '', content: '' });
  const [selectedEntry, setSelectedEntry] = useState<LogEntry | null>(null);
  
  const courseId = params?.courseId ? parseInt(params.courseId) : null;

  const { data: course } = useQuery<Course>({
    queryKey: [`/api/courses/${courseId}`],
    enabled: !!courseId,
  });

  const handleSaveEntry = () => {
    if (!newEntry.title.trim() || !newEntry.content.trim()) return;
    
    const entry: LogEntry = {
      id: Date.now().toString(),
      title: newEntry.title,
      content: newEntry.content,
      stardate: new Date(),
      updatedAt: new Date(),
    };
    
    setLogEntries([...logEntries, entry]);
    setNewEntry({ title: '', content: '' });
  };

  const handleDeleteEntry = (entryId: string) => {
    setLogEntries(logEntries.filter(entry => entry.id !== entryId));
    if (selectedEntry?.id === entryId) {
      setSelectedEntry(null);
    }
  };

  const handleUpdateEntry = (updatedEntry: LogEntry) => {
    setLogEntries(logEntries.map(entry => 
      entry.id === updatedEntry.id 
        ? { ...updatedEntry, updatedAt: new Date() }
        : entry
    ));
    setSelectedEntry({ ...updatedEntry, updatedAt: new Date() });
  };

  const formatStardate = (date: Date) => {
    return `Stardate ${date.getFullYear()}.${String(date.getMonth() + 1).padStart(2, '0')}.${String(date.getDate()).padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-950 via-purple-900 to-black">
      <div className="container mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-8">
          <Button
            onClick={() => setLocation(`/galaxy/${courseId}`)}
            variant="outline"
            className="bg-black/50 border-purple-400/30 text-purple-400 hover:bg-purple-400/10"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Galaxy
          </Button>
          
          <Badge variant="outline" className="border-blue-400/50 text-blue-400 px-4 py-2">
            📖 Captain's Log
          </Badge>
        </div>

        <motion.div
          className="text-center mb-8"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-blue-400 to-cyan-400 mb-2">
            Captain's Personal Log
          </h1>
          <p className="text-purple-300">Mission records for {course?.title}</p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          <motion.div
            className="lg:col-span-1 space-y-4"
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <Card className="bg-black/60 border-indigo-500/30 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-white">
                  <FileText className="w-5 h-5 text-indigo-400" />
                  Mission Logs
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {logEntries.length === 0 ? (
                  <p className="text-gray-400 text-sm italic">No mission logs recorded. Begin documenting your space journey!</p>
                ) : (
                  logEntries.map((entry) => (
                    <motion.div
                      key={entry.id}
                      className={`p-3 rounded-lg cursor-pointer transition-all ${
                        selectedEntry?.id === entry.id
                          ? 'bg-purple-400/20 border border-purple-400/50'
                          : 'bg-gray-800/50 hover:bg-gray-700/50'
                      }`}
                      onClick={() => setSelectedEntry(entry)}
                      whileHover={{ scale: 1.02 }}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h4 className="text-white font-medium text-sm mb-1">{entry.title}</h4>
                          <p className="text-gray-400 text-xs line-clamp-2">{entry.content}</p>
                          <p className="text-gray-500 text-xs mt-1">
                            {formatStardate(entry.stardate)}
                          </p>
                        </div>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteEntry(entry.id);
                          }}
                          className="text-red-400 hover:text-red-300 hover:bg-red-400/10"
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </motion.div>
                  ))
                )}
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            className="lg:col-span-2"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="bg-black/60 border-blue-500/30 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-white">
                  <Telescope className="w-5 h-5 text-blue-400" />
                  {selectedEntry ? 'Edit Log Entry' : 'New Mission Log'}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {selectedEntry ? (
                  <div className="space-y-4">
                    <Input
                      value={selectedEntry.title}
                      onChange={(e) => setSelectedEntry({ ...selectedEntry, title: e.target.value })}
                      placeholder="Mission log title..."
                      className="bg-gray-800/50 border-gray-600 text-white placeholder-gray-400"
                    />
                    <Textarea
                      value={selectedEntry.content}
                      onChange={(e) => setSelectedEntry({ ...selectedEntry, content: e.target.value })}
                      placeholder="Record mission observations, discoveries, and tactical notes..."
                      rows={12}
                      className="bg-gray-800/50 border-gray-600 text-white placeholder-gray-400 resize-none"
                    />
                    <div className="flex gap-2">
                      <Button
                        onClick={() => handleUpdateEntry(selectedEntry)}
                        className="bg-blue-600 hover:bg-blue-700 text-white"
                      >
                        <Save className="w-4 h-4 mr-2" />
                        Update Log
                      </Button>
                      <Button
                        onClick={() => setSelectedEntry(null)}
                        variant="outline"
                        className="border-gray-600 text-gray-300"
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <Input
                      value={newEntry.title}
                      onChange={(e) => setNewEntry({ ...newEntry, title: e.target.value })}
                      placeholder="Mission log title..."
                      className="bg-gray-800/50 border-gray-600 text-white placeholder-gray-400"
                    />
                    <Textarea
                      value={newEntry.content}
                      onChange={(e) => setNewEntry({ ...newEntry, content: e.target.value })}
                      placeholder="Record mission observations, discoveries, and tactical notes..."
                      rows={12}
                      className="bg-gray-800/50 border-gray-600 text-white placeholder-gray-400 resize-none"
                    />
                    <Button
                      onClick={handleSaveEntry}
                      disabled={!newEntry.title.trim() || !newEntry.content.trim()}
                      className="bg-purple-600 hover:bg-purple-700 text-white disabled:opacity-50"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Record Mission Log
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  );
}