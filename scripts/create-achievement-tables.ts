import { Pool, neonConfig } from '@neondatabase/serverless';
import ws from 'ws';
import dotenv from 'dotenv';

dotenv.config();

neonConfig.webSocketConstructor = ws;
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function createAchievementTables() {
  const client = await pool.connect();
  
  try {
    console.log('Creating achievement tables...');

    // Create achievements table
    await client.query(`
      CREATE TABLE IF NOT EXISTS achievements (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        description TEXT NOT NULL,
        icon VARCHAR(50) NOT NULL,
        category VARCHAR(50) NOT NULL,
        type VARCHAR(50) NOT NULL,
        requirement JSONB NOT NULL,
        points INTEGER NOT NULL DEFAULT 10,
        rarity VARCHAR(20) NOT NULL DEFAULT 'common',
        is_active BOOLEAN NOT NULL DEFAULT true,
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `);

    // Create user_achievements table
    await client.query(`
      CREATE TABLE IF NOT EXISTS user_achievements (
        id SERIAL PRIMARY KEY,
        user_id VARCHAR(255) NOT NULL,
        achievement_id INTEGER NOT NULL,
        unlocked_at TIMESTAMP NOT NULL DEFAULT NOW(),
        progress JSONB DEFAULT '{}',
        FOREIGN KEY (achievement_id) REFERENCES achievements(id) ON DELETE CASCADE
      );
    `);

    // Create user_stats table
    await client.query(`
      CREATE TABLE IF NOT EXISTS user_stats (
        id SERIAL PRIMARY KEY,
        user_id VARCHAR(255) NOT NULL UNIQUE,
        courses_completed INTEGER NOT NULL DEFAULT 0,
        lessons_completed INTEGER NOT NULL DEFAULT 0,
        current_streak INTEGER NOT NULL DEFAULT 0,
        longest_streak INTEGER NOT NULL DEFAULT 0,
        total_study_time INTEGER NOT NULL DEFAULT 0,
        achievement_points INTEGER NOT NULL DEFAULT 0,
        level INTEGER NOT NULL DEFAULT 1,
        experience INTEGER NOT NULL DEFAULT 0,
        last_activity_date TIMESTAMP,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `);

    console.log('✅ Achievement tables created successfully');

    // Insert default achievements
    console.log('Inserting default achievements...');
    
    const defaultAchievements = [
      {
        name: 'First Steps',
        description: 'Complete your first lesson',
        icon: 'BookOpen',
        category: 'learning',
        type: 'lesson_completion',
        requirement: { count: 1, action: 'complete_lesson' },
        points: 10,
        rarity: 'common'
      },
      {
        name: 'Course Pioneer',
        description: 'Complete your first course',
        icon: 'Trophy',
        category: 'learning',
        type: 'course_completion',
        requirement: { count: 1, action: 'complete_course' },
        points: 50,
        rarity: 'rare'
      },
      {
        name: 'Dedicated Learner',
        description: 'Complete 5 courses',
        icon: 'Award',
        category: 'learning',
        type: 'course_completion',
        requirement: { count: 5, action: 'complete_course' },
        points: 100,
        rarity: 'epic'
      },
      {
        name: 'Knowledge Master',
        description: 'Complete 10 courses',
        icon: 'Crown',
        category: 'learning',
        type: 'course_completion',
        requirement: { count: 10, action: 'complete_course' },
        points: 200,
        rarity: 'legendary'
      },
      {
        name: 'Week Warrior',
        description: 'Maintain a 7-day learning streak',
        icon: 'Flame',
        category: 'progress',
        type: 'streak',
        requirement: { count: 7, action: 'daily_activity' },
        points: 75,
        rarity: 'rare'
      },
      {
        name: 'Marathon Runner',
        description: 'Maintain a 30-day learning streak',
        icon: 'Zap',
        category: 'progress',
        type: 'streak',
        requirement: { count: 30, action: 'daily_activity' },
        points: 300,
        rarity: 'legendary'
      },
      {
        name: 'Speed Learner',
        description: 'Complete 10 lessons in one day',
        icon: 'Rocket',
        category: 'progress',
        type: 'daily_lessons',
        requirement: { count: 10, action: 'lessons_per_day' },
        points: 150,
        rarity: 'epic'
      },
      {
        name: 'Night Owl',
        description: 'Complete a lesson after 10 PM',
        icon: 'Moon',
        category: 'special',
        type: 'time_based',
        requirement: { time: '22:00', action: 'complete_lesson' },
        points: 25,
        rarity: 'common'
      },
      {
        name: 'Early Bird',
        description: 'Complete a lesson before 7 AM',
        icon: 'Sunrise',
        category: 'special',
        type: 'time_based',
        requirement: { time: '07:00', action: 'complete_lesson' },
        points: 25,
        rarity: 'common'
      },
      {
        name: 'Social Butterfly',
        description: 'Create your first course',
        icon: 'Users',
        category: 'social',
        type: 'course_creation',
        requirement: { count: 1, action: 'create_course' },
        points: 100,
        rarity: 'rare'
      },
      {
        name: 'Time Master',
        description: 'Study for 10 hours total',
        icon: 'Clock',
        category: 'progress',
        type: 'study_time',
        requirement: { count: 600, action: 'study_minutes' }, // 10 hours in minutes
        points: 200,
        rarity: 'epic'
      },
      {
        name: 'Explorer',
        description: 'Complete courses in 3 different categories',
        icon: 'Compass',
        category: 'learning',
        type: 'category_diversity',
        requirement: { count: 3, action: 'different_categories' },
        points: 150,
        rarity: 'epic'
      }
    ];

    for (const achievement of defaultAchievements) {
      await client.query(`
        INSERT INTO achievements (name, description, icon, category, type, requirement, points, rarity)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        ON CONFLICT DO NOTHING
      `, [
        achievement.name,
        achievement.description,
        achievement.icon,
        achievement.category,
        achievement.type,
        JSON.stringify(achievement.requirement),
        achievement.points,
        achievement.rarity
      ]);
    }

    console.log('✅ Default achievements inserted successfully');

  } catch (error) {
    console.error('❌ Error creating achievement tables:', error);
    throw error;
  } finally {
    client.release();
  }
}

// Run if called directly
createAchievementTables()
  .then(() => {
    console.log('✅ Achievement system setup complete');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Failed to setup achievement system:', error);
    process.exit(1);
  });

export { createAchievementTables };