import OpenAI from 'openai';
import { promises as fs } from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

export interface VoicePracticeSession {
  id: string;
  userId: string;
  language: string;
  level: string;
  topic: string;
  createdAt: Date;
  conversationHistory: ConversationMessage[];
}

export interface ConversationMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  audioUrl?: string;
  timestamp: Date;
  analysis?: {
    pronunciation: number;
    grammar: number;
    vocabulary: number;
    fluency: number;
    feedback: string;
  };
}

export interface VoicePracticeRequest {
  sessionId?: string;
  userId: string;
  language: string;
  level: string;
  topic: string;
  audioBuffer?: Buffer;
  textInput?: string;
  mode: 'conversation' | 'pronunciation' | 'vocabulary' | 'grammar';
}

export class VoicePracticeService {
  private openai: OpenAI;
  private sessions: Map<string, VoicePracticeSession> = new Map();
  private audioDir: string;

  constructor() {
    this.openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    this.audioDir = path.join(process.cwd(), 'uploads', 'audio', 'voice-practice');
    this.ensureAudioDirectory();
  }

  private async ensureAudioDirectory() {
    try {
      await fs.mkdir(this.audioDir, { recursive: true });
    } catch (error) {
      console.error('Error creating audio directory:', error);
    }
  }

  async startVoicePracticeSession(request: VoicePracticeRequest): Promise<VoicePracticeSession> {
    const sessionId = uuidv4();
    const session: VoicePracticeSession = {
      id: sessionId,
      userId: request.userId,
      language: request.language,
      level: request.level,
      topic: request.topic,
      createdAt: new Date(),
      conversationHistory: []
    };

    // Generate initial AI greeting
    const initialPrompt = this.generateInitialPrompt(request);
    const aiResponse = await this.generateAIResponse(initialPrompt, request);
    
    // Generate audio for AI response
    const audioUrl = await this.generateSpeechAudio(aiResponse, request.language);
    
    const initialMessage: ConversationMessage = {
      id: uuidv4(),
      role: 'assistant',
      content: aiResponse,
      audioUrl,
      timestamp: new Date()
    };

    session.conversationHistory.push(initialMessage);
    this.sessions.set(sessionId, session);

    console.log(`Started voice practice session: ${sessionId} for user: ${request.userId}`);
    return session;
  }

  async processVoiceInput(request: VoicePracticeRequest): Promise<ConversationMessage> {
    if (!request.sessionId) {
      throw new Error('Session ID is required for voice input processing');
    }

    const session = this.sessions.get(request.sessionId);
    if (!session) {
      throw new Error('Voice practice session not found');
    }

    let userText = request.textInput || '';
    
    // If audio buffer provided, transcribe it
    if (request.audioBuffer) {
      userText = await this.transcribeAudio(request.audioBuffer);
    }

    // Analyze user input
    const analysis = await this.analyzeUserInput(userText, request);
    
    // Add user message to conversation
    const userMessage: ConversationMessage = {
      id: uuidv4(),
      role: 'user',
      content: userText,
      timestamp: new Date(),
      analysis
    };

    session.conversationHistory.push(userMessage);

    // Generate AI response
    const aiResponseText = await this.generateContextualAIResponse(session, request);
    
    // Generate audio for AI response
    const audioUrl = await this.generateSpeechAudio(aiResponseText, request.language);
    
    const aiMessage: ConversationMessage = {
      id: uuidv4(),
      role: 'assistant',
      content: aiResponseText,
      audioUrl,
      timestamp: new Date()
    };

    session.conversationHistory.push(aiMessage);
    this.sessions.set(request.sessionId, session);

    console.log(`Processed voice input for session: ${request.sessionId}`);
    return aiMessage;
  }

  private async transcribeAudio(audioBuffer: Buffer): Promise<string> {
    try {
      // Save audio buffer temporarily
      const tempAudioPath = path.join(this.audioDir, `temp_${uuidv4()}.wav`);
      await fs.writeFile(tempAudioPath, audioBuffer);

      // Transcribe using OpenAI Whisper
      const transcription = await this.openai.audio.transcriptions.create({
        file: await fs.readFile(tempAudioPath),
        model: 'whisper-1'
      });

      // Clean up temp file
      await fs.unlink(tempAudioPath);

      return transcription.text;
    } catch (error) {
      console.error('Error transcribing audio:', error);
      throw new Error('Failed to transcribe audio');
    }
  }

  private async analyzeUserInput(text: string, request: VoicePracticeRequest): Promise<any> {
    const analysisPrompt = `
    Analyze the following ${request.language} text for language learning assessment:
    
    Text: "${text}"
    Student Level: ${request.level}
    Topic: ${request.topic}
    
    Provide a JSON response with:
    {
      "pronunciation": 0-100 (estimate based on text complexity),
      "grammar": 0-100 (grammar correctness),
      "vocabulary": 0-100 (vocabulary appropriateness),
      "fluency": 0-100 (text fluency and naturalness),
      "feedback": "Constructive feedback in ${request.language} with specific suggestions"
    }
    
    Be encouraging and provide specific, actionable feedback.
    `;

    try {
      const response = await this.openai.chat.completions.create({
        model: 'gpt-4o',
        messages: [{ role: 'user', content: analysisPrompt }],
        response_format: { type: 'json_object' },
        temperature: 0.3
      });

      return JSON.parse(response.choices[0].message.content || '{}');
    } catch (error) {
      console.error('Error analyzing user input:', error);
      return {
        pronunciation: 75,
        grammar: 75,
        vocabulary: 75,
        fluency: 75,
        feedback: 'Continue practicing!'
      };
    }
  }

  private generateInitialPrompt(request: VoicePracticeRequest): string {
    const modeInstructions = {
      conversation: 'Have a natural conversation about',
      pronunciation: 'Focus on pronunciation practice for',
      vocabulary: 'Practice vocabulary related to',
      grammar: 'Practice grammar structures for'
    };

    return `
    You are a friendly ${request.language} language teacher. 
    ${modeInstructions[request.mode]} ${request.topic}.
    
    Student level: ${request.level}
    
    Start with a warm greeting and introduce today's topic.
    Keep responses appropriate for ${request.level} level.
    Be encouraging and patient.
    
    Respond in ${request.language} only.
    `;
  }

  private async generateAIResponse(prompt: string, request: VoicePracticeRequest): Promise<string> {
    try {
      const response = await this.openai.chat.completions.create({
        model: 'gpt-4o',
        messages: [{ role: 'system', content: prompt }],
        temperature: 0.7,
        max_tokens: 150
      });

      return response.choices[0].message.content || 'Hello! Let\'s practice together.';
    } catch (error) {
      console.error('Error generating AI response:', error);
      return 'Hello! Let\'s practice together.';
    }
  }

  private async generateContextualAIResponse(session: VoicePracticeSession, request: VoicePracticeRequest): Promise<string> {
    const conversationHistory = session.conversationHistory.slice(-6); // Last 6 messages
    
    const systemPrompt = `
    You are a patient ${session.language} language teacher.
    Student level: ${session.level}
    Topic: ${session.topic}
    Mode: ${request.mode}
    
    Guidelines:
    - Respond in ${session.language} only
    - Keep responses appropriate for ${session.level} level
    - Be encouraging and provide gentle corrections
    - Ask follow-up questions to continue the conversation
    - If student makes mistakes, correct them naturally
    - Maximum 2-3 sentences per response
    `;

    const messages = [
      { role: 'system', content: systemPrompt },
      ...conversationHistory.map(msg => ({
        role: msg.role as 'user' | 'assistant',
        content: msg.content
      }))
    ];

    try {
      const response = await this.openai.chat.completions.create({
        model: 'gpt-4o',
        messages: messages as any,
        temperature: 0.7,
        max_tokens: 150
      });

      return response.choices[0].message.content || 'Please continue.';
    } catch (error) {
      console.error('Error generating contextual AI response:', error);
      return 'Please continue.';
    }
  }

  private async generateSpeechAudio(text: string, language: string): Promise<string> {
    try {
      const voice = this.getVoiceForLanguage(language);
      
      const response = await this.openai.audio.speech.create({
        model: 'tts-1',
        voice: voice,
        input: text,
        response_format: 'mp3'
      });

      const audioBuffer = Buffer.from(await response.arrayBuffer());
      const filename = `voice_${uuidv4()}.mp3`;
      const filePath = path.join(this.audioDir, filename);
      
      await fs.writeFile(filePath, audioBuffer);
      
      return `/uploads/audio/voice-practice/${filename}`;
    } catch (error) {
      console.error('Error generating speech audio:', error);
      return '';
    }
  }

  private getVoiceForLanguage(language: string): string {
    const voiceMap: Record<string, string> = {
      'english': 'alloy',
      'spanish': 'nova',
      'french': 'shimmer',
      'german': 'echo',
      'italian': 'fable',
      'portuguese': 'onyx',
      'polish': 'alloy',
      'russian': 'echo',
      'chinese': 'nova',
      'japanese': 'shimmer',
      'korean': 'alloy',
      'arabic': 'fable'
    };

    return voiceMap[language.toLowerCase()] || 'alloy';
  }

  async getSession(sessionId: string): Promise<VoicePracticeSession | null> {
    return this.sessions.get(sessionId) || null;
  }

  async endSession(sessionId: string): Promise<void> {
    this.sessions.delete(sessionId);
    console.log(`Ended voice practice session: ${sessionId}`);
  }

  async getSessionAnalytics(sessionId: string): Promise<any> {
    const session = this.sessions.get(sessionId);
    if (!session) {
      return null;
    }

    const userMessages = session.conversationHistory.filter(msg => msg.role === 'user');
    const analyses = userMessages.map(msg => msg.analysis).filter(Boolean);

    if (analyses.length === 0) {
      return null;
    }

    const avgPronunciation = analyses.reduce((sum, a) => sum + a.pronunciation, 0) / analyses.length;
    const avgGrammar = analyses.reduce((sum, a) => sum + a.grammar, 0) / analyses.length;
    const avgVocabulary = analyses.reduce((sum, a) => sum + a.vocabulary, 0) / analyses.length;
    const avgFluency = analyses.reduce((sum, a) => sum + a.fluency, 0) / analyses.length;

    return {
      sessionId,
      duration: Date.now() - session.createdAt.getTime(),
      messageCount: userMessages.length,
      averageScores: {
        pronunciation: Math.round(avgPronunciation),
        grammar: Math.round(avgGrammar),
        vocabulary: Math.round(avgVocabulary),
        fluency: Math.round(avgFluency)
      },
      overallScore: Math.round((avgPronunciation + avgGrammar + avgVocabulary + avgFluency) / 4)
    };
  }
}

export const voicePracticeService = new VoicePracticeService();