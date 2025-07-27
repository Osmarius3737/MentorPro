import { eq, and, sql } from 'drizzle-orm';
import { db } from './db-new';
import { 
  words, 
  userWordProgress, 
  userLanguageStats,
  type Word,
  type UserWordProgressType,
  type InsertUserWordProgressType,
  type UserLanguageStatsType,
  type InsertUserLanguageStatsType
} from '../shared/schema-simple';
import type { 
  UpdateWordProgressRequest,
  DashboardResponse 
} from '../shared/word-progress-schema';

/**
 * SM2 (SuperMemo 2) Algorithm Implementation
 * Based on: https://www.supermemo.com/en/archives1990-2015/english/ol/sm2
 */
export class SM2Algorithm {
  static calculateNextReview(
    easeFactor: number,
    interval: number,
    repetitions: number,
    result: 'correct' | 'wrong' | 'easy' | 'hard'
  ): { easeFactor: number; interval: number; repetitions: number } {
    let newEaseFactor = easeFactor;
    let newInterval = interval;
    let newRepetitions = repetitions;

    if (result === 'correct' || result === 'easy') {
      newRepetitions += 1;
      
      if (newRepetitions === 1) {
        newInterval = 1;
      } else if (newRepetitions === 2) {
        newInterval = 6;
      } else {
        newInterval = Math.round(interval * easeFactor);
      }

      // Adjust ease factor based on quality
      let quality = result === 'easy' ? 5 : 4; // 4 = correct, 5 = easy
      newEaseFactor = easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
      
      if (newEaseFactor < 1.3) {
        newEaseFactor = 1.3;
      }
    } else {
      // Wrong answer
      newRepetitions = 0;
      newInterval = 1;
      
      let quality = result === 'hard' ? 2 : 1; // 1 = wrong, 2 = hard
      newEaseFactor = easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
      
      if (newEaseFactor < 1.3) {
        newEaseFactor = 1.3;
      }
    }

    return {
      easeFactor: Math.round(newEaseFactor * 100) / 100,
      interval: newInterval,
      repetitions: newRepetitions
    };
  }

  static getNextReviewDate(interval: number): string {
    const nextDate = new Date();
    nextDate.setDate(nextDate.getDate() + interval);
    return nextDate.toISOString().split('T')[0]; // YYYY-MM-DD format
  }

  static calculateXP(result: 'correct' | 'wrong' | 'easy' | 'hard', wordDifficulty: number = 1): number {
    const baseXP = {
      'wrong': 0,
      'hard': 5,
      'correct': 10,
      'easy': 15
    };
    
    return Math.round(baseXP[result] * wordDifficulty);
  }
}

export class WordProgressService {
  
  /**
   * Get user's word progress for a specific language
   */
  static async getUserWordProgress(userId: string, languageId: string): Promise<UserWordProgressType[]> {
    try {
      const progress = await db
        .select()
        .from(userWordProgress)
        .where(
          and(
            eq(userWordProgress.userId, userId),
            eq(userWordProgress.languageId, languageId)
          )
        );
      
      return progress;
    } catch (error) {
      console.error('Error getting user word progress:', error);
      throw error;
    }
  }

  /**
   * Get words due for review
   */
  static async getWordsForReview(userId: string, languageId: string, limit: number = 20): Promise<any[]> {
    try {
      const today = new Date().toISOString().split('T')[0];
      
      const wordsToReview = await db
        .select({
          wordId: userWordProgress.wordId,
          text: words.text,
          definition: words.definition,
          category: words.category,
          status: userWordProgress.status,
          nextReview: userWordProgress.nextReview,
          easeFactor: userWordProgress.easeFactor,
          interval: userWordProgress.interval,
          repetitions: userWordProgress.repetitions
        })
        .from(userWordProgress)
        .innerJoin(words, eq(words.id, userWordProgress.wordId))
        .where(
          and(
            eq(userWordProgress.userId, userId),
            eq(userWordProgress.languageId, languageId),
            sql`${userWordProgress.nextReview} <= ${today} OR ${userWordProgress.status} = 'new'`
          )
        )
        .limit(limit);

      return wordsToReview;
    } catch (error) {
      console.error('Error getting words for review:', error);
      throw error;
    }
  }

  /**
   * Update word progress based on user response (SM2 algorithm)
   */
  static async updateWordProgress(updateData: UpdateWordProgressRequest): Promise<UserWordProgressType> {
    const { userId, languageId, wordId, result } = updateData;
    
    try {
      // Get current progress or create new
      let currentProgress = await db
        .select()
        .from(userWordProgress)
        .where(
          and(
            eq(userWordProgress.userId, userId),
            eq(userWordProgress.languageId, languageId),
            eq(userWordProgress.wordId, wordId)
          )
        )
        .limit(1);

      const today = new Date().toISOString().split('T')[0];
      
      if (currentProgress.length === 0) {
        // Create new progress entry
        const newProgress: InsertUserWordProgressType = {
          userId,
          languageId,
          wordId,
          status: 'learning',
          lastSeen: today,
          nextReview: today,
          easeFactor: 2.5,
          interval: 1,
          repetitions: 0,
          correctAnswers: result === 'correct' || result === 'easy' ? 1 : 0,
          wrongAnswers: result === 'wrong' || result === 'hard' ? 1 : 0,
        };

        const sm2Result = SM2Algorithm.calculateNextReview(2.5, 1, 0, result);
        newProgress.easeFactor = sm2Result.easeFactor;
        newProgress.interval = sm2Result.interval;
        newProgress.repetitions = sm2Result.repetitions;
        newProgress.nextReview = SM2Algorithm.getNextReviewDate(sm2Result.interval);
        
        // Determine status
        if (result === 'easy' && sm2Result.repetitions >= 3) {
          newProgress.status = 'known';
        } else if (result === 'wrong') {
          newProgress.status = 'due';
        } else {
          newProgress.status = 'learning';
        }

        const [inserted] = await db
          .insert(userWordProgress)
          .values(newProgress)
          .returning();

        // Update user stats
        await this.updateUserLanguageStats(userId, languageId, result, 1);
        
        return inserted;
      } else {
        // Update existing progress
        const current = currentProgress[0];
        const sm2Result = SM2Algorithm.calculateNextReview(
          current.easeFactor || 2.5,
          current.interval || 1,
          current.repetitions || 0,
          result
        );

        // Determine new status
        let newStatus = current.status;
        if (result === 'easy' && sm2Result.repetitions >= 3) {
          newStatus = 'known';
        } else if (result === 'wrong') {
          newStatus = 'due';
        } else {
          newStatus = 'learning';
        }

        const [updated] = await db
          .update(userWordProgress)
          .set({
            status: newStatus,
            lastSeen: today,
            nextReview: SM2Algorithm.getNextReviewDate(sm2Result.interval),
            easeFactor: sm2Result.easeFactor,
            interval: sm2Result.interval,
            repetitions: sm2Result.repetitions,
            correctAnswers: (current.correctAnswers || 0) + (result === 'correct' || result === 'easy' ? 1 : 0),
            wrongAnswers: (current.wrongAnswers || 0) + (result === 'wrong' || result === 'hard' ? 1 : 0),
            updatedAt: sql`NOW()`
          })
          .where(eq(userWordProgress.id, current.id))
          .returning();

        // Update user stats
        const word = await db.select().from(words).where(eq(words.id, wordId)).limit(1);
        const wordDifficulty = word[0]?.difficulty || 1;
        await this.updateUserLanguageStats(userId, languageId, result, wordDifficulty);

        return updated;
      }
    } catch (error) {
      console.error('Error updating word progress:', error);
      throw error;
    }
  }

  /**
   * Update user language statistics and XP
   */
  static async updateUserLanguageStats(
    userId: string, 
    languageId: string, 
    result: 'correct' | 'wrong' | 'easy' | 'hard',
    wordDifficulty: number = 1
  ): Promise<void> {
    try {
      const xpGained = SM2Algorithm.calculateXP(result, wordDifficulty);
      const today = new Date().toISOString().split('T')[0];

      // Get current stats
      const currentStats = await db
        .select()
        .from(userLanguageStats)
        .where(
          and(
            eq(userLanguageStats.userId, userId),
            eq(userLanguageStats.languageId, languageId)
          )
        )
        .limit(1);

      // Calculate word counts
      const wordCounts = await db
        .select({
          status: userWordProgress.status,
          count: sql<number>`COUNT(*)::int`
        })
        .from(userWordProgress)
        .where(
          and(
            eq(userWordProgress.userId, userId),
            eq(userWordProgress.languageId, languageId)
          )
        )
        .groupBy(userWordProgress.status);

      const knownWords = wordCounts.find(w => w.status === 'known')?.count || 0;
      const learningWords = wordCounts.find(w => w.status === 'learning')?.count || 0;
      const dueWords = wordCounts.find(w => w.status === 'due')?.count || 0;
      const totalWords = knownWords + learningWords + dueWords;

      if (currentStats.length === 0) {
        // Create new stats
        const newXP = xpGained;
        const newLevel = Math.floor(newXP / 100) + 1;
        
        await db
          .insert(userLanguageStats)
          .values({
            userId,
            languageId,
            knownWords,
            learningWords,
            dueWords,
            totalWords,
            xp: newXP,
            level: newLevel,
            streak: 1,
            lastPracticeDate: today
          });
      } else {
        // Update existing stats
        const current = currentStats[0];
        const newXP = (current.xp || 0) + xpGained;
        const newLevel = Math.floor(newXP / 100) + 1;
        
        // Calculate streak
        const lastPractice = current.lastPracticeDate;
        let newStreak = current.streak || 0;
        
        if (lastPractice) {
          const lastDate = new Date(lastPractice);
          const todayDate = new Date(today);
          const diffDays = Math.floor((todayDate.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));
          
          if (diffDays === 1) {
            newStreak += 1;
          } else if (diffDays > 1) {
            newStreak = 1;
          }
          // If diffDays === 0, keep current streak (same day)
        } else {
          newStreak = 1;
        }

        await db
          .update(userLanguageStats)
          .set({
            knownWords,
            learningWords,
            dueWords,
            totalWords,
            xp: newXP,
            level: newLevel,
            streak: newStreak,
            lastPracticeDate: today,
            updatedAt: sql`NOW()`
          })
          .where(eq(userLanguageStats.id, current.id));
      }
    } catch (error) {
      console.error('Error updating user language stats:', error);
      throw error;
    }
  }

  /**
   * Get dashboard data for a user's language
   */
  static async getDashboardData(userId: string, languageId: string): Promise<DashboardResponse> {
    try {
      // Get user stats
      const stats = await db
        .select()
        .from(userLanguageStats)
        .where(
          and(
            eq(userLanguageStats.userId, userId),
            eq(userLanguageStats.languageId, languageId)
          )
        )
        .limit(1);

      // Get words to review
      const wordsToReview = await this.getWordsForReview(userId, languageId, 10);

      const currentStats = stats[0] || {
        knownWords: 0,
        learningWords: 0,
        dueWords: 0,
        totalWords: 0,
        xp: 0,
        level: 1,
        streak: 0
      };

      return {
        knownWords: currentStats.knownWords || 0,
        learningWords: currentStats.learningWords || 0,
        dueWords: currentStats.dueWords || 0,
        totalWords: currentStats.totalWords || 0,
        xp: currentStats.xp || 0,
        level: currentStats.level || 1,
        streak: currentStats.streak || 0,
        wordsToReview: wordsToReview.map(word => ({
          wordId: word.wordId,
          text: word.text,
          definition: word.definition || '',
          category: word.category || 'general',
          status: word.status,
          nextReview: word.nextReview || undefined
        }))
      };
    } catch (error) {
      console.error('Error getting dashboard data:', error);
      throw error;
    }
  }

  /**
   * Add a new word to the system
   */
  static async addWord(
    text: string,
    languageId: string,
    definition?: string,
    category?: string,
    difficulty?: number
  ): Promise<Word> {
    try {
      const [newWord] = await db
        .insert(words)
        .values({
          text,
          languageId,
          definition,
          category: category || 'general',
          difficulty: difficulty || 1
        })
        .returning();

      return newWord;
    } catch (error) {
      console.error('Error adding word:', error);
      throw error;
    }
  }

  /**
   * Get words by language and category
   */
  static async getWordsByLanguage(
    languageId: string,
    category?: string,
    limit: number = 100
  ): Promise<Word[]> {
    try {
      const conditions = [eq(words.languageId, languageId)];
      
      if (category) {
        conditions.push(eq(words.category, category));
      }

      const query = db
        .select()
        .from(words)
        .where(and(...conditions));

      const result = await query.limit(limit);
      return result;
    } catch (error) {
      console.error('Error getting words by language:', error);
      throw error;
    }
  }
}