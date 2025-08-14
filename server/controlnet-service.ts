import { ImageStorage } from './image-storage.js';
import { simpleDbStorage } from './db-storage-simple.js';
import { InsertStoredImage } from '../shared/schema-simple.js';
import { v4 as uuidv4 } from 'uuid';
import Replicate from 'replicate';

export interface ControlNetComicRequest {
  topic: string;
  difficulty: string;
  language: string;
  comicStyle: string;
  comicLayout: string;
  comicTheme: string;
  comicInteractionMode: string;
  comicEducationalFocus: string;
  lessonId?: string;
  blockId?: string;
}

export interface ComicPanel {
  description: string;
  dialogue: string;
  translation?: string;
  keyWords: string[];
  interactionHint: string;
}

export interface ComicContent {
  scenario: string;
  learningObjectives: string;
  keyWords: string[];
  panels: ComicPanel[];
}

export class ControlNetService {
  private replicate: any;
  private openai: any;

  constructor(openai: any) {
    this.openai = openai;
    // Initialize Replicate for ControlNet
    if (process.env.REPLICATE_API_TOKEN) {
      this.replicate = new Replicate({
        auth: process.env.REPLICATE_API_TOKEN,
      });
    }
  }

  async generateCoherentComic(request: ControlNetComicRequest): Promise<any> {
    try {
      console.log('Generating coherent comic using ControlNet pipeline');
      
      // First, generate the comic scenario and dialogue
      const comicContent = await this.generateComicContent(request);
      
      // Generate images with ControlNet for true img2img continuity
      const panelImages = await this.generateControlNetImages(
        comicContent,
        request,
        request.lessonId,
        request.blockId
      );
      
      return {
        ...comicContent,
        images: panelImages,
        style: request.comicStyle,
        layout: request.comicLayout,
        theme: request.comicTheme,
        interactionMode: request.comicInteractionMode,
        educationalFocus: request.comicEducationalFocus
      };
      
    } catch (error: any) {
      console.error('Error generating coherent comic:', error);
      throw new Error(`Comic generation failed: ${error.message}`);
    }
  }

  private async generateComicContent(request: ControlNetComicRequest): Promise<ComicContent> {
    const panelCount = this.getPanelCount(request.comicLayout);
    
    const prompt = `Create a ${panelCount}-panel comic strip for ${request.language} language learning.
    
    Topic: ${request.topic}
    Difficulty: ${request.difficulty}
    Style: ${request.comicStyle}
    Theme: ${request.comicTheme}
    Educational Focus: ${request.comicEducationalFocus}
    Interaction Mode: ${request.comicInteractionMode}
    
    Generate a JSON response with:
    - scenario: Brief description of the comic's educational scenario
    - learningObjectives: What students will learn
    - keyWords: Array of key vocabulary words
    - panels: Array of ${panelCount} panels, each with:
      - description: Visual description for image generation
      - dialogue: Character dialogue in ${request.language}
      - keyWords: Important words in this panel
      - interactionHint: Educational interaction suggestion
    
    Focus on comprehensible input methodology and visual storytelling.
    
    Respond only with valid JSON, no markdown.`;

    const response = await this.openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      response_format: { type: 'json_object' }
    });

    const content = response.choices[0].message.content;
    return JSON.parse(content);
  }

  private async generateControlNetImages(
    comicContent: ComicContent,
    request: ControlNetComicRequest,
    lessonId?: string,
    blockId?: string
  ): Promise<string[]> {
    const panelImages: string[] = [];

    console.log(`Generating ${comicContent.panels.length} comic panels with consistent characters`);

    // First, define the characters once for the entire comic
    const characterDefinition = await this.generateCharacterDefinition(comicContent, request);
    console.log(`Character definition created: ${characterDefinition}`);

    // Generate all panels using the same character definition
    for (let i = 0; i < comicContent.panels.length; i++) {
      const panel = comicContent.panels[i];
      
      console.log(`Generating panel ${i + 1}/${comicContent.panels.length}: ${panel.description}`);
      
      const promptStyle = this.getStylePrompt(request.comicStyle);
      const theme = this.getThemePrompt(request.comicTheme);
      
      // Use the same character definition for all panels
      const panelPrompt = `${promptStyle} style comic panel ${i + 1}: ${panel.description}. Characters: ${characterDefinition}. ${theme} color scheme, educational illustration, clean and simple, suitable for language learning, high quality, comic book style, maintain EXACT SAME character designs throughout`;
      
      const imageResponse = await this.openai.images.generate({
        model: "dall-e-3",
        prompt: panelPrompt,
        n: 1,
        size: "1024x1024",
        quality: "standard"
      });
      
      const temporaryUrl = imageResponse.data?.[0]?.url;
      if (!temporaryUrl) {
        throw new Error(`No image URL received for panel ${i + 1}`);
      }
      
      // Save panel
      const storedImage = await ImageStorage.saveImageFromUrl(temporaryUrl);
      const imageRecord: InsertStoredImage = {
        id: storedImage.id,
        originalUrl: temporaryUrl,
        filename: storedImage.filename,
        mimeType: storedImage.mimeType,
        size: storedImage.size,
        lessonId: lessonId ? parseInt(lessonId) : null,
        blockId: blockId ? parseInt(blockId) : null
      };
      
      await simpleDbStorage.saveImageRecord(imageRecord);
      
      const permanentUrl = ImageStorage.getImageUrl(storedImage.filename);
      panelImages.push(permanentUrl);
      
      console.log(`Panel ${i + 1} generated: ${permanentUrl}`);
      
      // Add delay between panels to avoid rate limiting
      if (i < comicContent.panels.length - 1) {
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }

    return panelImages;
  }

  private async generateCharacterDefinition(
    comicContent: ComicContent,
    request: ControlNetComicRequest
  ): Promise<string> {
    const prompt = `Based on this comic scenario: "${comicContent.scenario}" and these panels: ${JSON.stringify(comicContent.panels.map(p => p.description))}, create a detailed character description for consistent comic characters. Include:
    
    1. Main character appearance (hair color, clothing, age, distinctive features)
    2. Secondary character appearances if any
    3. Art style details (${request.comicStyle} style)
    4. Visual consistency requirements
    
    Keep it concise but detailed enough for visual consistency across all panels. Focus on distinctive features that make characters recognizable.`;

    const response = await this.openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.3,
      max_tokens: 300
    });

    return response.choices[0].message.content || "Generic cartoon characters with consistent appearance";
  }

  // This method is no longer needed with the new character-based approach
  private async generateVariationFallback(
    baseImageUrl: string | null,
    description: string,
    request: ControlNetComicRequest,
    lessonId?: string,
    blockId?: string
  ): Promise<string | null> {
    // This fallback is deprecated - we now use character-based generation
    console.log('Fallback method called - this should not happen with new character-based generation');
    return null;
  }

  private getPanelCount(layout: string): number {
    switch (layout) {
      case '2x2': return 4;
      case '4-horizontal': return 4;
      case '3-panel': return 3;
      case '6-panel': return 6;
      default: return 4;
    }
  }

  private getStylePrompt(style: string): string {
    switch (style) {
      case 'cartoon': return 'Cartoon style, bright colors, simple shapes';
      case 'manga': return 'Manga style, black and white with screentones';
      case 'realistic': return 'Realistic illustration style';
      case 'minimalist': return 'Minimalist, clean lines, simple design';
      case 'pixel-art': return 'Pixel art style, retro gaming aesthetic';
      case 'watercolor': return 'Watercolor painting style, soft colors';
      default: return 'Cartoon style, bright colors';
    }
  }

  private getThemePrompt(theme: string): string {
    switch (theme) {
      case 'colorful': return 'Vibrant, colorful';
      case 'monochrome': return 'Black and white, monochrome';
      case 'sepia': return 'Sepia tones, vintage';
      case 'neon': return 'Neon colors, cyberpunk';
      case 'pastel': return 'Soft pastel colors';
      case 'dark': return 'Dark theme, muted colors';
      default: return 'Colorful';
    }
  }
}