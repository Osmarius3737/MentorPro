import { eq, and, desc, asc } from "drizzle-orm";
import { 
  languages, 
  courses, 
  lessons, 
  lingqWords, 
  userLanguageStats, 
  lingqReviews,
  type Language,
  type Course,
  type Lesson,
  type LingqWord,
  type UserLanguageStats,
  type InsertLanguage,
  type InsertCourse,
  type InsertLesson,
  type InsertLingqWord,
  type InsertUserLanguageStats,
  type InsertLingqReview
} from "../shared/schema-simple";

// Database connection
import { db } from './db-new';
// Note: We're using the existing db connection from db-new.ts

export class LanguageService {
  // Language management
  async getAllLanguages(): Promise<Language[]> {
    return await db.select().from(languages).orderBy(asc(languages.name));
  }

  async getLanguageById(id: string): Promise<Language | null> {
    const result = await db.select().from(languages).where(eq(languages.id, id)).limit(1);
    return result[0] || null;
  }

  async createLanguage(data: InsertLanguage): Promise<Language> {
    const result = await db.insert(languages).values(data).returning();
    return result[0];
  }

  async updateLanguage(id: string, data: Partial<InsertLanguage>): Promise<Language | null> {
    const result = await db.update(languages).set(data).where(eq(languages.id, id)).returning();
    return result[0] || null;
  }

  async deleteLanguage(id: string): Promise<boolean> {
    const result = await db.delete(languages).where(eq(languages.id, id));
    return result.rowCount > 0;
  }

  // Course management (language-specific)
  async getCoursesByLanguage(languageId: string): Promise<Course[]> {
    return await db.select().from(courses)
      .where(eq(courses.languageId, languageId))
      .orderBy(asc(courses.level), asc(courses.title));
  }

  async getCourseById(id: number): Promise<Course | null> {
    const result = await db.select().from(courses).where(eq(courses.id, id)).limit(1);
    return result[0] || null;
  }

  async createCourse(data: InsertCourse): Promise<Course> {
    const result = await db.insert(courses).values(data).returning();
    return result[0];
  }

  async updateCourse(id: number, data: Partial<InsertCourse>): Promise<Course | null> {
    const result = await db.update(courses).set(data).where(eq(courses.id, id)).returning();
    return result[0] || null;
  }

  async deleteCourse(id: number): Promise<boolean> {
    const result = await db.delete(courses).where(eq(courses.id, id));
    return result.rowCount > 0;
  }

  // Lesson management with text content
  async getLessonsByCourse(courseId: number): Promise<Lesson[]> {
    return await db.select().from(lessons)
      .where(eq(lessons.courseId, courseId))
      .orderBy(asc(lessons.order));
  }

  async getLessonById(id: number): Promise<Lesson | null> {
    const result = await db.select().from(lessons).where(eq(lessons.id, id)).limit(1);
    return result[0] || null;
  }

  async createLesson(data: InsertLesson): Promise<Lesson> {
    const result = await db.insert(lessons).values(data).returning();
    return result[0];
  }

  async updateLesson(id: number, data: Partial<InsertLesson>): Promise<Lesson | null> {
    const result = await db.update(lessons).set(data).where(eq(lessons.id, id)).returning();
    return result[0] || null;
  }

  async deleteLesson(id: number): Promise<boolean> {
    const result = await db.delete(lessons).where(eq(lessons.id, id));
    return result.rowCount > 0;
  }

  // LingQ word management
  async getUserLingqWords(userId: string, languageId: string): Promise<LingqWord[]> {
    return await db.select().from(lingqWords)
      .where(and(
        eq(lingqWords.userId, userId),
        eq(lingqWords.languageId, languageId)
      ))
      .orderBy(desc(lingqWords.updatedAt));
  }

  async getLingqWordByText(userId: string, languageId: string, word: string): Promise<LingqWord | null> {
    const result = await db.select().from(lingqWords)
      .where(and(
        eq(lingqWords.userId, userId),
        eq(lingqWords.languageId, languageId),
        eq(lingqWords.word, word)
      ))
      .limit(1);
    return result[0] || null;
  }

  async createLingqWord(data: InsertLingqWord): Promise<LingqWord> {
    const result = await db.insert(lingqWords).values(data).returning();
    return result[0];
  }

  async updateLingqWord(id: number, data: Partial<InsertLingqWord>): Promise<LingqWord | null> {
    const result = await db.update(lingqWords).set(data).where(eq(lingqWords.id, id)).returning();
    return result[0] || null;
  }

  async updateLingqWordStatus(userId: string, languageId: string, word: string, status: number, translation?: string): Promise<LingqWord | null> {
    // First, try to find existing word
    const existingWord = await this.getLingqWordByText(userId, languageId, word);
    
    if (existingWord) {
      // Update existing word
      const updateData: Partial<InsertLingqWord> = { status, updatedAt: new Date() };
      if (translation) {
        updateData.translation = translation;
      }
      
      const result = await db.update(lingqWords)
        .set(updateData)
        .where(eq(lingqWords.id, existingWord.id))
        .returning();
      return result[0] || null;
    } else {
      // Create new word
      const newWord: InsertLingqWord = {
        userId,
        languageId,
        word,
        status,
        translation,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      return await this.createLingqWord(newWord);
    }
  }

  async deleteLingqWord(id: number): Promise<boolean> {
    const result = await db.delete(lingqWords).where(eq(lingqWords.id, id));
    return result.rowCount > 0;
  }

  // User language statistics
  async getUserLanguageStats(userId: string, languageId: string): Promise<UserLanguageStats | null> {
    const result = await db.select().from(userLanguageStats)
      .where(and(
        eq(userLanguageStats.userId, userId),
        eq(userLanguageStats.languageId, languageId)
      ))
      .limit(1);
    return result[0] || null;
  }

  async createUserLanguageStats(data: InsertUserLanguageStats): Promise<UserLanguageStats> {
    const result = await db.insert(userLanguageStats).values(data).returning();
    return result[0];
  }

  async updateUserLanguageStats(userId: string, languageId: string, data: Partial<InsertUserLanguageStats>): Promise<UserLanguageStats | null> {
    const result = await db.update(userLanguageStats)
      .set({ ...data, updatedAt: new Date() })
      .where(and(
        eq(userLanguageStats.userId, userId),
        eq(userLanguageStats.languageId, languageId)
      ))
      .returning();
    return result[0] || null;
  }

  async incrementUserStats(userId: string, languageId: string, stats: {
    knownWords?: number;
    lingqsCreated?: number;
    wordsRead?: number;
    minutesListened?: number;
    streak?: number;
  }): Promise<UserLanguageStats | null> {
    // Get existing stats or create new ones
    let existingStats = await this.getUserLanguageStats(userId, languageId);
    
    if (!existingStats) {
      const newStats: InsertUserLanguageStats = {
        userId,
        languageId,
        knownWords: 0,
        lingqsCreated: 0,
        wordsRead: 0,
        minutesListened: 0,
        streak: 0,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      existingStats = await this.createUserLanguageStats(newStats);
    }

    // Update stats
    const updateData: Partial<InsertUserLanguageStats> = {
      knownWords: existingStats.knownWords + (stats.knownWords || 0),
      lingqsCreated: existingStats.lingqsCreated + (stats.lingqsCreated || 0),
      wordsRead: existingStats.wordsRead + (stats.wordsRead || 0),
      minutesListened: existingStats.minutesListened + (stats.minutesListened || 0),
      streak: stats.streak !== undefined ? stats.streak : existingStats.streak,
      lastStudied: new Date(),
      updatedAt: new Date()
    };

    return await this.updateUserLanguageStats(userId, languageId, updateData);
  }

  // Text analysis for LingQ-style word parsing
  async analyzeText(text: string, languageId: string): Promise<{
    words: string[];
    uniqueWords: string[];
    wordCount: number;
    uniqueWordCount: number;
  }> {
    if (!text) {
      return { words: [], uniqueWords: [], wordCount: 0, uniqueWordCount: 0 };
    }

    // Basic word tokenization (can be enhanced for different languages)
    const words = text
      .toLowerCase()
      .replace(/[^\w\s]/g, ' ') // Remove punctuation
      .split(/\s+/)
      .filter(word => word.length > 0);

    const uniqueWords = [...new Set(words)];

    return {
      words,
      uniqueWords,
      wordCount: words.length,
      uniqueWordCount: uniqueWords.length
    };
  }

  // Get word statistics for user
  async getUserWordStats(userId: string, languageId: string): Promise<{
    totalWords: number;
    knownWords: number;
    learningWords: number;
    newWords: number;
    statusCounts: { [key: number]: number };
  }> {
    const userWords = await this.getUserLingqWords(userId, languageId);
    
    const statusCounts = {
      0: 0, // new
      1: 0, // recognized
      2: 0, // familiar
      3: 0, // learned
      4: 0  // known
    };

    userWords.forEach(word => {
      statusCounts[word.status] = (statusCounts[word.status] || 0) + 1;
    });

    return {
      totalWords: userWords.length,
      knownWords: statusCounts[4] || 0,
      learningWords: (statusCounts[1] || 0) + (statusCounts[2] || 0) + (statusCounts[3] || 0),
      newWords: statusCounts[0] || 0,
      statusCounts
    };
  }

  // Initialize default languages
  async initializeDefaultLanguages(): Promise<void> {
    const defaultLanguages: InsertLanguage[] = [
      { id: 'en', name: 'English', nativeName: 'English', flag: '🇺🇸', direction: 'ltr', family: 'Germanic', totalSpeakers: 1500000000, difficultyLevel: 1 },
      { id: 'es', name: 'Spanish', nativeName: 'Español', flag: '🇪🇸', direction: 'ltr', family: 'Romance', totalSpeakers: 500000000, difficultyLevel: 2 },
      { id: 'fr', name: 'French', nativeName: 'Français', flag: '🇫🇷', direction: 'ltr', family: 'Romance', totalSpeakers: 280000000, difficultyLevel: 3 },
      { id: 'de', name: 'German', nativeName: 'Deutsch', flag: '🇩🇪', direction: 'ltr', family: 'Germanic', totalSpeakers: 100000000, difficultyLevel: 4 },
      { id: 'it', name: 'Italian', nativeName: 'Italiano', flag: '🇮🇹', direction: 'ltr', family: 'Romance', totalSpeakers: 65000000, difficultyLevel: 3 },
      { id: 'pt', name: 'Portuguese', nativeName: 'Português', flag: '🇵🇹', direction: 'ltr', family: 'Romance', totalSpeakers: 260000000, difficultyLevel: 3 },
      { id: 'pl', name: 'Polish', nativeName: 'Polski', flag: '🇵🇱', direction: 'ltr', family: 'Slavic', totalSpeakers: 45000000, difficultyLevel: 4 },
      { id: 'ru', name: 'Russian', nativeName: 'Русский', flag: '🇷🇺', direction: 'ltr', family: 'Slavic', totalSpeakers: 258000000, difficultyLevel: 5 },
      { id: 'zh', name: 'Chinese', nativeName: '中文', flag: '🇨🇳', direction: 'ltr', family: 'Sino-Tibetan', totalSpeakers: 1100000000, difficultyLevel: 5 },
      { id: 'ja', name: 'Japanese', nativeName: '日本語', flag: '🇯🇵', direction: 'ltr', family: 'Japonic', totalSpeakers: 125000000, difficultyLevel: 5 },
      { id: 'ko', name: 'Korean', nativeName: '한국어', flag: '🇰🇷', direction: 'ltr', family: 'Koreanic', totalSpeakers: 77000000, difficultyLevel: 4 },
      { id: 'ar', name: 'Arabic', nativeName: 'العربية', flag: '🇸🇦', direction: 'rtl', family: 'Semitic', totalSpeakers: 422000000, difficultyLevel: 5 },
    ];

    for (const language of defaultLanguages) {
      const existing = await this.getLanguageById(language.id);
      if (!existing) {
        await this.createLanguage(language);
      }
    }
  }
}

export const languageService = new LanguageService();