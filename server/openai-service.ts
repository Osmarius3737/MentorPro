import { OpenAI } from 'openai';

// Create a singleton OpenAI client to be used throughout the application
class OpenAIService {
  private static instance: OpenAIService;
  private client!: OpenAI;
  private initialized: boolean = false;

  private constructor() {
    // Initialize client with API key
    if (!process.env.OPENAI_API_KEY) {
      console.warn('OPENAI_API_KEY is not set. OpenAI features will not work.');
      this.initialized = false;
    } else {
      this.client = new OpenAI({
        apiKey: process.env.OPENAI_API_KEY,
      });
      this.initialized = true;
    }
  }

  // Get the singleton instance
  public static getInstance(): OpenAIService {
    if (!OpenAIService.instance) {
      OpenAIService.instance = new OpenAIService();
    }
    return OpenAIService.instance;
  }

  // Check if service is initialized with valid API key
  public isInitialized(): boolean {
    return this.initialized;
  }

  // Generate content using OpenAI's API
  public async generateContent(
    prompt: string,
    systemPrompt: string,
    isJsonResponse: boolean = false,
    model: string = 'gpt-4o'  // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
  ): Promise<string> {
    if (!this.initialized) {
      throw new Error('OpenAI service is not initialized. Check your API key.');
    }

    try {
      // Prepare request parameters
      const requestParams: any = {
        model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: prompt }
        ],
        temperature: 0.7,
        max_tokens: 2000,
      };

      // Add response format for JSON responses
      if (isJsonResponse) {
        requestParams.response_format = { type: 'json_object' };
      }

      // Make API call
      const completion = await this.client.chat.completions.create(requestParams);
      
      // Return the content from the response
      return completion.choices[0].message.content || '';
    } catch (error) {
      console.error('Error calling OpenAI API:', error);
      throw error;
    }
  }
  
  // Study companion chatbot
  public async chatWithStudyCompanion(
    userMessage: string,
    chatHistory: { role: 'user' | 'assistant' | 'system', content: string }[],
    courseContext?: string,
    lessonContext?: string
  ): Promise<string> {
    if (!this.initialized) {
      throw new Error('OpenAI service is not initialized. Check your API key.');
    }

    try {
      // Construct the system message with context if available
      let systemMessage = `You are an AI study companion that helps students learn and understand course material.
Your goal is to be helpful, educational, and supportive. Answer questions clearly and concisely.
Provide examples when possible and encourage deeper understanding rather than just memorization.`;

      if (courseContext || lessonContext) {
        systemMessage += `\n\nYou have access to the following context to help answer questions:`;
        if (courseContext) systemMessage += `\n- Course: ${courseContext}`;
        if (lessonContext) systemMessage += `\n- Current lesson: ${lessonContext}`;
      }

      // Combine the chat history with the new message
      const messages = [
        { role: 'system' as const, content: systemMessage },
        ...chatHistory,
        { role: 'user' as const, content: userMessage }
      ];

      // Make API call
      const completion = await this.client.chat.completions.create({
        model: 'gpt-4o',  // the newest OpenAI model is "gpt-4o" which was released May 13, 2024
        messages,
        temperature: 0.7,
        max_tokens: 1500,
      });
      
      return completion.choices[0].message.content || '';
    } catch (error) {
      console.error('Error with study companion chat:', error);
      throw error;
    }
  }

  // Generate an image using DALL-E
  public async generateImage(
    prompt: string,
    size: '256x256' | '512x512' | '1024x1024' = '512x512',
    quality: 'standard' | 'hd' = 'standard'
  ): Promise<string> {
    if (!this.initialized) {
      throw new Error('OpenAI service is not initialized. Check your API key.');
    }

    try {
      const response = await this.client.images.generate({
        model: 'dall-e-2',
        prompt,
        n: 1,
        size,
        quality,
      });

      return response.data?.[0]?.url || '';
    } catch (error) {
      console.error('Error generating image with OpenAI:', error);
      throw error;
    }
  }
}

// Export the service
export default OpenAIService.getInstance();