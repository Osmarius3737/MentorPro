import { useState } from 'react';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import {
  Loader2,
  Sparkles,
  MessageSquareWarning,
  CheckCircle,
  FileText,
  HelpCircle,
  Layers,
  SquareTerminal,
  Zap,
  InfoIcon
} from 'lucide-react';

interface ContentGeneratorProps {
  courseTitle?: string;
  lessonTitle?: string;
  existingContent?: string;
  difficulty?: string;
  onInsertContent?: (content: any, type: string) => void;
}

const ContentGenerator = ({
  courseTitle = '',
  lessonTitle = '',
  existingContent = '',
  difficulty = 'intermediate',
  onInsertContent
}: ContentGeneratorProps) => {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('text');
  const [generating, setGenerating] = useState(false);
  const [generatedContent, setGeneratedContent] = useState<any>(null);

  // Text content state
  const [textPrompt, setTextPrompt] = useState('');
  const [textStyle, setTextStyle] = useState('explanation');
  const [textLength, setTextLength] = useState('medium');

  // Quiz state
  const [quizPrompt, setQuizPrompt] = useState('');
  const [quizType, setQuizType] = useState('multiple-choice');
  const [numQuestions, setNumQuestions] = useState('3');

  // Code example state
  const [codePrompt, setCodePrompt] = useState('');
  const [programmingLanguage, setProgrammingLanguage] = useState('javascript');
  const [codeComplexity, setCodeComplexity] = useState('intermediate');

  // Flashcard state
  const [flashcardPrompt, setFlashcardPrompt] = useState('');
  const [numFlashcards, setNumFlashcards] = useState('5');

  const clearForm = () => {
    setTextPrompt('');
    setQuizPrompt('');
    setCodePrompt('');
    setFlashcardPrompt('');
    setGeneratedContent(null);
  };

  const getDefaultPrompt = () => {
    if (courseTitle && lessonTitle) {
      return `Create educational content for a ${difficulty} level lesson titled "${lessonTitle}" which is part of a course called "${courseTitle}".`;
    } else if (lessonTitle) {
      return `Create educational content for a ${difficulty} level lesson titled "${lessonTitle}".`;
    } else {
      return `Create educational content for a ${difficulty} level lesson.`;
    }
  };

  // Handle content generation
  const handleGenerate = async () => {
    let prompt = '';
    let contentType = activeTab;
    let apiEndpoint = '/api/ai/generate-content';
    
    // Construct prompt based on content type
    if (activeTab === 'text') {
      prompt = textPrompt || getDefaultPrompt();
      prompt += ` Write a ${textLength} ${textStyle} at a ${difficulty} level.`;
    } else if (activeTab === 'quiz') {
      prompt = quizPrompt || getDefaultPrompt();
      prompt += ` Create ${numQuestions} ${quizType} questions at a ${difficulty} level.`;
    } else if (activeTab === 'code') {
      prompt = codePrompt || getDefaultPrompt();
      prompt += ` Create a ${codeComplexity} level ${programmingLanguage} code example with explanations.`;
    } else if (activeTab === 'flashcards') {
      prompt = flashcardPrompt || getDefaultPrompt();
      prompt += ` Generate ${numFlashcards} flashcards at a ${difficulty} level.`;
    }

    setGenerating(true);

    try {
      // Using our newly built OpenAI integration
      const response = await fetch('/api/ai/generate-content', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt,
          contentType: activeTab,
          options: {
            style: textStyle,
            length: textLength,
            quizType,
            numQuestions: parseInt(numQuestions),
            programmingLanguage,
            complexity: codeComplexity,
            numFlashcards: parseInt(numFlashcards),
            difficulty
          }
        }),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        
        // Handle the quota exceeded case specifically
        if (response.status === 402 && errorData.error === 'OpenAI API quota exceeded') {
          console.log("OpenAI quota exceeded, using local generation instead");
          throw new Error("API quota exceeded");
        }
        
        throw new Error(errorData.error || 'Failed to generate content');
      }
      
      const data = await response.json();
      setGeneratedContent(data);
      
      toast({
        title: "Content Generated",
        description: `Your ${activeTab} content has been generated successfully.`,
      });
        
      // Fallback logic in case API fails
      if (!data || !data.content) {
        throw new Error('Invalid response from API');
      }
      
      // Real API call would be something like this:
      /*
      const response = await fetch(apiEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt,
          contentType,
          options: {
            style: textStyle,
            length: textLength,
            quizType,
            numQuestions: parseInt(numQuestions),
            programmingLanguage,
            complexity: codeComplexity,
            numFlashcards: parseInt(numFlashcards)
          }
        }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to generate content');
      }
      
      const data = await response.json();
      setGeneratedContent(data);
      */
      
    } catch (error: any) {
      console.error('Error generating content:', error);
      
      // Fallback to simulated content in case of error
      let fallbackResponse;
      
      if (activeTab === 'text') {
        fallbackResponse = {
          content: getSimulatedTextContent(textStyle, difficulty),
          type: 'text'
        };
      } else if (activeTab === 'quiz') {
        fallbackResponse = {
          content: getSimulatedQuizContent(quizType, parseInt(numQuestions)),
          type: 'quiz'
        };
      } else if (activeTab === 'code') {
        fallbackResponse = {
          content: getSimulatedCodeContent(programmingLanguage, codeComplexity),
          type: 'code'
        };
      } else if (activeTab === 'flashcards') {
        fallbackResponse = {
          content: getSimulatedFlashcardContent(parseInt(numFlashcards)),
          type: 'flashcards'
        };
      }
      
      // Use the fallback content
      setGeneratedContent(fallbackResponse);
      
      // Customize message based on error type
      const isQuotaError = error instanceof Error && error.message === "API quota exceeded";
      
      toast({
        title: isQuotaError ? "Using Local Generation" : "Connection Issue",
        description: isQuotaError 
          ? "The OpenAI API quota has been reached. Using locally generated content instead."
          : "There was an error connecting to the AI service. Using locally generated content instead.",
        variant: "destructive",
      });
    } finally {
      setGenerating(false);
    }
  };

  const handleInsertContent = () => {
    if (generatedContent && onInsertContent) {
      onInsertContent(generatedContent.content, generatedContent.type);
      
      toast({
        title: "Content Inserted",
        description: "The generated content has been added to your lesson.",
      });
      
      clearForm();
    }
  };

  // Helper for simulated responses
  const getSimulatedTextContent = (style: string, difficulty: string) => {
    const difficultyTexts = {
      beginner: "This is a beginner-friendly explanation that uses simple language and clear examples.",
      intermediate: "This intermediate-level content assumes some prior knowledge while introducing more complex concepts.",
      advanced: "This advanced content delves deep into the subject matter, using specialized terminology and complex analysis."
    };
    
    const styleTexts = {
      explanation: "An explanation clearly outlines the key concepts and helps build understanding step by step.",
      summary: "A summary concisely captures the main points without going into extensive detail.",
      example: "Examples provide concrete instances to illustrate theoretical concepts in practice."
    };
    
    const baseText = "The concept of object-oriented programming revolves around organizing code into reusable structures called objects. These objects contain both data (properties) and functionality (methods). This approach helps manage complexity in software development by modeling real-world entities and their relationships.";
    
    const difficultyText = difficultyTexts[difficulty as keyof typeof difficultyTexts] || difficultyTexts.intermediate;
    const styleText = styleTexts[style as keyof typeof styleTexts] || styleTexts.explanation;
    
    return `${baseText}\n\n${difficultyText}\n\n${styleText}`;
  };
  
  const getSimulatedQuizContent = (type: string, numQuestions: number) => {
    const quizQuestions = [
      {
        question: "What is the primary purpose of object-oriented programming?",
        options: [
          { id: "q1_a", text: "To organize code into reusable structures", isCorrect: true },
          { id: "q1_b", text: "To make programs run faster", isCorrect: false },
          { id: "q1_c", text: "To eliminate the need for variables", isCorrect: false },
          { id: "q1_d", text: "To reduce the file size of applications", isCorrect: false }
        ],
        explanation: "Object-oriented programming primarily aims to organize code into reusable, self-contained units called objects."
      },
      {
        question: "Which of the following is NOT a principle of object-oriented programming?",
        options: [
          { id: "q2_a", text: "Encapsulation", isCorrect: false },
          { id: "q2_b", text: "Inheritance", isCorrect: false },
          { id: "q2_c", text: "Linear sequencing", isCorrect: true },
          { id: "q2_d", text: "Polymorphism", isCorrect: false }
        ],
        explanation: "The main principles of OOP are encapsulation, inheritance, polymorphism, and abstraction. Linear sequencing is not an OOP principle."
      },
      {
        question: "What does the term 'encapsulation' refer to in OOP?",
        options: [
          { id: "q3_a", text: "The ability to create multiple instances of a class", isCorrect: false },
          { id: "q3_b", text: "Hiding implementation details and bundling data with methods", isCorrect: true },
          { id: "q3_c", text: "Creating relationships between parent and child classes", isCorrect: false },
          { id: "q3_d", text: "Writing code that can be executed in parallel", isCorrect: false }
        ],
        explanation: "Encapsulation refers to bundling data and methods that operate on that data within a single unit, and restricting access to some of the object's components."
      },
      {
        question: "What is inheritance in object-oriented programming?",
        options: [
          { id: "q4_a", text: "The process of creating a new instance of a class", isCorrect: false },
          { id: "q4_b", text: "A way to define global variables that all classes can access", isCorrect: false },
          { id: "q4_c", text: "A mechanism where a class can inherit properties and methods from another class", isCorrect: true },
          { id: "q4_d", text: "The ability to execute multiple methods simultaneously", isCorrect: false }
        ],
        explanation: "Inheritance is a mechanism where a new class (child/derived class) can inherit properties and methods from an existing class (parent/base class)."
      },
      {
        question: "What is polymorphism in object-oriented programming?",
        options: [
          { id: "q5_a", text: "The ability of a method to do different things based on the object it is acting upon", isCorrect: true },
          { id: "q5_b", text: "The process of converting one data type to another", isCorrect: false },
          { id: "q5_c", text: "The practice of using multiple programming languages in one application", isCorrect: false },
          { id: "q5_d", text: "The technique of storing multiple values in a single variable", isCorrect: false }
        ],
        explanation: "Polymorphism allows methods to do different things based on the object it is acting upon or the parameters passed to the method."
      }
    ];
    
    return quizQuestions.slice(0, numQuestions);
  };
  
  const getSimulatedCodeContent = (language: string, complexity: string) => {
    const javascriptCode = `// Simple Counter Class in JavaScript
class Counter {
  constructor(initialValue = 0) {
    this.count = initialValue;
  }
  
  increment() {
    this.count += 1;
    return this.count;
  }
  
  decrement() {
    this.count -= 1;
    return this.count;
  }
  
  reset() {
    this.count = 0;
    return this.count;
  }
  
  getValue() {
    return this.count;
  }
}

// Usage example
const myCounter = new Counter(5);
console.log(myCounter.getValue()); // 5
console.log(myCounter.increment()); // 6
console.log(myCounter.increment()); // 7
console.log(myCounter.decrement()); // 6
console.log(myCounter.reset()); // 0`;

    const pythonCode = `# Simple Counter Class in Python
class Counter:
    def __init__(self, initial_value=0):
        self.count = initial_value
        
    def increment(self):
        self.count += 1
        return self.count
        
    def decrement(self):
        self.count -= 1
        return self.count
        
    def reset(self):
        self.count = 0
        return self.count
        
    def get_value(self):
        return self.count

# Usage example
my_counter = Counter(5)
print(my_counter.get_value())  # 5
print(my_counter.increment())  # 6
print(my_counter.increment())  # 7
print(my_counter.decrement())  # 6
print(my_counter.reset())      # 0`;

    if (language === 'javascript') {
      return javascriptCode;
    } else if (language === 'python') {
      return pythonCode;
    } else {
      return "// Code example would be generated for the selected language and complexity level";
    }
  };
  
  const getSimulatedFlashcardContent = (numCards: number) => {
    const flashcards = [
      { id: "card_1", front: "What is object-oriented programming?", back: "A programming paradigm based on the concept of objects, which can contain data and code that manipulates that data." },
      { id: "card_2", front: "What is a class?", back: "A blueprint for creating objects that defines properties and methods that objects of that class will have." },
      { id: "card_3", front: "What is an object?", back: "An instance of a class that contains data (properties) and code (methods)." },
      { id: "card_4", front: "What is encapsulation?", back: "The bundling of data and methods that operate on that data within a single unit, and restricting access to some of an object's components." },
      { id: "card_5", front: "What is inheritance?", back: "A mechanism where a new class (child class) can inherit properties and methods from an existing class (parent class)." },
      { id: "card_6", front: "What is polymorphism?", back: "The ability to present the same interface for different underlying data types or behaviors." },
      { id: "card_7", front: "What is abstraction?", back: "The process of hiding complex implementation details and showing only the necessary features of an object." },
      { id: "card_8", front: "What is a constructor?", back: "A special method that is automatically called when an object is created from a class." }
    ];
    
    return {
      cards: flashcards.slice(0, numCards)
    };
  };

  const renderTextContentForm = () => (
    <div className="space-y-4">
      <div>
        <Label htmlFor="textPrompt">What content would you like to generate?</Label>
        <Textarea
          id="textPrompt"
          placeholder={getDefaultPrompt()}
          value={textPrompt}
          onChange={(e) => setTextPrompt(e.target.value)}
          className="mt-1 h-24"
        />
      </div>

      <div>
        <Label>Content Style</Label>
        <RadioGroup 
          value={textStyle} 
          onValueChange={setTextStyle}
          className="flex flex-col space-y-1 mt-1"
        >
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="explanation" id="explanation" />
            <Label htmlFor="explanation" className="cursor-pointer">Explanation - Detailed walkthrough of a concept</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="summary" id="summary" />
            <Label htmlFor="summary" className="cursor-pointer">Summary - Brief overview of key points</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="example" id="example" />
            <Label htmlFor="example" className="cursor-pointer">Example - Practical illustrations of concepts</Label>
          </div>
        </RadioGroup>
      </div>

      <div>
        <Label>Content Length</Label>
        <RadioGroup 
          value={textLength} 
          onValueChange={setTextLength}
          className="flex space-x-4 mt-1"
        >
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="short" id="short" />
            <Label htmlFor="short" className="cursor-pointer">Short</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="medium" id="medium" />
            <Label htmlFor="medium" className="cursor-pointer">Medium</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="long" id="long" />
            <Label htmlFor="long" className="cursor-pointer">Long</Label>
          </div>
        </RadioGroup>
      </div>
    </div>
  );

  const renderQuizForm = () => (
    <div className="space-y-4">
      <div>
        <Label htmlFor="quizPrompt">What type of quiz would you like to generate?</Label>
        <Textarea
          id="quizPrompt"
          placeholder={getDefaultPrompt()}
          value={quizPrompt}
          onChange={(e) => setQuizPrompt(e.target.value)}
          className="mt-1 h-24"
        />
      </div>

      <div>
        <Label>Quiz Type</Label>
        <RadioGroup 
          value={quizType} 
          onValueChange={setQuizType}
          className="flex flex-col space-y-1 mt-1"
        >
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="multiple-choice" id="multiple-choice" />
            <Label htmlFor="multiple-choice" className="cursor-pointer">Multiple Choice</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="true-false" id="true-false" />
            <Label htmlFor="true-false" className="cursor-pointer">True/False</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="fill-in-blank" id="fill-in-blank" />
            <Label htmlFor="fill-in-blank" className="cursor-pointer">Fill in the Blank</Label>
          </div>
        </RadioGroup>
      </div>

      <div>
        <Label htmlFor="numQuestions">Number of Questions</Label>
        <Select value={numQuestions} onValueChange={setNumQuestions}>
          <SelectTrigger className="mt-1">
            <SelectValue placeholder="Select number of questions" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="1">1 Question</SelectItem>
            <SelectItem value="3">3 Questions</SelectItem>
            <SelectItem value="5">5 Questions</SelectItem>
            <SelectItem value="10">10 Questions</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );

  const renderCodeForm = () => (
    <div className="space-y-4">
      <div>
        <Label htmlFor="codePrompt">What code example would you like to generate?</Label>
        <Textarea
          id="codePrompt"
          placeholder={getDefaultPrompt()}
          value={codePrompt}
          onChange={(e) => setCodePrompt(e.target.value)}
          className="mt-1 h-24"
        />
      </div>

      <div>
        <Label htmlFor="programmingLanguage">Programming Language</Label>
        <Select value={programmingLanguage} onValueChange={setProgrammingLanguage}>
          <SelectTrigger className="mt-1">
            <SelectValue placeholder="Select programming language" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="javascript">JavaScript</SelectItem>
            <SelectItem value="python">Python</SelectItem>
            <SelectItem value="java">Java</SelectItem>
            <SelectItem value="csharp">C#</SelectItem>
            <SelectItem value="typescript">TypeScript</SelectItem>
            <SelectItem value="go">Go</SelectItem>
            <SelectItem value="ruby">Ruby</SelectItem>
            <SelectItem value="swift">Swift</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label>Code Complexity</Label>
        <RadioGroup 
          value={codeComplexity} 
          onValueChange={setCodeComplexity}
          className="flex space-x-4 mt-1"
        >
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="beginner" id="code-beginner" />
            <Label htmlFor="code-beginner" className="cursor-pointer">Beginner</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="intermediate" id="code-intermediate" />
            <Label htmlFor="code-intermediate" className="cursor-pointer">Intermediate</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="advanced" id="code-advanced" />
            <Label htmlFor="code-advanced" className="cursor-pointer">Advanced</Label>
          </div>
        </RadioGroup>
      </div>
    </div>
  );

  const renderFlashcardForm = () => (
    <div className="space-y-4">
      <div>
        <Label htmlFor="flashcardPrompt">What flashcards would you like to generate?</Label>
        <Textarea
          id="flashcardPrompt"
          placeholder={getDefaultPrompt()}
          value={flashcardPrompt}
          onChange={(e) => setFlashcardPrompt(e.target.value)}
          className="mt-1 h-24"
        />
      </div>

      <div>
        <Label htmlFor="numFlashcards">Number of Flashcards</Label>
        <Select value={numFlashcards} onValueChange={setNumFlashcards}>
          <SelectTrigger className="mt-1">
            <SelectValue placeholder="Select number of flashcards" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="3">3 Flashcards</SelectItem>
            <SelectItem value="5">5 Flashcards</SelectItem>
            <SelectItem value="8">8 Flashcards</SelectItem>
            <SelectItem value="10">10 Flashcards</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );

  const renderContentPreview = () => {
    if (!generatedContent) return null;

    switch (generatedContent.type) {
      case 'text':
        return (
          <div className="border rounded-md p-4 bg-gray-50 mt-4">
            <h3 className="font-medium mb-2">Generated Text Content</h3>
            <div className="whitespace-pre-wrap text-gray-700">{generatedContent.content}</div>
          </div>
        );
      case 'quiz':
        // Safely handle different quiz content structures
        const quizContent = (() => {
          if (Array.isArray(generatedContent.content)) {
            return generatedContent.content;
          } else if (generatedContent.content?.quiz && Array.isArray(generatedContent.content.quiz)) {
            return generatedContent.content.quiz;
          } else if (generatedContent.content?.questions && Array.isArray(generatedContent.content.questions)) {
            return generatedContent.content.questions;
          } else {
            return [];
          }
        })();

        return (
          <div className="border rounded-md p-4 bg-gray-50 mt-4">
            <h3 className="font-medium mb-2">Generated Quiz</h3>
            <div className="space-y-4">
              {quizContent.length > 0 ? quizContent.map((question: any, index: number) => (
                <div key={index} className="border rounded p-3 bg-white">
                  <p className="font-medium mb-2">{index + 1}. {question.question}</p>
                  <div className="space-y-1 ml-4">
                    {question.options && Array.isArray(question.options) ? question.options.map((option: any, optIndex: number) => (
                      <div key={option.id || optIndex} className="flex items-center">
                        <div className={`w-4 h-4 rounded-full mr-2 ${option.isCorrect ? 'bg-green-500' : 'bg-gray-200'}`}></div>
                        <span>{option.text}</span>
                      </div>
                    )) : (
                      <div className="text-gray-500">No options available</div>
                    )}
                  </div>
                  {question.explanation && (
                    <div className="mt-2 text-sm text-gray-600">
                      <span className="font-medium">Explanation:</span> {question.explanation}
                    </div>
                  )}
                </div>
              )) : (
                <div className="text-gray-500">No quiz questions generated</div>
              )}
            </div>
          </div>
        );
      case 'code':
        return (
          <div className="border rounded-md p-4 bg-gray-50 mt-4">
            <h3 className="font-medium mb-2">Generated Code Example</h3>
            <pre className="bg-gray-900 text-gray-100 p-4 rounded overflow-x-auto">
              <code>{generatedContent.content}</code>
            </pre>
          </div>
        );
      case 'flashcards':
        return (
          <div className="border rounded-md p-4 bg-gray-50 mt-4">
            <h3 className="font-medium mb-2">Generated Flashcards</h3>
            <div className="grid gap-3 grid-cols-1 md:grid-cols-2">
              {generatedContent.content.cards.map((card: any) => (
                <div key={card.id} className="border rounded bg-white p-3 h-full">
                  <div className="font-medium border-b pb-2 mb-2">Front: {card.front}</div>
                  <div className="text-gray-700">Back: {card.back}</div>
                </div>
              ))}
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center">
          <Sparkles className="mr-2 h-5 w-5 text-primary" />
          AI Content Generator
        </CardTitle>
        <CardDescription>
          Generate educational content for your lessons using artificial intelligence
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="text" className="flex items-center justify-center gap-2">
              <FileText className="h-4 w-4" />
              <span className="hidden sm:inline">Text</span>
            </TabsTrigger>
            <TabsTrigger value="quiz" className="flex items-center justify-center gap-2">
              <HelpCircle className="h-4 w-4" />
              <span className="hidden sm:inline">Quiz</span>
            </TabsTrigger>
            <TabsTrigger value="code" className="flex items-center justify-center gap-2">
              <SquareTerminal className="h-4 w-4" />
              <span className="hidden sm:inline">Code</span>
            </TabsTrigger>
            <TabsTrigger value="flashcards" className="flex items-center justify-center gap-2">
              <Layers className="h-4 w-4" />
              <span className="hidden sm:inline">Flashcards</span>
            </TabsTrigger>
          </TabsList>
          
          <div className="mt-6">
            <TabsContent value="text">
              {renderTextContentForm()}
            </TabsContent>
            <TabsContent value="quiz">
              {renderQuizForm()}
            </TabsContent>
            <TabsContent value="code">
              {renderCodeForm()}
            </TabsContent>
            <TabsContent value="flashcards">
              {renderFlashcardForm()}
            </TabsContent>
          </div>
          
          <Alert className="mt-4 bg-blue-50 border-blue-200">
            <InfoIcon className="h-4 w-4 text-blue-600" />
            <AlertTitle>Content Generation Tips</AlertTitle>
            <AlertDescription>
              Be specific in your prompts for better results. The AI will generate content based on the lesson title, course context, and your instructions.
            </AlertDescription>
          </Alert>
          
          {renderContentPreview()}
        </Tabs>
      </CardContent>
      <CardFooter className="flex justify-between">
        <Button 
          variant="outline" 
          onClick={clearForm}
          disabled={generating || !generatedContent}
        >
          Clear
        </Button>
        
        <div className="flex space-x-2">
          {generatedContent && (
            <Button 
              onClick={handleInsertContent}
              disabled={!onInsertContent}
              className="bg-green-600 hover:bg-green-700"
            >
              <CheckCircle className="mr-2 h-4 w-4" />
              Insert Content
            </Button>
          )}
          
          <Button 
            onClick={handleGenerate}
            disabled={generating}
          >
            {generating ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-4 w-4" />
                Generate Content
              </>
            )}
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
};

export default ContentGenerator;