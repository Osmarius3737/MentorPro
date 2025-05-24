import { Request, Response } from 'express';
import { ContentGenerationOptions } from './content-generator';

/**
 * Generate educational content locally when API services are unavailable
 */
export async function generateMockContent(req: Request, res: Response) {
  try {
    const { prompt, contentType, options } = req.body;

    if (!prompt || !contentType) {
      return res.status(400).json({ 
        error: 'Missing required parameters: prompt and contentType are required' 
      });
    }

    // Generate content based on the content type
    let generatedContent: any;
    
    switch (contentType) {
      case 'text':
        generatedContent = {
          content: generateTextContent(prompt, options),
          type: 'text'
        };
        break;
      case 'quiz':
        generatedContent = {
          content: generateQuizContent(prompt, options),
          type: 'quiz'
        };
        break;
      case 'code':
        generatedContent = {
          content: generateCodeContent(prompt, options),
          type: 'code'
        };
        break;
      case 'flashcards':
        generatedContent = {
          content: generateFlashcardContent(prompt, options),
          type: 'flashcards'
        };
        break;
      default:
        return res.status(400).json({ error: 'Invalid content type' });
    }

    return res.status(200).json(generatedContent);
  } catch (error: any) {
    console.error('Mock content generation error:', error);
    return res.status(500).json({ 
      error: 'Failed to generate mock content', 
      message: error.message
    });
  }
}

// Helper functions to generate different types of content

function generateTextContent(prompt: string, options: ContentGenerationOptions): string {
  const style = options.style || 'explanation';
  const length = options.length || 'medium';
  const difficulty = options.difficulty || 'intermediate';
  
  // Extract topic from prompt for more relevant content
  const topic = extractTopicFromPrompt(prompt);
  
  let content = '';
  
  if (style === 'explanation') {
    content = `# ${capitalizeFirstLetter(topic)} Explained

## Introduction
${topic} is an important concept in this field of study. Understanding ${topic} helps learners develop a solid foundation for more advanced topics.

## Key Concepts
When studying ${topic}, there are several key points to understand:

1. **Core Principles**: The fundamental elements of ${topic} include structure, process, and application.
2. **Historical Context**: ${topic} has evolved significantly over time, with major developments in recent decades.
3. **Practical Applications**: ${topic} is applied in various real-world scenarios.

## ${capitalizeFirstLetter(difficulty)} Level Details
`;

    if (difficulty === 'beginner') {
      content += `For beginners, the most important aspects of ${topic} are the basic definitions and simple applications. Focus on understanding the terminology and fundamental concepts before moving to more complex ideas.`;
    } else if (difficulty === 'intermediate') {
      content += `At an intermediate level, students should understand both the fundamentals and some of the more nuanced aspects of ${topic}. This includes understanding relationships between different components and being able to apply concepts to solve moderately complex problems.`;
    } else {
      content += `At an advanced level, students should develop a comprehensive understanding of ${topic}, including theoretical foundations, complex relationships between concepts, and innovative applications. Advanced practitioners can analyze complex situations and develop novel solutions using ${topic} principles.`;
    }
    
    if (length === 'long') {
      content += `\n\n## Detailed Breakdown
      
One of the most challenging aspects of ${topic} is understanding how different elements interact with each other. Consider the following relationships:

- Component A influences component B through mechanism X
- Component B modifies component C through process Y
- Component C provides feedback to component A, creating a complete cycle

This cyclical relationship demonstrates the interconnected nature of elements within ${topic}.

## Advanced Applications

The principles of ${topic} can be applied to solve various real-world problems:

1. **Problem Domain 1**: Using ${topic} to optimize processes
2. **Problem Domain 2**: Applying ${topic} concepts to analyze complex systems
3. **Problem Domain 3**: Extending ${topic} frameworks to new areas

## Conclusion

Mastering ${topic} requires both theoretical understanding and practical application. By studying the core principles, historical context, and practical applications, students can develop expertise in this important area.`;
    }
  } else if (style === 'summary') {
    content = `# ${capitalizeFirstLetter(topic)} Summary

${capitalizeFirstLetter(topic)} encompasses several key concepts that are essential to understand:

1. **Core principles** including fundamental structures and processes
2. **Key relationships** between different components
3. **Practical applications** in various domains

${capitalizeFirstLetter(difficulty)} level learners should focus on ${difficulty === 'beginner' ? 'basic terminology and concepts' : difficulty === 'intermediate' ? 'relationships between concepts and moderate applications' : 'theoretical foundations and advanced applications'}.

The main takeaways from studying ${topic} are:
- Understanding the fundamental structure
- Recognizing how components interact
- Applying concepts to real-world scenarios`;

  } else { // example
    content = `# ${capitalizeFirstLetter(topic)} Examples

## Example 1: Basic Application
In this scenario, we can see ${topic} applied to solve a straightforward problem:

\`\`\`
Given situation A with constraints B and C:
1. Apply principle X from ${topic}
2. Observe the effect on components Y and Z
3. Adjust parameters based on feedback
\`\`\`

## Example 2: ${capitalizeFirstLetter(difficulty)} Level Application
Here's a ${difficulty} level example that demonstrates ${topic} in action:

\`\`\`
Problem: Optimize system performance while maintaining stability
Solution using ${topic}:
1. Analyze current system parameters
2. Identify bottlenecks using ${topic} principles
3. Apply appropriate techniques to address issues
4. Measure and iterate based on results
\`\`\`

These examples illustrate how ${topic} concepts can be applied to practical situations.`;
  }
  
  return content;
}

function generateQuizContent(prompt: string, options: ContentGenerationOptions): any[] {
  const topic = extractTopicFromPrompt(prompt);
  const numQuestions = options.numQuestions || 3;
  const quizType = options.quizType || 'multiple-choice';
  const difficulty = options.difficulty || 'intermediate';
  
  // Create a timestamp to ensure unique IDs
  const timestamp = Date.now();
  
  // Sample questions related to educational topics
  const questions = [
    {
      question: `What is the primary purpose of ${topic}?`,
      options: [
        { id: `opt_${timestamp}_1`, text: `To organize information about ${topic} systematically`, isCorrect: true },
        { id: `opt_${timestamp}_2`, text: `To replace traditional methods entirely`, isCorrect: false },
        { id: `opt_${timestamp}_3`, text: `To complicate existing processes`, isCorrect: false },
        { id: `opt_${timestamp}_4`, text: `To eliminate the need for expertise`, isCorrect: false }
      ],
      explanation: `The main purpose of ${topic} is to provide a structured approach to organizing and understanding information in this domain.`
    },
    {
      question: `Which of the following is NOT a key component of ${topic}?`,
      options: [
        { id: `opt_${timestamp}_5`, text: `Structural elements`, isCorrect: false },
        { id: `opt_${timestamp}_6`, text: `Process frameworks`, isCorrect: false },
        { id: `opt_${timestamp}_7`, text: `Random assignment`, isCorrect: true },
        { id: `opt_${timestamp}_8`, text: `Evaluation mechanisms`, isCorrect: false }
      ],
      explanation: `Random assignment is not typically associated with ${topic}, which focuses on structured approaches to problems.`
    },
    {
      question: `How does ${topic} relate to practical applications?`,
      options: [
        { id: `opt_${timestamp}_9`, text: `It has no practical applications`, isCorrect: false },
        { id: `opt_${timestamp}_10`, text: `It provides frameworks for solving real-world problems`, isCorrect: true },
        { id: `opt_${timestamp}_11`, text: `It only applies to theoretical situations`, isCorrect: false },
        { id: `opt_${timestamp}_12`, text: `It replaces the need for practical skills`, isCorrect: false }
      ],
      explanation: `${capitalizeFirstLetter(topic)} provides valuable frameworks and approaches that can be applied to solve real-world problems in various domains.`
    },
    {
      question: `What is a key challenge when implementing ${topic} in real-world scenarios?`,
      options: [
        { id: `opt_${timestamp}_13`, text: `Adapting theoretical models to practical constraints`, isCorrect: true },
        { id: `opt_${timestamp}_14`, text: `Ignoring stakeholder feedback`, isCorrect: false },
        { id: `opt_${timestamp}_15`, text: `Avoiding documentation`, isCorrect: false },
        { id: `opt_${timestamp}_16`, text: `Implementing solutions without testing`, isCorrect: false }
      ],
      explanation: `A significant challenge in implementing ${topic} is adapting theoretical models to work within practical constraints and real-world limitations.`
    },
    {
      question: `Which approach is most effective when studying ${topic} at a ${difficulty} level?`,
      options: [
        { id: `opt_${timestamp}_17`, text: `Memorizing definitions without understanding context`, isCorrect: false },
        { id: `opt_${timestamp}_18`, text: `Focusing only on theoretical aspects`, isCorrect: false },
        { id: `opt_${timestamp}_19`, text: `Combining theory with practical application`, isCorrect: true },
        { id: `opt_${timestamp}_20`, text: `Skipping foundational concepts`, isCorrect: false }
      ],
      explanation: `At a ${difficulty} level, the most effective approach to studying ${topic} involves combining theoretical understanding with practical application to reinforce learning.`
    }
  ];
  
  // Return the appropriate number of questions
  return questions.slice(0, numQuestions);
}

function generateCodeContent(prompt: string, options: ContentGenerationOptions): string {
  const topic = extractTopicFromPrompt(prompt);
  const language = options.programmingLanguage || 'javascript';
  const complexity = options.complexity || 'intermediate';
  
  let code = '';
  
  if (language === 'javascript' || language === 'typescript') {
    code = `// ${capitalizeFirstLetter(topic)} implementation in JavaScript
/**
 * This code demonstrates key concepts related to ${topic}
 * Complexity level: ${complexity}
 */

class ${capitalizeFirstLetter(topic).replace(/\\s+/g, '')} {
  constructor(config = {}) {
    // Initialize with default configuration
    this.name = config.name || 'Default${capitalizeFirstLetter(topic).replace(/\\s+/g, '')}';
    this.options = config.options || {};
    this.data = [];
    this.initialized = false;
    
    console.log(\`Created new ${topic} instance: \${this.name}\`);
  }
  
  /**
   * Initialize the system with provided data
   * @param {Array} initialData - Starting data for the system
   * @returns {boolean} Success status
   */
  initialize(initialData = []) {
    if (this.initialized) {
      console.warn('System already initialized');
      return false;
    }
    
    try {
      // Process initial data
      this.data = initialData.map(item => this.processItem(item));
      this.initialized = true;
      console.log(\`${capitalizeFirstLetter(topic)} system initialized with \${this.data.length} items\`);
      return true;
    } catch (error) {
      console.error('Initialization failed:', error);
      return false;
    }
  }
  
  /**
   * Process a single data item
   * @param {Object} item - Data item to process
   * @returns {Object} Processed item
   */
  processItem(item) {
    // Apply ${topic}-specific processing logic
    return {
      ...item,
      processed: true,
      timestamp: new Date().toISOString(),
      metadata: {
        processor: this.name,
        version: '1.0'
      }
    };
  }
  
  /**
   * Analyze the current data set
   * @returns {Object} Analysis results
   */
  analyze() {
    if (!this.initialized) {
      throw new Error('System not initialized');
    }
    
    // Perform ${topic} analysis
    const totalItems = this.data.length;
    const categorizedItems = this.categorizeItems();
    
    return {
      totalItems,
      categories: Object.keys(categorizedItems).map(key => ({
        name: key,
        count: categorizedItems[key].length,
        percentage: (categorizedItems[key].length / totalItems) * 100
      })),
      summary: \`Analysis of \${totalItems} items related to ${topic}\`
    };
  }
  
  /**
   * Categorize items in the dataset
   * @private
   * @returns {Object} Items organized by category
   */
  categorizeItems() {
    // Group items by a relevant property
    return this.data.reduce((categories, item) => {
      const category = item.category || 'uncategorized';
      
      if (!categories[category]) {
        categories[category] = [];
      }
      
      categories[category].push(item);
      return categories;
    }, {});
  }
}

// Example usage
const example = new ${capitalizeFirstLetter(topic).replace(/\\s+/g, '')}({
  name: 'Example${capitalizeFirstLetter(topic).replace(/\\s+/g, '')}',
  options: {
    debug: true,
    version: '1.0.0'
  }
});

// Initialize with sample data
example.initialize([
  { id: 1, name: 'Item 1', category: 'A' },
  { id: 2, name: 'Item 2', category: 'B' },
  { id: 3, name: 'Item 3', category: 'A' }
]);

// Run analysis
const results = example.analyze();
console.log('Analysis results:', results);`;
  } else if (language === 'python') {
    code = `# ${capitalizeFirstLetter(topic)} implementation in Python
"""
This code demonstrates key concepts related to ${topic}
Complexity level: ${complexity}
"""

import datetime
import logging
from typing import Dict, List, Any, Optional

class ${capitalizeFirstLetter(topic).replace(/\\s+/g, '')}:
    """A class that implements ${topic} concepts and functionality"""
    
    def __init__(self, config: Optional[Dict[str, Any]] = None):
        """Initialize a new ${topic} instance
        
        Args:
            config: Configuration options
        """
        config = config or {}
        self.name = config.get('name', f'Default${capitalizeFirstLetter(topic).replace(/\\s+/g, '')}')
        self.options = config.get('options', {})
        self.data = []
        self.initialized = False
        
        logging.info(f"Created new {topic} instance: {self.name}")
        
    def initialize(self, initial_data: Optional[List[Dict[str, Any]]] = None) -> bool:
        """Initialize the system with provided data
        
        Args:
            initial_data: Starting data for the system
            
        Returns:
            Success status
        """
        initial_data = initial_data or []
        
        if self.initialized:
            logging.warning("System already initialized")
            return False
            
        try:
            # Process initial data
            self.data = [self.process_item(item) for item in initial_data]
            self.initialized = True
            logging.info(f"{topic.capitalize()} system initialized with {len(self.data)} items")
            return True
        except Exception as e:
            logging.error(f"Initialization failed: {e}")
            return False
            
    def process_item(self, item: Dict[str, Any]) -> Dict[str, Any]:
        """Process a single data item
        
        Args:
            item: Data item to process
            
        Returns:
            Processed item
        """
        # Apply ${topic}-specific processing logic
        processed_item = item.copy()
        processed_item.update({
            'processed': True,
            'timestamp': datetime.datetime.now().isoformat(),
            'metadata': {
                'processor': self.name,
                'version': '1.0'
            }
        })
        return processed_item
        
    def analyze(self) -> Dict[str, Any]:
        """Analyze the current data set
        
        Returns:
            Analysis results
        
        Raises:
            RuntimeError: If system is not initialized
        """
        if not self.initialized:
            raise RuntimeError("System not initialized")
            
        # Perform ${topic} analysis
        total_items = len(self.data)
        categorized_items = self.categorize_items()
        
        return {
            'total_items': total_items,
            'categories': [
                {
                    'name': key,
                    'count': len(items),
                    'percentage': (len(items) / total_items) * 100 if total_items > 0 else 0
                }
                for key, items in categorized_items.items()
            ],
            'summary': f"Analysis of {total_items} items related to {topic}"
        }
        
    def categorize_items(self) -> Dict[str, List[Dict[str, Any]]]:
        """Categorize items in the dataset
        
        Returns:
            Items organized by category
        """
        # Group items by a relevant property
        categories = {}
        for item in self.data:
            category = item.get('category', 'uncategorized')
            
            if category not in categories:
                categories[category] = []
                
            categories[category].append(item)
            
        return categories


# Example usage
if __name__ == "__main__":
    # Configure logging
    logging.basicConfig(level=logging.INFO)
    
    # Create instance
    example = ${capitalizeFirstLetter(topic).replace(/\\s+/g, '')}({
        'name': f'Example{topic.replace(" ", "").capitalize()}',
        'options': {
            'debug': True,
            'version': '1.0.0'
        }
    })
    
    # Initialize with sample data
    example.initialize([
        {'id': 1, 'name': 'Item 1', 'category': 'A'},
        {'id': 2, 'name': 'Item 2', 'category': 'B'},
        {'id': 3, 'name': 'Item 3', 'category': 'A'}
    ])
    
    # Run analysis
    results = example.analyze()
    logging.info(f"Analysis results: {results}")`;
  } else {
    code = `// ${capitalizeFirstLetter(topic)} implementation in ${language}
    
// This is a simulated code example for ${language}
// Showing key concepts related to ${topic}
// at a ${complexity} complexity level

// [Code would be generated here specifically for ${language}]`;
  }
  
  return code;
}

function generateFlashcardContent(prompt: string, options: ContentGenerationOptions): any {
  const topic = extractTopicFromPrompt(prompt);
  const numFlashcards = options.numFlashcards || 5;
  const difficulty = options.difficulty || 'intermediate';
  
  // Generate sample flashcards based on common educational topics
  const allFlashcards = [
    {
      id: `card_${Date.now()}_1`,
      front: `What is ${topic}?`,
      back: `${capitalizeFirstLetter(topic)} is a structured approach to organizing and understanding information within its domain, focusing on key principles and practical applications.`
    },
    {
      id: `card_${Date.now()}_2`,
      front: `List three key components of ${topic}.`,
      back: `1. Structural elements that form the foundation\n2. Process frameworks that guide implementation\n3. Evaluation mechanisms to assess effectiveness`
    },
    {
      id: `card_${Date.now()}_3`,
      front: `How is ${topic} applied in practice?`,
      back: `${capitalizeFirstLetter(topic)} is applied by: 1) Analyzing the current situation, 2) Identifying relevant principles and frameworks, 3) Adapting the approach to specific context, and 4) Implementing and evaluating the solution.`
    },
    {
      id: `card_${Date.now()}_4`,
      front: `What are common challenges when implementing ${topic}?`,
      back: `Common challenges include: adapting theoretical models to practical constraints, managing complexity, ensuring stakeholder buy-in, and measuring outcomes effectively.`
    },
    {
      id: `card_${Date.now()}_5`,
      front: `How has ${topic} evolved over time?`,
      back: `${capitalizeFirstLetter(topic)} has evolved from early conceptual frameworks to more sophisticated approaches, incorporating new research, technologies, and methodologies to address increasingly complex problems.`
    },
    {
      id: `card_${Date.now()}_6`,
      front: `What differentiates ${difficulty} level understanding of ${topic}?`,
      back: `${capitalizeFirstLetter(difficulty)} level understanding involves ${difficulty === 'beginner' ? 'grasping fundamental concepts and basic terminology' : difficulty === 'intermediate' ? 'connecting concepts, applying principles to moderate problems, and understanding trade-offs' : 'deep theoretical knowledge, ability to innovate within the framework, and expert application to complex scenarios'}.`
    },
    {
      id: `card_${Date.now()}_7`,
      front: `Name a key theorist or pioneer associated with ${topic}.`,
      back: `While specific pioneers depend on the exact field, influential figures typically contribute foundational theories, innovative methodologies, or significant advancements that shape how we understand and apply ${topic}.`
    },
    {
      id: `card_${Date.now()}_8`,
      front: `How do you evaluate the effectiveness of ${topic} implementation?`,
      back: `Effectiveness can be evaluated through: 1) Measuring outcomes against objectives, 2) Assessing alignment with principles, 3) Gathering stakeholder feedback, and 4) Comparing results to established benchmarks or alternatives.`
    }
  ];
  
  // Return the specified number of flashcards
  return {
    cards: allFlashcards.slice(0, numFlashcards)
  };
}

// Helper functions
export function extractTopicFromPrompt(prompt: string): string {
  // Extract what seems to be the main topic
  const cleanPrompt = prompt.replace(/create|generate|about|for|me|please|content|on/gi, ' ').trim();
  const words = cleanPrompt.split(' ');
  
  // If very short, use the whole thing
  if (words.length <= 3) {
    return cleanPrompt;
  }
  
  // Try to extract a noun phrase
  const potentialTopics = [
    cleanPrompt.match(/(?:the|a|an)?\s*([a-z]+(?:\s+[a-z]+){0,3})/i),
    cleanPrompt.match(/([a-z]+(?:\s+[a-z]+){0,3})\s*(?:concept|topic|subject|idea)/i)
  ];
  
  for (const match of potentialTopics) {
    if (match && match[1]) {
      return match[1].trim();
    }
  }
  
  // Fallback to first few words
  return words.slice(0, 3).join(' ');
}

export function capitalizeFirstLetter(string: string): string {
  if (!string) return '';
  return string.charAt(0).toUpperCase() + string.slice(1);
}