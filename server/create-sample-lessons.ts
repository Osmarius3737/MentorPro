import { pool } from './db-new';

async function createSampleLessons() {
  const client = await pool.connect();
  
  try {
    console.log('Creating sample lessons...');
    
    // First, ensure we have sample courses to reference
    await client.query(`
      INSERT INTO courses (id, title, description, author_id, category_id, published, estimated_time)
      VALUES 
        (1, 'Web Development Fundamentals', 'Learn the basics of web development with HTML, CSS, and JavaScript', '123456', 1, true, '4 hours'),
        (3, 'React Development Course', 'Master React.js for modern web applications', '123456', 1, true, '6 hours'),
        (5, 'Spanish for Beginners', 'Start your Spanish learning journey with basic vocabulary and grammar', '123456', 1, true, '3 hours')
      ON CONFLICT (id) DO NOTHING;
    `);
    
    // Sample lessons for Course 1 (Web Development Fundamentals)
    await client.query(`
      INSERT INTO lessons (course_id, title, content, "order")
      VALUES 
        (1, 'Introduction to HTML', $1, 1),
        (1, 'CSS Styling Basics', $2, 2),
        (1, 'JavaScript Fundamentals', $3, 3)
      ON CONFLICT DO NOTHING;
    `, [
      JSON.stringify({
        sections: [
          {
            id: '1',
            title: 'What is HTML?',
            blocks: [
              {
                type: 'text',
                content: '<h2>Welcome to HTML</h2><p>HTML (HyperText Markup Language) is the standard language for creating web pages. It describes the structure of a web page using markup elements.</p><p>HTML elements are represented by tags, which label pieces of content such as headings, paragraphs, links, and more.</p>'
              }
            ]
          },
          {
            id: '2',
            title: 'Basic HTML Structure',
            blocks: [
              {
                type: 'text',
                content: '<h3>Every HTML document has a basic structure:</h3><pre>&lt;!DOCTYPE html&gt;\n&lt;html&gt;\n  &lt;head&gt;\n    &lt;title&gt;Page Title&lt;/title&gt;\n  &lt;/head&gt;\n  &lt;body&gt;\n    &lt;h1&gt;My First Heading&lt;/h1&gt;\n    &lt;p&gt;My first paragraph.&lt;/p&gt;\n  &lt;/body&gt;\n&lt;/html&gt;</pre>'
              }
            ]
          }
        ]
      }),
      JSON.stringify({
        sections: [
          {
            id: '1',
            title: 'Introduction to CSS',
            blocks: [
              {
                type: 'text',
                content: '<h2>What is CSS?</h2><p>CSS (Cascading Style Sheets) is used to style and layout web pages. With CSS, you can control colors, fonts, spacing, and much more.</p><p>CSS works by selecting HTML elements and applying styles to them.</p>'
              }
            ]
          },
          {
            id: '2',
            title: 'CSS Selectors',
            blocks: [
              {
                type: 'text',
                content: '<h3>Basic CSS Selectors:</h3><ul><li><strong>Element selector:</strong> p { color: blue; }</li><li><strong>Class selector:</strong> .my-class { font-size: 16px; }</li><li><strong>ID selector:</strong> #my-id { background: yellow; }</li></ul>'
              }
            ]
          }
        ]
      }),
      JSON.stringify({
        sections: [
          {
            id: '1',
            title: 'JavaScript Basics',
            blocks: [
              {
                type: 'text',
                content: '<h2>Introduction to JavaScript</h2><p>JavaScript is a programming language that enables interactive web pages. It is an essential part of web applications alongside HTML and CSS.</p><p>JavaScript can update and change both HTML and CSS, calculate and manipulate data, and react to user events.</p>'
              }
            ]
          },
          {
            id: '2',
            title: 'Variables and Functions',
            blocks: [
              {
                type: 'text',
                content: '<h3>JavaScript Variables:</h3><pre>let message = "Hello, World!";\nconst pi = 3.14159;\nvar oldStyle = "This is the old way";</pre><h3>JavaScript Functions:</h3><pre>function greetUser(name) {\n  return "Hello, " + name + "!";\n}\n\nconst result = greetUser("Alice");</pre>'
              }
            ]
          }
        ]
      })
    ]);

    // Sample lessons for Course 3 (React Development Course)
    await client.query(`
      INSERT INTO lessons (course_id, title, content, "order")
      VALUES 
        (3, 'Introduction to React', $1, 1),
        (3, 'Components and Props', $2, 2),
        (3, 'State and Hooks', $3, 3)
      ON CONFLICT DO NOTHING;
    `, [
      JSON.stringify({
        sections: [
          {
            id: '1',
            title: 'What is React?',
            blocks: [
              {
                type: 'text',
                content: '<h2>Welcome to React</h2><p>React is a JavaScript library for building user interfaces. It lets you compose complex UIs from small and isolated pieces of code called "components".</p><p>React components are JavaScript functions that return markup (JSX).</p>'
              }
            ]
          }
        ]
      }),
      JSON.stringify({
        sections: [
          {
            id: '1',
            title: 'React Components',
            blocks: [
              {
                type: 'text',
                content: '<h2>Creating Components</h2><p>Components are like JavaScript functions. They accept arbitrary inputs (called "props") and return React elements describing what should appear on the screen.</p><pre>function Welcome(props) {\n  return &lt;h1&gt;Hello, {props.name}!&lt;/h1&gt;;\n}</pre>'
              }
            ]
          }
        ]
      }),
      JSON.stringify({
        sections: [
          {
            id: '1',
            title: 'React State and Hooks',
            blocks: [
              {
                type: 'text',
                content: '<h2>State in React</h2><p>State allows React components to change their output over time in response to user actions, network responses, and anything else.</p><pre>import { useState } from "react";\n\nfunction Counter() {\n  const [count, setCount] = useState(0);\n  \n  return (\n    &lt;div&gt;\n      &lt;p&gt;You clicked {count} times&lt;/p&gt;\n      &lt;button onClick={() =&gt; setCount(count + 1)}&gt;\n        Click me\n      &lt;/button&gt;\n    &lt;/div&gt;\n  );\n}</pre>'
              }
            ]
          }
        ]
      })
    ]);

    // Sample lessons for Course 5 (Spanish for Beginners)
    await client.query(`
      INSERT INTO lessons (course_id, title, content, "order")
      VALUES 
        (5, 'Basic Greetings', $1, 1),
        (5, 'Family Members', $2, 2)
      ON CONFLICT DO NOTHING;
    `, [
      JSON.stringify({
        type: 'lesson',
        lessonText: 'Hola, me llamo María. Soy de España. Tengo veinte años y estudio en la universidad. Me gusta leer libros y escuchar música. Mi familia es muy importante para mí. Tengo dos hermanos: uno mayor y uno menor.',
        vocabulary: [
          { word: 'Hola', translation: 'Hello', difficulty: 1 },
          { word: 'me llamo', translation: 'my name is', difficulty: 1 },
          { word: 'soy', translation: 'I am', difficulty: 1 },
          { word: 'tengo', translation: 'I have', difficulty: 1 },
          { word: 'años', translation: 'years old', difficulty: 1 },
          { word: 'familia', translation: 'family', difficulty: 1 },
          { word: 'hermanos', translation: 'brothers/siblings', difficulty: 2 }
        ],
        questions: [
          {
            id: '1',
            question: '¿Cómo se llama la chica?',
            options: ['María', 'Ana', 'Carmen', 'Isabel'],
            correctAnswer: 0,
            explanation: 'La chica dice "me llamo María" al principio del texto.'
          },
          {
            id: '2',
            question: '¿Cuántos hermanos tiene María?',
            options: ['Uno', 'Dos', 'Tres', 'Ninguno'],
            correctAnswer: 1,
            explanation: 'María dice "Tengo dos hermanos: uno mayor y uno menor".'
          }
        ]
      }),
      JSON.stringify({
        type: 'lesson',
        lessonText: 'En mi familia somos cinco personas: mis padres, mis dos hermanas y yo. Mi padre trabaja en una oficina y mi madre es profesora. Mi hermana mayor estudia medicina y mi hermana menor va al colegio.',
        vocabulary: [
          { word: 'familia', translation: 'family', difficulty: 1 },
          { word: 'padres', translation: 'parents', difficulty: 1 },
          { word: 'hermanas', translation: 'sisters', difficulty: 1 },
          { word: 'padre', translation: 'father', difficulty: 1 },
          { word: 'madre', translation: 'mother', difficulty: 1 },
          { word: 'trabaja', translation: 'works', difficulty: 2 },
          { word: 'oficina', translation: 'office', difficulty: 2 },
          { word: 'profesora', translation: 'teacher (female)', difficulty: 2 },
          { word: 'medicina', translation: 'medicine', difficulty: 3 },
          { word: 'colegio', translation: 'school', difficulty: 2 }
        ],
        questions: [
          {
            id: '1',
            question: '¿Cuántas personas hay en la familia?',
            options: ['Cuatro', 'Cinco', 'Seis', 'Tres'],
            correctAnswer: 1,
            explanation: 'El texto dice "En mi familia somos cinco personas".'
          },
          {
            id: '2',
            question: '¿Qué estudia la hermana mayor?',
            options: ['Inglés', 'Historia', 'Medicina', 'Matemáticas'],
            correctAnswer: 2,
            explanation: 'La hermana mayor "estudia medicina".'
          }
        ]
      })
    ]);

    console.log('✅ Sample lessons created successfully!');
    
  } catch (error) {
    console.error('❌ Error creating sample lessons:', error);
    throw error;
  } finally {
    client.release();
  }
}

export { createSampleLessons };