import { simpleDbStorage } from '../server/db-storage-simple';

async function createSampleLessonCourses() {
  try {
    console.log('Creating sample lesson courses...');

    // Spanish Beginner Course
    const spanishCourse = await simpleDbStorage.createCourse({
      title: "Spanish for Beginners - Comprehensible Input",
      description: "Learn Spanish through comprehensible input methodology. Interactive reading lessons with vocabulary tracking and comprehension questions.",
      hashtags: ["spanish", "language-learning", "beginner", "comprehensible-input"],
      authorId: "demo-user-1",
      published: true,
      lessonTheme: "language-learning"
    });

    // Create Spanish lessons
    const spanishLessons = [
      {
        title: "Mi Familia - My Family",
        lessonText: "Hola, me llamo María. Tengo una familia pequeña. Mi papá se llama José y mi mamá se llama Carmen. Tengo un hermano que se llama Carlos. Él tiene veinte años. Yo tengo dieciocho años. Vivimos en una casa grande con un jardín bonito. Nos gusta pasar tiempo juntos en el jardín.",
        vocabulary: [
          { word: "familia", translation: "family", definition: "A group of related people" },
          { word: "papá", translation: "dad", definition: "Father" },
          { word: "mamá", translation: "mom", definition: "Mother" },
          { word: "hermano", translation: "brother", definition: "Male sibling" },
          { word: "casa", translation: "house", definition: "A building where people live" },
          { word: "jardín", translation: "garden", definition: "An outdoor area with plants" }
        ],
        targetWords: ["familia", "papá", "mamá", "hermano", "casa"],
        comprehensionQuestions: [
          {
            question: "¿Cómo se llama la narradora?",
            options: ["María", "Carmen", "Carlos", "José"],
            correctAnswer: 0
          },
          {
            question: "¿Cuántos años tiene Carlos?",
            options: ["Dieciocho", "Veinte", "Veinticinco", "Dieciséis"],
            correctAnswer: 1
          }
        ],
        difficulty: "beginner",
        order: 1
      },
      {
        title: "En el Restaurante - At the Restaurant",
        lessonText: "Carlos y María van al restaurante. El mesero es muy amable. Carlos pide una pizza y María pide una ensalada. También piden agua para beber. La comida está deliciosa. Después de comer, piden el postre. Carlos come helado y María come pastel. Pagan la cuenta y dejan una propina.",
        vocabulary: [
          { word: "restaurante", translation: "restaurant", definition: "A place where people eat meals" },
          { word: "mesero", translation: "waiter", definition: "Person who serves food" },
          { word: "pizza", translation: "pizza", definition: "Italian dish with bread, cheese, and toppings" },
          { word: "ensalada", translation: "salad", definition: "Mixed vegetables dish" },
          { word: "agua", translation: "water", definition: "Clear liquid for drinking" },
          { word: "helado", translation: "ice cream", definition: "Frozen sweet dessert" }
        ],
        targetWords: ["restaurante", "mesero", "comida", "agua", "helado"],
        comprehensionQuestions: [
          {
            question: "¿Qué pide Carlos?",
            options: ["Ensalada", "Pizza", "Helado", "Pastel"],
            correctAnswer: 1
          },
          {
            question: "¿Qué beben?",
            options: ["Jugo", "Café", "Agua", "Leche"],
            correctAnswer: 2
          }
        ],
        difficulty: "beginner",
        order: 2
      }
    ];

    for (const lessonData of spanishLessons) {
      const lessonContent = {
        type: 'lesson',
        lessonText: lessonData.lessonText,
        vocabulary: lessonData.vocabulary,
        targetWords: lessonData.targetWords,
        comprehensionQuestions: lessonData.comprehensionQuestions,
        difficulty: lessonData.difficulty,
        wordCount: lessonData.lessonText.split(' ').length,
        estimatedReadingTime: Math.ceil(lessonData.lessonText.split(' ').length / 200 * 60), // WPM estimation
      };
      
      await simpleDbStorage.createLesson({
        courseId: spanishCourse.id,
        title: lessonData.title,
        content: lessonContent,
        order: lessonData.order,
      });
    }

    // French Beginner Course
    const frenchCourse = await simpleDbStorage.createCourse({
      title: "French Reading Comprehension",
      description: "Develop French reading skills through engaging stories and interactive vocabulary practice.",
      hashtags: ["french", "language-learning", "reading", "comprehensible-input"],
      authorId: "demo-user-1",
      published: true,
      lessonTheme: "language-learning"
    });

    // Create French lessons
    const frenchLessons = [
      {
        title: "À l'école - At School",
        lessonText: "Je m'appelle Pierre et j'ai quinze ans. Je vais à l'école tous les jours. Mon école est grande et moderne. J'ai beaucoup d'amis à l'école. Mon professeur préféré est Madame Dubois. Elle enseigne le français. J'aime lire des livres en français. Après l'école, je fais mes devoirs et je joue au football avec mes amis.",
        vocabulary: [
          { word: "école", translation: "school", definition: "A place where students learn" },
          { word: "professeur", translation: "teacher", definition: "Person who teaches students" },
          { word: "amis", translation: "friends", definition: "People you like and enjoy spending time with" },
          { word: "livres", translation: "books", definition: "Objects with pages for reading" },
          { word: "devoirs", translation: "homework", definition: "School work done at home" },
          { word: "football", translation: "soccer", definition: "Sport played with a ball and feet" }
        ],
        targetWords: ["école", "professeur", "amis", "livres", "devoirs"],
        comprehensionQuestions: [
          {
            question: "Comment s'appelle le narrateur?",
            options: ["Paul", "Pierre", "Pascal", "Philippe"],
            correctAnswer: 1
          },
          {
            question: "Quel âge a-t-il?",
            options: ["Quatorze ans", "Quinze ans", "Seize ans", "Dix-sept ans"],
            correctAnswer: 1
          }
        ],
        difficulty: "beginner",
        order: 1
      }
    ];

    for (const lessonData of frenchLessons) {
      const lessonContent = {
        type: 'lesson',
        lessonText: lessonData.lessonText,
        vocabulary: lessonData.vocabulary,
        targetWords: lessonData.targetWords,
        comprehensionQuestions: lessonData.comprehensionQuestions,
        difficulty: lessonData.difficulty,
        wordCount: lessonData.lessonText.split(' ').length,
        estimatedReadingTime: Math.ceil(lessonData.lessonText.split(' ').length / 200 * 60),
      };
      
      await simpleDbStorage.createLesson({
        courseId: frenchCourse.id,
        title: lessonData.title,
        content: lessonContent,
        order: lessonData.order,
      });
    }

    console.log('✅ Successfully created sample lesson courses');
    console.log(`- Spanish course ID: ${spanishCourse.id}`);
    console.log(`- French course ID: ${frenchCourse.id}`);
    
  } catch (error) {
    console.error('❌ Error creating sample lesson courses:', error);
    throw error;
  }
}

// Run the script if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  createSampleLessonCourses()
    .then(() => {
      console.log('Sample lesson courses created successfully!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Failed to create sample lesson courses:', error);
      process.exit(1);
    });
}

export { createSampleLessonCourses };