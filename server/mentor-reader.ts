import OpenAI from 'openai';
import { simpleDbStorage } from './db-storage-simple';
import type { ConceptMap, ConceptDefinition, InsertConceptMap, InsertConceptDefinition } from '@shared/schema-simple';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export interface ConceptNode {
  id: string;
  name: string;
  type: 'core' | 'supporting' | 'application' | 'prerequisite';
  position: { x: number; y: number };
  difficulty: number; // 1-5
  description: string;
  keywords: string[];
}

export interface ConceptEdge {
  id: string;
  source: string;
  target: string;
  type: 'requires' | 'leads_to' | 'related_to' | 'applies_to' | 'example_of';
  strength: number; // 0-1
  description?: string;
}

export interface GeneratedMap {
  nodes: ConceptNode[];
  edges: ConceptEdge[];
  metadata: {
    difficulty: number;
    estimatedTime: number;
    keyTakeaways: string[];
    prerequisites: string[];
  };
}

class MentorReaderService {
  /**
   * Extract concepts from lesson content and generate an interactive map
   */
  async generateConceptMap(lessonContent: string, lessonTitle: string, language: 'english' | 'polish' | 'spanish' = 'english'): Promise<GeneratedMap> {
    const languagePrompts = {
      english: {
        systemPrompt: `You are an expert educational concept mapper. Analyze the provided lesson content and extract key concepts to create an interactive knowledge map.

Create a JSON response with nodes (concepts) and edges (relationships) that represent the lesson structure.

Requirements:
- Extract 8-15 key concepts from the content
- Create meaningful relationships between concepts
- Assign appropriate difficulty levels (1-5)
- Include prerequisite knowledge
- Provide clear, concise descriptions

Response format:
{
  "nodes": [
    {
      "id": "concept_1",
      "name": "Concept Name",
      "type": "core|supporting|application|prerequisite",
      "position": {"x": 100, "y": 150},
      "difficulty": 3,
      "description": "Clear explanation of the concept",
      "keywords": ["keyword1", "keyword2"]
    }
  ],
  "edges": [
    {
      "id": "edge_1",
      "source": "concept_1",
      "target": "concept_2", 
      "type": "requires|leads_to|related_to|applies_to|example_of",
      "strength": 0.8,
      "description": "How concepts relate"
    }
  ],
  "metadata": {
    "difficulty": 3,
    "estimatedTime": 30,
    "keyTakeaways": ["Main learning point 1", "Main learning point 2"],
    "prerequisites": ["Required knowledge"]
  }
}`
      },
      polish: {
        systemPrompt: `Jesteś ekspertem w tworzeniu map pojęciowych. Przeanalizuj treść lekcji i wyodrębnij kluczowe pojęcia, aby stworzyć interaktywną mapę wiedzy.

Utwórz odpowiedź JSON z węzłami (pojęciami) i krawędziami (relacjami), które reprezentują strukturę lekcji.

Wymagania:
- Wyodrębnij 8-15 kluczowych pojęć z treści
- Stwórz znaczące relacje między pojęciami
- Przypisz odpowiednie poziomy trudności (1-5)
- Uwzględnij wiedzę wstępną
- Podaj jasne, zwięzłe opisy

Format odpowiedzi JSON z polskimi opisami pojęć.`
      },
      spanish: {
        systemPrompt: `Eres un experto en mapas conceptuales educativos. Analiza el contenido de la lección y extrae conceptos clave para crear un mapa interactivo de conocimiento.

Crea una respuesta JSON con nodos (conceptos) y aristas (relaciones) que representen la estructura de la lección.

Requisitos:
- Extraer 8-15 conceptos clave del contenido
- Crear relaciones significativas entre conceptos
- Asignar niveles de dificultad apropiados (1-5)
- Incluir conocimiento prerequisito
- Proporcionar descripciones claras y concisas

Formato de respuesta JSON con descripciones en español.`
      }
    };

    const selectedPrompt = languagePrompts[language];
    
    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: selectedPrompt.systemPrompt
          },
          {
            role: "user",
            content: `Lesson Title: ${lessonTitle}\n\nContent:\n${lessonContent}`
          }
        ],
        response_format: { type: "json_object" },
        max_tokens: 2000,
        temperature: 0.3,
      });

      const content = response.choices[0]?.message?.content || '{}';
      const generatedMap = JSON.parse(content) as GeneratedMap;
      
      // Validate and ensure proper structure
      if (!generatedMap.nodes || !generatedMap.edges) {
        throw new Error('Invalid map structure generated');
      }

      // Auto-arrange nodes in a logical layout if positions are missing
      this.arrangeNodePositions(generatedMap.nodes);
      
      return generatedMap;
    } catch (error) {
      console.error('Error generating concept map:', error);
      throw new Error('Failed to generate concept map');
    }
  }

  /**
   * Generate detailed definitions for concepts using AI
   */
  async generateConceptDefinitions(concepts: ConceptNode[], language: 'english' | 'polish' | 'spanish' = 'english'): Promise<ConceptDefinition[]> {
    const definitions: ConceptDefinition[] = [];

    for (const concept of concepts) {
      try {
        const definition = await this.generateSingleDefinition(concept, language);
        definitions.push(definition);
      } catch (error) {
        console.error(`Error generating definition for ${concept.name}:`, error);
      }
    }

    return definitions;
  }

  private async generateSingleDefinition(concept: ConceptNode, language: 'english' | 'polish' | 'spanish'): Promise<ConceptDefinition> {
    const languagePrompts = {
      english: `Create a comprehensive definition for the concept "${concept.name}". Include clear explanations, practical examples, and analogies that help understanding.`,
      polish: `Stwórz kompleksową definicję pojęcia "${concept.name}". Uwzględnij jasne wyjaśnienia, praktyczne przykłady i analogie, które pomogą w zrozumieniu.`,
      spanish: `Crea una definición completa para el concepto "${concept.name}". Incluye explicaciones claras, ejemplos prácticos y analogías que ayuden a la comprensión.`
    };

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `You are an educational content expert. Provide detailed, accurate definitions with examples and analogies. Respond in ${language}.`
        },
        {
          role: "user",
          content: languagePrompts[language]
        }
      ],
      max_tokens: 300,
      temperature: 0.2,
    });

    const definitionText = response.choices[0]?.message?.content || '';

    return {
      conceptId: concept.id,
      name: concept.name,
      definition: definitionText,
      analogies: [], // Could be enhanced to extract analogies from the response
      relatedConcepts: [],
      difficulty: concept.difficulty,
      category: 'general',
      createdAt: new Date(),
      updatedAt: new Date()
    } as ConceptDefinition;
  }

  /**
   * Arrange nodes in a logical circular/hierarchical layout
   */
  private arrangeNodePositions(nodes: ConceptNode[]): void {
    const centerX = 400;
    const centerY = 300;
    const radius = 200;

    nodes.forEach((node, index) => {
      if (!node.position || (node.position.x === 0 && node.position.y === 0)) {
        const angle = (index / nodes.length) * 2 * Math.PI;
        node.position = {
          x: centerX + radius * Math.cos(angle),
          y: centerY + radius * Math.sin(angle)
        };
      }
    });
  }

  /**
   * Save concept map to database
   */
  async saveConceptMap(lessonId: number, mapData: GeneratedMap, title: string): Promise<ConceptMap> {
    const conceptMapData: InsertConceptMap = {
      lessonId,
      title,
      description: `Interactive concept map for ${title}`,
      nodes: mapData.nodes,
      edges: mapData.edges,
      metadata: mapData.metadata
    };

    return await simpleDbStorage.createConceptMap(conceptMapData);
  }

  /**
   * Save concept definitions to database
   */
  async saveConceptDefinitions(definitions: ConceptDefinition[]): Promise<void> {
    for (const definition of definitions) {
      try {
        // Check if definition already exists
        const existing = await simpleDbStorage.getConceptDefinition(definition.conceptId);
        if (!existing) {
          await simpleDbStorage.createConceptDefinition(definition as InsertConceptDefinition);
        }
      } catch (error) {
        console.error(`Error saving definition for ${definition.conceptId}:`, error);
      }
    }
  }

  /**
   * Get or generate concept map for a lesson
   */
  async getOrGenerateConceptMap(lessonId: number, lessonContent: string, lessonTitle: string, language: 'english' | 'polish' | 'spanish' = 'english'): Promise<ConceptMap> {
    // Check if map already exists
    const existingMap = await simpleDbStorage.getConceptMapByLessonId(lessonId);
    if (existingMap) {
      return existingMap;
    }

    // Generate new map
    const generatedMap = await this.generateConceptMap(lessonContent, lessonTitle, language);
    const savedMap = await this.saveConceptMap(lessonId, generatedMap, lessonTitle);

    // Generate and save definitions
    const definitions = await this.generateConceptDefinitions(generatedMap.nodes, language);
    await this.saveConceptDefinitions(definitions);

    return savedMap;
  }

  /**
   * Get concept map with user knowledge overlay
   */
  async getConceptMapWithUserProgress(lessonId: number, userId?: string): Promise<ConceptMap & { userProgress?: any }> {
    const conceptMap = await simpleDbStorage.getConceptMapByLessonId(lessonId);
    if (!conceptMap) {
      throw new Error('Concept map not found');
    }

    if (userId) {
      const userKnowledge = await simpleDbStorage.getUserKnowledge(userId, lessonId);
      const progressMap = new Map(userKnowledge.map(k => [k.conceptId, k]));

      // Add user progress to nodes
      const enhancedNodes = (conceptMap.nodes as ConceptNode[]).map(node => ({
        ...node,
        userStatus: progressMap.get(node.id)?.status || 'new',
        userConfidence: progressMap.get(node.id)?.confidence || 0
      }));

      return {
        ...conceptMap,
        nodes: enhancedNodes,
        userProgress: {
          totalConcepts: enhancedNodes.length,
          knownConcepts: enhancedNodes.filter(n => n.userStatus === 'known').length,
          learningConcepts: enhancedNodes.filter(n => n.userStatus === 'learning').length
        }
      };
    }

    return conceptMap;
  }
}

export const mentorReaderService = new MentorReaderService();