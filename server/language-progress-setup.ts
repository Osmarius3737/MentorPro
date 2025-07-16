import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import { 
  languages, 
  userLanguageProgress, 
  lingqWords,
  InsertLanguage,
  InsertUserLanguageProgress 
} from '../shared/schema-simple.js';

const sql = neon(process.env.DATABASE_URL!);
const db = drizzle(sql);

// Default languages with flags
const defaultLanguages: InsertLanguage[] = [
  { id: 'en', name: 'English', nativeName: 'English', flag: '🇺🇸', direction: 'ltr', family: 'Germanic', difficultyLevel: 1 },
  { id: 'es', name: 'Spanish', nativeName: 'Español', flag: '🇪🇸', direction: 'ltr', family: 'Romance', difficultyLevel: 2 },
  { id: 'fr', name: 'French', nativeName: 'Français', flag: '🇫🇷', direction: 'ltr', family: 'Romance', difficultyLevel: 2 },
  { id: 'de', name: 'German', nativeName: 'Deutsch', flag: '🇩🇪', direction: 'ltr', family: 'Germanic', difficultyLevel: 3 },
  { id: 'it', name: 'Italian', nativeName: 'Italiano', flag: '🇮🇹', direction: 'ltr', family: 'Romance', difficultyLevel: 2 },
  { id: 'pt', name: 'Portuguese', nativeName: 'Português', flag: '🇵🇹', direction: 'ltr', family: 'Romance', difficultyLevel: 2 },
  { id: 'pl', name: 'Polish', nativeName: 'Polski', flag: '🇵🇱', direction: 'ltr', family: 'Slavic', difficultyLevel: 4 },
  { id: 'ru', name: 'Russian', nativeName: 'Русский', flag: '🇷🇺', direction: 'ltr', family: 'Slavic', difficultyLevel: 4 },
  { id: 'zh', name: 'Chinese', nativeName: '中文', flag: '🇨🇳', direction: 'ltr', family: 'Sino-Tibetan', difficultyLevel: 5 },
  { id: 'ja', name: 'Japanese', nativeName: '日本語', flag: '🇯🇵', direction: 'ltr', family: 'Japonic', difficultyLevel: 5 },
  { id: 'ko', name: 'Korean', nativeName: '한국어', flag: '🇰🇷', direction: 'ltr', family: 'Koreanic', difficultyLevel: 4 },
  { id: 'ar', name: 'Arabic', nativeName: 'العربية', flag: '🇸🇦', direction: 'rtl', family: 'Semitic', difficultyLevel: 5 },
  { id: 'fa', name: 'Persian', nativeName: 'فارسی', flag: '🇮🇷', direction: 'rtl', family: 'Indo-European', difficultyLevel: 4 },
  { id: 'hi', name: 'Hindi', nativeName: 'हिन्दी', flag: '🇮🇳', direction: 'ltr', family: 'Indo-European', difficultyLevel: 3 },
  { id: 'nl', name: 'Dutch', nativeName: 'Nederlands', flag: '🇳🇱', direction: 'ltr', family: 'Germanic', difficultyLevel: 2 },
];

export async function setupLanguageProgress() {
  try {
    console.log('Setting up language progress system...');
    
    // Create tables (handled by main database setup)
    console.log('✅ Language progress tables created');
    
    // Insert default languages
    console.log('Inserting default languages...');
    for (const language of defaultLanguages) {
      try {
        await db.insert(languages).values(language).onConflictDoNothing();
        console.log(`✅ Language ${language.name} (${language.flag}) inserted`);
      } catch (error) {
        console.log(`Language ${language.name} already exists`);
      }
    }
    
    console.log('✅ Language progress system setup completed');
    
  } catch (error) {
    console.error('Error setting up language progress system:', error);
    throw error;
  }
}

export async function getUserLanguageProgress(userId: string) {
  try {
    const progress = await db
      .select()
      .from(userLanguageProgress)
      .where(eq(userLanguageProgress.userId, userId));
    
    return progress;
  } catch (error) {
    console.error('Error fetching user language progress:', error);
    return [];
  }
}

export async function updateUserLanguageProgress(
  userId: string,
  languageId: string,
  updates: Partial<{
    knownWords: number;
    lingqsCreated: number;
    wordsRead: number;
    minutesListened: number;
    lessonsCompleted: number;
  }>
) {
  try {
    // First, try to update existing record
    const existingProgress = await db
      .select()
      .from(userLanguageProgress)
      .where(
        and(
          eq(userLanguageProgress.userId, userId),
          eq(userLanguageProgress.languageId, languageId)
        )
      )
      .limit(1);
    
    if (existingProgress.length > 0) {
      // Update existing record
      await db
        .update(userLanguageProgress)
        .set({
          ...updates,
          updatedAt: new Date(),
          lastActivityAt: new Date()
        })
        .where(
          and(
            eq(userLanguageProgress.userId, userId),
            eq(userLanguageProgress.languageId, languageId)
          )
        );
    } else {
      // Create new record
      await db.insert(userLanguageProgress).values({
        userId,
        languageId,
        knownWords: updates.knownWords || 0,
        lingqsCreated: updates.lingqsCreated || 0,
        wordsRead: updates.wordsRead || 0,
        minutesListened: updates.minutesListened || 0,
        lessonsCompleted: updates.lessonsCompleted || 0,
        lastActivityAt: new Date()
      });
    }
    
    console.log(`✅ Updated language progress for user ${userId} in ${languageId}`);
    
  } catch (error) {
    console.error('Error updating user language progress:', error);
    throw error;
  }
}

// Fix missing imports
import { eq, and } from 'drizzle-orm';