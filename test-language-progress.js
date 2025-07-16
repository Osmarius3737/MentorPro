import { simpleDbStorage } from './server/db-storage-simple.ts';

async function testLanguageProgressAPI() {
  console.log('Testing Language Progress API...');
  
  try {
    // Test getting all languages
    console.log('\n1. Getting all languages:');
    const languages = await simpleDbStorage.getAllLanguages();
    console.log('Languages:', languages.map(l => `${l.id}: ${l.name} ${l.flag}`));
    
    // Test creating user language progress
    console.log('\n2. Creating user language progress:');
    const testUserId = 'test_user_123';
    const testLanguageId = 'es';
    
    const progressData = {
      userId: testUserId,
      languageId: testLanguageId,
      knownWords: 50,
      lingqsCreated: 10,
      wordsRead: 200,
      minutesListened: 120,
      lessonsCompleted: 3,
      currentStreak: 5,
      longestStreak: 10
    };
    
    const newProgress = await simpleDbStorage.createUserLanguageProgress(progressData);
    console.log('Created progress:', newProgress);
    
    // Test getting user language progress
    console.log('\n3. Getting user language progress:');
    const userProgress = await simpleDbStorage.getUserLanguageProgress(testUserId);
    console.log('User progress:', userProgress);
    
    // Test updating user language progress
    console.log('\n4. Updating user language progress:');
    const updateData = {
      knownWords: 75,
      lingqsCreated: 15,
      currentStreak: 6
    };
    
    const updatedProgress = await simpleDbStorage.updateUserLanguageProgress(
      testUserId, 
      testLanguageId, 
      updateData
    );
    console.log('Updated progress:', updatedProgress);
    
    // Test creating LingQ word
    console.log('\n5. Creating LingQ word:');
    const lingqWordData = {
      userId: testUserId,
      languageId: testLanguageId,
      word: 'hola',
      translation: 'hello',
      definition: 'A greeting in Spanish',
      status: 'learning',
      timesEncountered: 3,
      timesReviewed: 1
    };
    
    const newWord = await simpleDbStorage.createLingqWord(lingqWordData);
    console.log('Created LingQ word:', newWord);
    
    // Test getting user LingQ words
    console.log('\n6. Getting user LingQ words:');
    const userWords = await simpleDbStorage.getUserLingqWords(testUserId, testLanguageId);
    console.log('User LingQ words:', userWords);
    
    console.log('\n✅ All language progress API tests passed!');
    
  } catch (error) {
    console.error('❌ Language progress API test failed:', error);
  }
}

testLanguageProgressAPI();