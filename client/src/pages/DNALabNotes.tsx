import React, { useState } from 'react';
import { useRoute, useLocation } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Save, Plus, Microscope, FileText, Trash2 } from 'lucide-react';

interface Course {
  id: number;
  title: string;
  description: string;
  categoryId: number;
  lessonTheme?: string;
}

interface Note {
  id: string;
  title: string;
  content: string;
  lessonId?: number;
  createdAt: Date;
  updatedAt: Date;
}

export default function DNALabNotes() {
  const [, params] = useRoute('/dna/:courseId/notes');
  const [, setLocation] = useLocation();
  const [notes, setNotes] = useState<Note[]>([]);
  const [newNote, setNewNote] = useState({ title: '', content: '' });
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  
  const courseId = params?.courseId ? parseInt(params.courseId) : null;

  const { data: course } = useQuery<Course>({
    queryKey: [`/api/courses/${courseId}`],
    enabled: !!courseId,
  });

  const handleSaveNote = () => {
    if (!newNote.title.trim() || !newNote.content.trim()) return;
    
    const note: Note = {
      id: Date.now().toString(),
      title: newNote.title,
      content: newNote.content,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    setNotes([...notes, note]);
    setNewNote({ title: '', content: '' });
  };

  const handleDeleteNote = (noteId: string) => {
    setNotes(notes.filter(note => note.id !== noteId));
    if (selectedNote?.id === noteId) {
      setSelectedNote(null);
    }
  };

  const handleUpdateNote = (updatedNote: Note) => {
    setNotes(notes.map(note => 
      note.id === updatedNote.id 
        ? { ...updatedNote, updatedAt: new Date() }
        : note
    ));
    setSelectedNote({ ...updatedNote, updatedAt: new Date() });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-950 via-teal-900 to-black">
      {/* Header */}
      <div className="container mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-8">
          <Button
            onClick={() => setLocation(`/dna/${courseId}`)}
            variant="outline"
            className="bg-black/50 border-cyan-400/30 text-cyan-400 hover:bg-cyan-400/10"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to DNA Lab
          </Button>
          
          <Badge variant="outline" className="border-emerald-400/50 text-emerald-400 px-4 py-2">
            🧬 Lab Notes
          </Badge>
        </div>

        <motion.div
          className="text-center mb-8"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-teal-400 to-emerald-400 mb-2">
            Research Notes
          </h1>
          <p className="text-cyan-300">Personal laboratory notebook for {course?.title}</p>
        </motion.div>

        {/* Notes Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Notes List */}
          <motion.div
            className="lg:col-span-1 space-y-4"
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <Card className="bg-black/60 border-teal-500/30 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-white">
                  <FileText className="w-5 h-5 text-teal-400" />
                  Lab Notebook
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {notes.length === 0 ? (
                  <p className="text-gray-400 text-sm italic">No research notes yet. Start documenting your findings!</p>
                ) : (
                  notes.map((note) => (
                    <motion.div
                      key={note.id}
                      className={`p-3 rounded-lg cursor-pointer transition-all ${
                        selectedNote?.id === note.id
                          ? 'bg-cyan-400/20 border border-cyan-400/50'
                          : 'bg-gray-800/50 hover:bg-gray-700/50'
                      }`}
                      onClick={() => setSelectedNote(note)}
                      whileHover={{ scale: 1.02 }}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h4 className="text-white font-medium text-sm mb-1">{note.title}</h4>
                          <p className="text-gray-400 text-xs line-clamp-2">{note.content}</p>
                          <p className="text-gray-500 text-xs mt-1">
                            {note.createdAt.toLocaleDateString()}
                          </p>
                        </div>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteNote(note.id);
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

          {/* Note Editor */}
          <motion.div
            className="lg:col-span-2"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="bg-black/60 border-emerald-500/30 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-white">
                  <Microscope className="w-5 h-5 text-emerald-400" />
                  {selectedNote ? 'Edit Research Note' : 'New Research Entry'}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {selectedNote ? (
                  /* Edit existing note */
                  <div className="space-y-4">
                    <Input
                      value={selectedNote.title}
                      onChange={(e) => setSelectedNote({ ...selectedNote, title: e.target.value })}
                      placeholder="Research title..."
                      className="bg-gray-800/50 border-gray-600 text-white placeholder-gray-400"
                    />
                    <Textarea
                      value={selectedNote.content}
                      onChange={(e) => setSelectedNote({ ...selectedNote, content: e.target.value })}
                      placeholder="Document your findings, observations, and insights..."
                      rows={12}
                      className="bg-gray-800/50 border-gray-600 text-white placeholder-gray-400 resize-none"
                    />
                    <div className="flex gap-2">
                      <Button
                        onClick={() => handleUpdateNote(selectedNote)}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white"
                      >
                        <Save className="w-4 h-4 mr-2" />
                        Update Note
                      </Button>
                      <Button
                        onClick={() => setSelectedNote(null)}
                        variant="outline"
                        className="border-gray-600 text-gray-300"
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  /* Create new note */
                  <div className="space-y-4">
                    <Input
                      value={newNote.title}
                      onChange={(e) => setNewNote({ ...newNote, title: e.target.value })}
                      placeholder="Research title..."
                      className="bg-gray-800/50 border-gray-600 text-white placeholder-gray-400"
                    />
                    <Textarea
                      value={newNote.content}
                      onChange={(e) => setNewNote({ ...newNote, content: e.target.value })}
                      placeholder="Document your findings, observations, and insights..."
                      rows={12}
                      className="bg-gray-800/50 border-gray-600 text-white placeholder-gray-400 resize-none"
                    />
                    <Button
                      onClick={handleSaveNote}
                      disabled={!newNote.title.trim() || !newNote.content.trim()}
                      className="bg-cyan-600 hover:bg-cyan-700 text-white disabled:opacity-50"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Save Research Note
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