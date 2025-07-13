import { Router } from 'express';
import multer from 'multer';
import { z } from 'zod';
import { db } from './db-new';
import { 
  mentorNotes, 
  mentorNotePages,
  mentorNoteAiContent,
  mentorNotesSocial,
  insertMentorNoteSchema,
  insertMentorNotePageSchema,
  insertMentorNoteAiContentSchema,
  insertMentorNotesSocialSchema,
  courses,
  lessons,
  type MentorNote,
  type InsertMentorNote,
  type MentorNotePage,
  type InsertMentorNotePage,
  type MentorNoteAiContent,
  type InsertMentorNoteAiContent
} from '../shared/schema-simple';
import { eq, and, sql, desc, asc, like } from 'drizzle-orm';
import { requireAuth } from './auth';
import * as fs from 'fs';
import * as path from 'path';
import { promisify } from 'util';
import { v4 as uuidv4 } from 'uuid';
import OpenAI from 'openai';

const router = Router();

// Initialize OpenAI
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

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
    const userId = req.user?.id || '123456'; // fallback for demo user
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Parametry filtrowania
    const { page = 1, limit = 12, subject, difficulty, isPublic, search } = req.query;
    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const offset = (pageNum - 1) * limitNum;

    // Budowanie zapytania
    let whereCondition = eq(mentorNotes.ownerId, userId);
    
    // Filtrowanie
    if (subject && subject !== 'all') {
      whereCondition = and(whereCondition, sql`${mentorNotes.tags} @> ${JSON.stringify([subject])}`);
    }
    
    if (search) {
      whereCondition = and(whereCondition, like(mentorNotes.title, `%${search}%`));
    }

    // Pobierz notatki
    const notes = await db
      .select()
      .from(mentorNotes)
      .where(whereCondition)
      .orderBy(desc(mentorNotes.createdAt))
      .limit(limitNum)
      .offset(offset);

    // Pobierz całkowitą liczbę notatek
    const totalCount = await db
      .select({ count: sql`count(*)` })
      .from(mentorNotes)
      .where(whereCondition);

    const total = Number(totalCount[0].count);
    const totalPages = Math.ceil(total / limitNum);

    res.json({
      notes,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages,
        hasMore: pageNum < totalPages
      }
    });
  } catch (error) {
    console.error('Error fetching mentor notes:', error);
    res.status(500).json({ error: 'Failed to fetch notes' });
  }
});

// OCR Processing Function
async function processOCR(filePath: string, mimeType: string): Promise<string> {
  try {
    if (mimeType === 'application/pdf') {
      const pdfParse = (await import('pdf-parse')).default;
      const fileBuffer = fs.readFileSync(filePath);
      const data = await pdfParse(fileBuffer);
      return data.text;
    } else if (mimeType.startsWith('image/')) {
      const Tesseract = (await import('tesseract.js')).default;
      const { data: { text } } = await Tesseract.recognize(filePath, 'eng+pol');
      return text;
    } else if (mimeType === 'text/plain') {
      return fs.readFileSync(filePath, 'utf8');
    }
    return '';
  } catch (error) {
    console.error('OCR processing error:', error);
    return '';
  }
}

// AI Analysis Function
async function analyzeWithAI(text: string): Promise<any> {
  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: 'You are an educational content analyzer. Analyze the provided text and extract key information in Polish.'
        },
        {
          role: 'user',
          content: `Przeanalizuj następujący tekst i zwróć strukturę JSON z: 
          - keywords: lista kluczowych słów
          - topics: lista głównych tematów
          - summary: krótkie streszczenie
          - structure: wykryte nagłówki i strukturę
          - difficulty: poziom trudności (beginner/intermediate/advanced)
          - subject: przewidywany przedmiot
          
          Tekst: ${text.slice(0, 3000)}`
        }
      ],
      response_format: { type: "json_object" }
    });

    return JSON.parse(response.choices[0].message.content || '{}');
  } catch (error) {
    console.error('AI analysis error:', error);
    return {};
  }
}

// POST /api/mentor-notes - Utwórz nową notatkę
router.post('/', requireAuth, upload.single('file'), async (req, res) => {
  try {
    const userId = req.user?.id || '123456'; // fallback for demo user
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { title, tags, isPublic } = req.body;
    const file = req.file;

    if (!title) {
      return res.status(400).json({ error: 'Title is required' });
    }

    const noteId = uuidv4();
    let ocrText = '';
    let aiAnalysis = {};

    // Proces OCR jeśli jest plik
    if (file) {
      try {
        // Aktualizuj status na "processing"
        await db.insert(mentorNotes).values({
          id: noteId,
          title,
          ownerId: userId,
          tags: tags && tags !== '' ? JSON.parse(tags) : [],
          isPublic: isPublic === 'true',
          originalFileName: file.originalname,
          fileType: file.mimetype,
          fileSize: file.size,
          filePath: file.path,
          processingStatus: 'processing',
          ocrText: '',
          aiAnalysis: {}
        });

        // Proces OCR w tle
        ocrText = await processOCR(file.path, file.mimetype);
        
        // Analiza AI
        if (ocrText) {
          aiAnalysis = await analyzeWithAI(ocrText);
        }

        // Aktualizuj notatkę z wynikami
        await db.update(mentorNotes)
          .set({
            processingStatus: 'completed',
            ocrText,
            aiAnalysis,
            updatedAt: new Date()
          })
          .where(eq(mentorNotes.id, noteId));

        res.json({ 
          id: noteId,
          message: 'Note created and processed successfully',
          ocrText,
          aiAnalysis
        });
      } catch (error) {
        console.error('Processing error:', error);
        
        // Aktualizuj status na "failed"
        await db.update(mentorNotes)
          .set({
            processingStatus: 'failed',
            updatedAt: new Date()
          })
          .where(eq(mentorNotes.id, noteId));

        res.status(500).json({ error: 'Failed to process file' });
      }
    } else {
      // Utwórz pustą notatkę bez pliku
      await db.insert(mentorNotes).values({
        id: noteId,
        title,
        ownerId: userId,
        tags: tags && tags !== '' ? JSON.parse(tags) : [],
        isPublic: isPublic === 'true',
        processingStatus: 'completed',
        ocrText: '',
        aiAnalysis: {}
      });

      res.json({ 
        id: noteId,
        message: 'Empty note created successfully' 
      });
    }
  } catch (error) {
    console.error('Error creating note:', error);
    res.status(500).json({ error: 'Failed to create note' });
  }
});

// GET /api/mentor-notes/:id - Pobierz konkretną notatkę
router.get('/:id', requireAuth, async (req, res) => {
  try {
    const userId = req.user?.id;
    const noteId = req.params.id;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const note = await db
      .select()
      .from(mentorNotes)
      .where(and(eq(mentorNotes.id, noteId), eq(mentorNotes.ownerId, userId)))
      .limit(1);

    if (note.length === 0) {
      return res.status(404).json({ error: 'Note not found' });
    }

    // Pobierz strony notatki
    const pages = await db
      .select()
      .from(mentorNotePages)
      .where(eq(mentorNotePages.noteId, noteId))
      .orderBy(asc(mentorNotePages.pageNumber));

    // Pobierz AI content
    const aiContent = await db
      .select()
      .from(mentorNoteAiContent)
      .where(eq(mentorNoteAiContent.noteId, noteId))
      .orderBy(desc(mentorNoteAiContent.createdAt));

    res.json({
      ...note[0],
      pages,
      aiContent
    });
  } catch (error) {
    console.error('Error fetching note:', error);
    res.status(500).json({ error: 'Failed to fetch note' });
  }
});

// DELETE /api/mentor-notes/:id - Usuń notatkę
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const userId = req.user?.id;
    const noteId = req.params.id;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Sprawdź czy notatka należy do użytkownika
    const note = await db
      .select()
      .from(mentorNotes)
      .where(and(eq(mentorNotes.id, noteId), eq(mentorNotes.ownerId, userId)))
      .limit(1);

    if (note.length === 0) {
      return res.status(404).json({ error: 'Note not found' });
    }

    // Usuń plik jeśli istnieje
    if (note[0].filePath && fs.existsSync(note[0].filePath)) {
      fs.unlinkSync(note[0].filePath);
    }

    // Usuń powiązane dane
    await db.delete(mentorNoteAiContent).where(eq(mentorNoteAiContent.noteId, noteId));
    await db.delete(mentorNotePages).where(eq(mentorNotePages.noteId, noteId));
    await db.delete(mentorNotesSocial).where(eq(mentorNotesSocial.noteId, noteId));
    await db.delete(mentorNotes).where(eq(mentorNotes.id, noteId));

    res.json({ message: 'Note deleted successfully' });
  } catch (error) {
    console.error('Error deleting note:', error);
    res.status(500).json({ error: 'Failed to delete note' });
  }
});

// POST /api/mentor-notes/:id/pages - Dodaj lub aktualizuj stronę notatki
router.post('/:id/pages', requireAuth, async (req, res) => {
  try {
    const userId = req.user?.id;
    const noteId = req.params.id;
    const { pageNumber, canvasData, textBlocks, metadata } = req.body;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Sprawdź czy notatka należy do użytkownika
    const note = await db
      .select()
      .from(mentorNotes)
      .where(and(eq(mentorNotes.id, noteId), eq(mentorNotes.ownerId, userId)))
      .limit(1);

    if (note.length === 0) {
      return res.status(404).json({ error: 'Note not found' });
    }

    const pageId = uuidv4();
    
    // Sprawdź czy strona już istnieje
    const existingPage = await db
      .select()
      .from(mentorNotePages)
      .where(and(eq(mentorNotePages.noteId, noteId), eq(mentorNotePages.pageNumber, pageNumber)))
      .limit(1);

    if (existingPage.length > 0) {
      // Aktualizuj istniejącą stronę
      await db.update(mentorNotePages)
        .set({
          canvasData,
          textBlocks,
          metadata,
          updatedAt: new Date()
        })
        .where(eq(mentorNotePages.id, existingPage[0].id));

      res.json({ message: 'Page updated successfully', pageId: existingPage[0].id });
    } else {
      // Utwórz nową stronę
      await db.insert(mentorNotePages).values({
        id: pageId,
        noteId,
        pageNumber,
        canvasData,
        textBlocks,
        metadata
      });

      res.json({ message: 'Page created successfully', pageId });
    }
  } catch (error) {
    console.error('Error saving page:', error);
    res.status(500).json({ error: 'Failed to save page' });
  }
});

// POST /api/mentor-notes/:id/ai-generate - Generuj treści AI
router.post('/:id/ai-generate', requireAuth, async (req, res) => {
  try {
    const userId = req.user?.id;
    const noteId = req.params.id;
    const { contentType, prompt, pageId } = req.body;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Sprawdź czy notatka należy do użytkownika
    const note = await db
      .select()
      .from(mentorNotes)
      .where(and(eq(mentorNotes.id, noteId), eq(mentorNotes.ownerId, userId)))
      .limit(1);

    if (note.length === 0) {
      return res.status(404).json({ error: 'Note not found' });
    }

    // Pobierz tekst z notatki
    const sourceText = note[0].ocrText || '';
    
    if (!sourceText) {
      return res.status(400).json({ error: 'No text content available for AI generation' });
    }

    // Generuj treść AI
    let aiPrompt = '';
    switch (contentType) {
      case 'flashcard':
        aiPrompt = `Na podstawie tego tekstu wygeneruj fiszki (pytanie i odpowiedź) w formacie JSON: {"flashcards": [{"question": "...", "answer": "..."}]}. Tekst: ${sourceText.slice(0, 2000)}`;
        break;
      case 'quiz':
        aiPrompt = `Na podstawie tego tekstu wygeneruj quiz (pytania wielokrotnego wyboru) w formacie JSON: {"questions": [{"question": "...", "options": ["a", "b", "c", "d"], "correct": "a"}]}. Tekst: ${sourceText.slice(0, 2000)}`;
        break;
      case 'summary':
        aiPrompt = `Napisz krótkie streszczenie tego tekstu w formacie JSON: {"summary": "..."}. Tekst: ${sourceText.slice(0, 2000)}`;
        break;
      default:
        aiPrompt = prompt + ` Tekst: ${sourceText.slice(0, 2000)}`;
    }

    const response = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: 'You are an educational content generator. Always respond in Polish and return valid JSON.'
        },
        {
          role: 'user',
          content: aiPrompt
        }
      ],
      response_format: { type: "json_object" }
    });

    const content = JSON.parse(response.choices[0].message.content || '{}');
    const aiContentId = uuidv4();

    // Zapisz wygenerowaną treść
    await db.insert(mentorNoteAiContent).values({
      id: aiContentId,
      noteId,
      pageId,
      contentType,
      content,
      prompt: aiPrompt,
      model: 'gpt-4',
      tokensUsed: response.usage?.total_tokens || 0
    });

    res.json({
      id: aiContentId,
      contentType,
      content,
      tokensUsed: response.usage?.total_tokens || 0
    });
  } catch (error) {
    console.error('Error generating AI content:', error);
    res.status(500).json({ error: 'Failed to generate AI content' });
  }
});

export default router;