import { languageService } from '../server/language-service.ts';

async function initializeLanguages() {
  console.log('🚀 Initializing default languages...');
  
  try {
    await languageService.initializeDefaultLanguages();
    console.log('✅ Default languages initialized successfully');
    
    // Display all languages
    const allLanguages = await languageService.getAllLanguages();
    console.log('\n📚 Available languages:');
    allLanguages.forEach(lang => {
      console.log(`  ${lang.flag} ${lang.name} (${lang.nativeName}) - ${lang.id}`);
    });
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error initializing languages:', error);
    process.exit(1);
  }
}

initializeLanguages();