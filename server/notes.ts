import { Request, Response } from 'express';
import { db } from './db-new';
import { mentorNotes, noteFolders, lessons, courses } from '../shared/schema';
import { eq, and, desc, asc, ilike, or } from 'drizzle-orm';
import { insertMentorNoteSchema, insertNoteFolderSchema } from '../shared/schema';

// Get all notes for a user
export async function getNotes(req: Request, res: Response) {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    const { search, tags, linkedLessonId, linkedCourseId, folderId, archived = 'false' } = req.query;

    // Build where conditions
    const conditions = [
      eq(mentorNotes.userId, userId),
      eq(mentorNotes.archived, archived === 'true')
    ];

    if (search) {
      conditions.push(
        or(
          ilike(mentorNotes.title, `%${search}%`),
          ilike(mentorNotes.content, `%${search}%`)
        )
      );
    }

    if (linkedLessonId) {
      conditions.push(eq(mentorNotes.linkedLessonId, Number(linkedLessonId)));
    }

    if (linkedCourseId) {
      conditions.push(eq(mentorNotes.linkedCourseId, Number(linkedCourseId)));
    }

    if (folderId) {
      conditions.push(eq(mentorNotes.folderId, Number(folderId)));
    }

    const notes = await db
      .select({
        note: mentorNotes,
        linkedLesson: lessons,
        linkedCourse: courses,
        folder: noteFolders,
      })
      .from(mentorNotes)
      .leftJoin(lessons, eq(mentorNotes.linkedLessonId, lessons.id))
      .leftJoin(courses, eq(mentorNotes.linkedCourseId, courses.id))
      .leftJoin(noteFolders, eq(mentorNotes.folderId, noteFolders.id))
      .where(and(...conditions))
      .orderBy(desc(mentorNotes.updatedAt));

    // Filter by tags if provided
    let filteredNotes = notes;
    if (tags) {
      const tagArray = Array.isArray(tags) ? tags : [tags];
      filteredNotes = notes.filter(({ note }) => 
        tagArray.some(tag => note.tags.includes(tag as string))
      );
    }

    res.json(filteredNotes);
  } catch (error) {
    console.error('Error fetching notes:', error);
    res.status(500).json({ message: 'Failed to fetch notes' });
  }
}

// Get a specific note
export async function getNote(req: Request, res: Response) {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    const { id } = req.params;

    const result = await db
      .select({
        note: mentorNotes,
        linkedLesson: lessons,
        linkedCourse: courses,
        folder: noteFolders,
      })
      .from(mentorNotes)
      .leftJoin(lessons, eq(mentorNotes.linkedLessonId, lessons.id))
      .leftJoin(courses, eq(mentorNotes.linkedCourseId, courses.id))
      .leftJoin(noteFolders, eq(mentorNotes.folderId, noteFolders.id))
      .where(
        and(
          eq(mentorNotes.id, Number(id)),
          eq(mentorNotes.userId, userId)
        )
      )
      .limit(1);

    if (result.length === 0) {
      return res.status(404).json({ message: 'Note not found' });
    }

    res.json(result[0]);
  } catch (error) {
    console.error('Error fetching note:', error);
    res.status(500).json({ message: 'Failed to fetch note' });
  }
}

// Create a new note
export async function createNote(req: Request, res: Response) {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    const validatedData = insertMentorNoteSchema.parse({
      ...req.body,
      userId,
    });

    const [newNote] = await db
      .insert(mentorNotes)
      .values(validatedData)
      .returning();

    res.status(201).json(newNote);
  } catch (error) {
    console.error('Error creating note:', error);
    res.status(500).json({ message: 'Failed to create note' });
  }
}

// Update a note
export async function updateNote(req: Request, res: Response) {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    const { id } = req.params;
    const updateData = req.body;

    // Remove fields that shouldn't be updated
    delete updateData.id;
    delete updateData.userId;
    delete updateData.createdAt;

    const [updatedNote] = await db
      .update(mentorNotes)
      .set({
        ...updateData,
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(mentorNotes.id, Number(id)),
          eq(mentorNotes.userId, userId)
        )
      )
      .returning();

    if (!updatedNote) {
      return res.status(404).json({ message: 'Note not found' });
    }

    res.json(updatedNote);
  } catch (error) {
    console.error('Error updating note:', error);
    res.status(500).json({ message: 'Failed to update note' });
  }
}

// Delete a note
export async function deleteNote(req: Request, res: Response) {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    const { id } = req.params;

    const [deletedNote] = await db
      .delete(mentorNotes)
      .where(
        and(
          eq(mentorNotes.id, Number(id)),
          eq(mentorNotes.userId, userId)
        )
      )
      .returning();

    if (!deletedNote) {
      return res.status(404).json({ message: 'Note not found' });
    }

    res.json({ message: 'Note deleted successfully' });
  } catch (error) {
    console.error('Error deleting note:', error);
    res.status(500).json({ message: 'Failed to delete note' });
  }
}

// Get all folders for a user
export async function getFolders(req: Request, res: Response) {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    const folders = await db
      .select()
      .from(noteFolders)
      .where(eq(noteFolders.userId, userId))
      .orderBy(asc(noteFolders.name));

    res.json(folders);
  } catch (error) {
    console.error('Error fetching folders:', error);
    res.status(500).json({ message: 'Failed to fetch folders' });
  }
}

// Create a new folder
export async function createFolder(req: Request, res: Response) {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    const validatedData = insertNoteFolderSchema.parse({
      ...req.body,
      userId,
    });

    const [newFolder] = await db
      .insert(noteFolders)
      .values(validatedData)
      .returning();

    res.status(201).json(newFolder);
  } catch (error) {
    console.error('Error creating folder:', error);
    res.status(500).json({ message: 'Failed to create folder' });
  }
}

// Update a folder
export async function updateFolder(req: Request, res: Response) {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    const { id } = req.params;
    const updateData = req.body;

    // Remove fields that shouldn't be updated
    delete updateData.id;
    delete updateData.userId;
    delete updateData.createdAt;

    const [updatedFolder] = await db
      .update(noteFolders)
      .set({
        ...updateData,
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(noteFolders.id, Number(id)),
          eq(noteFolders.userId, userId)
        )
      )
      .returning();

    if (!updatedFolder) {
      return res.status(404).json({ message: 'Folder not found' });
    }

    res.json(updatedFolder);
  } catch (error) {
    console.error('Error updating folder:', error);
    res.status(500).json({ message: 'Failed to update folder' });
  }
}

// Delete a folder
export async function deleteFolder(req: Request, res: Response) {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    const { id } = req.params;

    // Check if folder has notes
    const notesInFolder = await db
      .select()
      .from(mentorNotes)
      .where(
        and(
          eq(mentorNotes.folderId, Number(id)),
          eq(mentorNotes.userId, userId)
        )
      )
      .limit(1);

    if (notesInFolder.length > 0) {
      return res.status(400).json({ 
        message: 'Cannot delete folder that contains notes. Move notes to another folder first.' 
      });
    }

    const [deletedFolder] = await db
      .delete(noteFolders)
      .where(
        and(
          eq(noteFolders.id, Number(id)),
          eq(noteFolders.userId, userId)
        )
      )
      .returning();

    if (!deletedFolder) {
      return res.status(404).json({ message: 'Folder not found' });
    }

    res.json({ message: 'Folder deleted successfully' });
  } catch (error) {
    console.error('Error deleting folder:', error);
    res.status(500).json({ message: 'Failed to delete folder' });
  }
}

// Search notes with semantic search
export async function searchNotes(req: Request, res: Response) {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    const { query: searchQuery } = req.query;

    if (!searchQuery) {
      return res.status(400).json({ message: 'Search query is required' });
    }

    const notes = await db
      .select({
        note: mentorNotes,
        linkedLesson: lessons,
        linkedCourse: courses,
        folder: noteFolders,
      })
      .from(mentorNotes)
      .leftJoin(lessons, eq(mentorNotes.linkedLessonId, lessons.id))
      .leftJoin(courses, eq(mentorNotes.linkedCourseId, courses.id))
      .leftJoin(noteFolders, eq(mentorNotes.folderId, noteFolders.id))
      .where(
        and(
          eq(mentorNotes.userId, userId),
          eq(mentorNotes.archived, false),
          or(
            ilike(mentorNotes.title, `%${searchQuery}%`),
            ilike(mentorNotes.content, `%${searchQuery}%`)
          )
        )
      )
      .orderBy(desc(mentorNotes.updatedAt));

    res.json(notes);
  } catch (error) {
    console.error('Error searching notes:', error);
    res.status(500).json({ message: 'Failed to search notes' });
  }
}

// Get notes linked to a specific lesson
export async function getNotesForLesson(req: Request, res: Response) {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    const { lessonId } = req.params;

    const notes = await db
      .select()
      .from(mentorNotes)
      .where(
        and(
          eq(mentorNotes.userId, userId),
          eq(mentorNotes.linkedLessonId, Number(lessonId)),
          eq(mentorNotes.archived, false)
        )
      )
      .orderBy(desc(mentorNotes.updatedAt));

    res.json(notes);
  } catch (error) {
    console.error('Error fetching notes for lesson:', error);
    res.status(500).json({ message: 'Failed to fetch notes for lesson' });
  }
}

// Get popular tags
export async function getPopularTags(req: Request, res: Response) {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    const notes = await db
      .select({
        tags: mentorNotes.tags,
      })
      .from(mentorNotes)
      .where(
        and(
          eq(mentorNotes.userId, userId),
          eq(mentorNotes.archived, false)
        )
      );

    // Count tag frequency
    const tagCounts: Record<string, number> = {};
    notes.forEach(({ tags }) => {
      tags.forEach(tag => {
        tagCounts[tag] = (tagCounts[tag] || 0) + 1;
      });
    });

    // Sort by frequency and return top tags
    const popularTags = Object.entries(tagCounts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 20)
      .map(([tag, count]) => ({ tag, count }));

    res.json(popularTags);
  } catch (error) {
    console.error('Error fetching popular tags:', error);
    res.status(500).json({ message: 'Failed to fetch popular tags' });
  }
}