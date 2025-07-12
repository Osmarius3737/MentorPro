import { Router } from 'express';
import multer from 'multer';
import { z } from 'zod';
import { db } from './db-new';
import { 
  mentorNotes, 
  noteToCourseMappings, 
  noteReviews, 
  userFavoriteNotes,
  insertMentorNoteSchema,
  insertNoteToCourseMappingSchema,
  insertNoteReviewSchema,
  courses,
  lessons,
  type MentorNote,
  type InsertMentorNote 
} from '../shared/schema';
import { eq, and, sql, desc, asc } from 'drizzle-orm';
import { requireAuth } from './auth';
import * as fs from 'fs';
import * as path from 'path';
import { promisify } from 'util';

const router = Router();

// Konfiguracja multer dla uploadów
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = 'uploads/mentor-notes';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain', 'image/jpeg', 'image/png', 'image/gif'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Nieobsługiwany typ pliku'), false);
    }
  }
});

// GET /api/mentor-notes - Pobierz notatki użytkownika
router.get('/', requireAuth, async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Parametry filtrowania
    const { page = 1, limit = 10, subject, difficulty, isPublic, search } = req.query;
    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const offset = (pageNum - 1) * limitNum;

    // Budowanie zapytania
    let query = db.select().from(mentorNotes).where(eq(mentorNotes.userId, userId));

    // Filtrowanie
    if (subject) {
      query = query.where(eq(mentorNotes.subject, subject as string));
    }
    if (difficulty) {
      query = query.where(eq(mentorNotes.difficulty, difficulty as string));
    }
    if (isPublic !== undefined) {
      query = query.where(eq(mentorNotes.isPublic, isPublic === 'true'));
    }
    if (search) {
      query = query.where(
        sql`${mentorNotes.title} ILIKE ${`%${search}%`} OR ${mentorNotes.extractedText} ILIKE ${`%${search}%`}`
      );
    }

    const notes = await query
      .orderBy(desc(mentorNotes.createdAt))
      .limit(limitNum)
      .offset(offset);

    // Policz całkowitą liczbę notatek
    const totalCountResult = await db
      .select({ count: sql<number>`count(*)` })
      .from(mentorNotes)
      .where(eq(mentorNotes.userId, userId));

    const totalCount = totalCountResult[0]?.count || 0;

    res.json({
      notes,
      pagination: {
        page: pageNum,
        limit: limitNum,
        totalCount,
        totalPages: Math.ceil(totalCount / limitNum)
      }
    });
  } catch (error) {
    console.error('Error fetching mentor notes:', error);
    res.status(500).json({ error: 'Failed to fetch notes' });
  }
});

// POST /api/mentor-notes/upload - Upload nowej notatki
router.post('/upload', requireAuth, upload.single('file'), async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const { title, subject, difficulty = 'intermediate', language = 'pl', tags = '', isPublic = false } = req.body;

    if (!title) {
      return res.status(400).json({ error: 'Title is required' });
    }

    const tagsArray = tags ? tags.split(',').map((tag: string) => tag.trim()) : [];

    const newNote: InsertMentorNote = {
      userId,
      title,
      originalFileName: req.file.originalname,
      fileType: req.file.mimetype,
      fileSize: req.file.size,
      filePath: req.file.path,
      subject,
      difficulty,
      language,
      tags: tagsArray,
      isPublic: isPublic === 'true'
    };

    const [insertedNote] = await db.insert(mentorNotes).values(newNote).returning();

    // Rozpocznij przetwarzanie w tle
    processNoteFile(insertedNote.id, req.file.path, req.file.mimetype);

    res.status(201).json({
      success: true,
      note: insertedNote,
      message: 'Notatka została przesłana i jest przetwarzana w tle'
    });
  } catch (error) {
    console.error('Error uploading note:', error);
    res.status(500).json({ error: 'Failed to upload note' });
  }
});

// GET /api/mentor-notes/:id - Pobierz konkretną notatkę
router.get('/:id', requireAuth, async (req, res) => {
  try {
    const userId = req.user?.id;
    const noteId = parseInt(req.params.id);

    if (!userId || isNaN(noteId)) {
      return res.status(400).json({ error: 'Invalid request' });
    }

    const [note] = await db
      .select()
      .from(mentorNotes)
      .where(
        and(
          eq(mentorNotes.id, noteId),
          eq(mentorNotes.userId, userId)
        )
      );

    if (!note) {
      return res.status(404).json({ error: 'Note not found' });
    }

    // Zwiększ licznik wyświetleń
    await db
      .update(mentorNotes)
      .set({ viewCount: sql`${mentorNotes.viewCount} + 1` })
      .where(eq(mentorNotes.id, noteId));

    res.json(note);
  } catch (error) {
    console.error('Error fetching note:', error);
    res.status(500).json({ error: 'Failed to fetch note' });
  }
});

// POST /api/mentor-notes/:id/convert-to-course - Konwertuj notatkę na kurs
router.post('/:id/convert-to-course', requireAuth, async (req, res) => {
  try {
    const userId = req.user?.id;
    const noteId = parseInt(req.params.id);

    if (!userId || isNaN(noteId)) {
      return res.status(400).json({ error: 'Invalid request' });
    }

    const { 
      courseTitle, 
      courseDescription, 
      conversionType = 'auto', 
      categoryId = 1,
      lessonTheme = 'standard',
      generateQuizzes = true,
      generateFlashcards = true,
      sectionsCount = 5
    } = req.body;

    // Pobierz notatkę
    const [note] = await db
      .select()
      .from(mentorNotes)
      .where(
        and(
          eq(mentorNotes.id, noteId),
          eq(mentorNotes.userId, userId)
        )
      );

    if (!note) {
      return res.status(404).json({ error: 'Note not found' });
    }

    if (note.processingStatus !== 'completed') {
      return res.status(400).json({ error: 'Note is not ready for conversion yet' });
    }

    // Utwórz kurs
    const [newCourse] = await db.insert(courses).values({
      title: courseTitle || note.title,
      description: courseDescription || `Kurs utworzony automatycznie z notatki: ${note.title}`,
      categoryId,
      authorId: userId,
      lessonTheme,
      hashtags: note.tags || [],
      published: false
    }).returning();

    // Konwertuj treść na lekcje
    const convertedLessons = await convertNoteToLessons(note, newCourse.id, {
      generateQuizzes,
      generateFlashcards,
      sectionsCount
    });

    // Zapisz mapping
    await db.insert(noteToCourseMappings).values({
      noteId: note.id,
      courseId: newCourse.id,
      conversionType,
      conversionSettings: {
        generateQuizzes,
        generateFlashcards,
        sectionsCount
      }
    });

    // Zwiększ licznik konwersji
    await db
      .update(mentorNotes)
      .set({ convertedToCoursesCount: sql`${mentorNotes.convertedToCoursesCount} + 1` })
      .where(eq(mentorNotes.id, noteId));

    res.json({
      success: true,
      course: newCourse,
      lessons: convertedLessons,
      message: 'Notatka została pomyślnie przekonwertowana na kurs'
    });
  } catch (error) {
    console.error('Error converting note to course:', error);
    res.status(500).json({ error: 'Failed to convert note to course' });
  }
});

// DELETE /api/mentor-notes/:id - Usuń notatkę
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const userId = req.user?.id;
    const noteId = parseInt(req.params.id);

    if (!userId || isNaN(noteId)) {
      return res.status(400).json({ error: 'Invalid request' });
    }

    const [note] = await db
      .select()
      .from(mentorNotes)
      .where(
        and(
          eq(mentorNotes.id, noteId),
          eq(mentorNotes.userId, userId)
        )
      );

    if (!note) {
      return res.status(404).json({ error: 'Note not found' });
    }

    // Usuń plik z dysku
    if (note.filePath && fs.existsSync(note.filePath)) {
      fs.unlinkSync(note.filePath);
    }

    // Usuń z bazy danych
    await db.delete(mentorNotes).where(eq(mentorNotes.id, noteId));

    res.json({ success: true, message: 'Note deleted successfully' });
  } catch (error) {
    console.error('Error deleting note:', error);
    res.status(500).json({ error: 'Failed to delete note' });
  }
});

// Funkcja do przetwarzania pliku notatki
async function processNoteFile(noteId: number, filePath: string, mimeType: string) {
  try {
    // Zaktualizuj status na "processing"
    await db
      .update(mentorNotes)
      .set({ processingStatus: 'processing' })
      .where(eq(mentorNotes.id, noteId));

    let extractedText = '';
    let processedContent = {};

    // Przetwarzanie w zależności od typu pliku
    if (mimeType === 'application/pdf') {
      extractedText = await extractTextFromPDF(filePath);
    } else if (mimeType === 'text/plain') {
      extractedText = await extractTextFromTXT(filePath);
    } else if (mimeType.startsWith('image/')) {
      extractedText = await extractTextFromImage(filePath);
    } else if (mimeType.includes('document')) {
      extractedText = await extractTextFromDoc(filePath);
    }

    // Przetwórz treść przez AI
    processedContent = await processContentWithAI(extractedText);

    // Zaktualizuj notatkę
    await db
      .update(mentorNotes)
      .set({
        extractedText,
        processedContent,
        processingStatus: 'completed'
      })
      .where(eq(mentorNotes.id, noteId));

    console.log(`✅ Note ${noteId} processed successfully`);
  } catch (error) {
    console.error(`❌ Error processing note ${noteId}:`, error);
    
    // Zaktualizuj status na "failed"
    await db
      .update(mentorNotes)
      .set({ 
        processingStatus: 'failed',
        processingError: error instanceof Error ? error.message : 'Unknown error'
      })
      .where(eq(mentorNotes.id, noteId));
  }
}

// Funkcje pomocnicze do ekstrakcji tekstu
async function extractTextFromPDF(filePath: string): Promise<string> {
  try {
    const pdfParse = (await import('pdf-parse')).default;
    const pdfBuffer = fs.readFileSync(filePath);
    const data = await pdfParse(pdfBuffer);
    return data.text;
  } catch (error) {
    console.error('Error extracting text from PDF:', error);
    throw new Error('Failed to extract text from PDF');
  }
}

async function extractTextFromTXT(filePath: string): Promise<string> {
  return fs.readFileSync(filePath, 'utf-8');
}

async function extractTextFromImage(filePath: string): Promise<string> {
  // Implementacja OCR - na razie mock
  return 'OCR text extraction not yet implemented';
}

async function extractTextFromDoc(filePath: string): Promise<string> {
  // Implementacja extractora dla dokumentów Word - na razie mock
  return 'Word document text extraction not yet implemented';
}

// Funkcja do przetwarzania treści przez AI
async function processContentWithAI(text: string): Promise<any> {
  try {
    // Import OpenAI
    const { OpenAI } = await import('openai');
    
    if (!process.env.OPENAI_API_KEY) {
      throw new Error('OpenAI API key not configured');
    }

    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

    const prompt = `
Przeanalizuj poniższy tekst notatki i wyodrębnij z niego strukturę edukacyjną:

1. Główne tematy i sekcje
2. Kluczowe pojęcia i definicje
3. Potencjalne pytania quizowe
4. Fiszki do nauki
5. Podsumowanie każdej sekcji

Zwróć odpowiedź w formacie JSON z następującą strukturą:
{
  "sections": [
    {
      "title": "Tytuł sekcji",
      "content": "Treść sekcji",
      "keyTerms": ["termin1", "termin2"],
      "summary": "Podsumowanie sekcji"
    }
  ],
  "flashcards": [
    {
      "question": "Pytanie",
      "answer": "Odpowiedź"
    }
  ],
  "quizQuestions": [
    {
      "question": "Pytanie",
      "options": ["A", "B", "C", "D"],
      "correctAnswer": 0,
      "explanation": "Wyjaśnienie"
    }
  ]
}

Tekst notatki:
${text}
`;

    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 2000
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error('No content received from AI');
    }

    return JSON.parse(content);
  } catch (error) {
    console.error('Error processing content with AI:', error);
    return {
      sections: [],
      flashcards: [],
      quizQuestions: []
    };
  }
}

// Funkcja do konwersji notatki na lekcje
async function convertNoteToLessons(note: MentorNote, courseId: number, options: any): Promise<any[]> {
  try {
    const processedContent = note.processedContent as any;
    
    if (!processedContent || !processedContent.sections) {
      throw new Error('Note content is not properly processed');
    }

    const createdLessons = [];

    // Utwórz lekcje z sekcji
    for (let i = 0; i < processedContent.sections.length; i++) {
      const section = processedContent.sections[i];
      
      const lessonContent = {
        sections: [
          {
            id: `section-${i}`,
            title: section.title,
            blocks: [
              {
                type: 'text',
                content: section.content
              }
            ]
          }
        ]
      };

      // Dodaj quiz jeśli dostępny
      if (options.generateQuizzes && processedContent.quizQuestions?.length > 0) {
        lessonContent.sections[0].blocks.push({
          type: 'quiz',
          content: {
            questions: processedContent.quizQuestions.slice(0, 3) // Pierwsze 3 pytania
          }
        });
      }

      // Dodaj fiszki jeśli dostępne
      if (options.generateFlashcards && processedContent.flashcards?.length > 0) {
        lessonContent.sections[0].blocks.push({
          type: 'flashcards',
          content: {
            cards: processedContent.flashcards.slice(0, 5) // Pierwsze 5 fiszek
          }
        });
      }

      const [lesson] = await db.insert(lessons).values({
        title: section.title,
        description: section.summary || '',
        courseId,
        content: lessonContent,
        order: i + 1,
        icon: 'book'
      }).returning();

      createdLessons.push(lesson);
    }

    return createdLessons;
  } catch (error) {
    console.error('Error converting note to lessons:', error);
    throw error;
  }
}

export default router;