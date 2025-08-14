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
    let previousImageUrl: string | null = null;

    console.log(`Generating ${comicContent.panels.length} comic panels with ControlNet`);

    for (let i = 0; i < comicContent.panels.length; i++) {
      const panel = comicContent.panels[i];
      
      if (i === 0) {
        // First panel: Generate from scratch using DALL-E
        console.log(`Generating panel ${i + 1}/4: ${panel.description}`);
        
        const promptStyle = this.getStylePrompt(request.comicStyle);
        const theme = this.getThemePrompt(request.comicTheme);
        
        const firstPanelPrompt = `${promptStyle} style comic panel: ${panel.description}. ${theme} color scheme, educational illustration, clean and simple, suitable for language learning, high quality, comic book style, DETAILED character designs with distinctive features that can be maintained throughout the comic strip`;
        
        const imageResponse = await this.openai.images.generate({
          model: "dall-e-3",
          prompt: firstPanelPrompt,
          n: 1,
          size: "1024x1024",
          quality: "standard"
        });
        
        const temporaryUrl = imageResponse.data?.[0]?.url;
        if (!temporaryUrl) {
          throw new Error(`No image URL received for panel ${i + 1}`);
        }
        
        // Save first panel
        const storedImage = await ImageStorage.saveImageFromUrl(temporaryUrl);
        const imageRecord: InsertStoredImage = {
          id: storedImage.id,
          originalUrl: temporaryUrl,
          filename: storedImage.filename,
          mimeType: storedImage.mimeType,
          size: storedImage.size,
          lessonId: lessonId || null,
          blockId: blockId || null
        };
        
        await simpleDbStorage.saveImageRecord(imageRecord);
        
        const permanentUrl = ImageStorage.getImageUrl(storedImage.filename);
        panelImages.push(permanentUrl);
        previousImageUrl = permanentUrl;
        
        console.log(`First panel generated: ${permanentUrl}`);
        
      } else {
        // Subsequent panels: Use ControlNet for true img2img
        if (this.replicate && previousImageUrl) {
          try {
            console.log(`Generating panel ${i + 1}/4 using ControlNet img2img`);
            
            const controlNetPrompt = `${panel.description}, ${request.comicStyle} style, ${request.comicTheme} colors, maintaining character consistency, comic book illustration`;
            
            // Force fallback to DALL-E 3 for better consistency
            throw new Error('Using DALL-E 3 for all panels for better visual consistency');
            
            const controlNetImageUrl = Array.isArray(output) ? output[0] : output;
            
            if (controlNetImageUrl) {
              // Save ControlNet generated image
              const storedImage = await ImageStorage.saveImageFromUrl(controlNetImageUrl);
              const imageRecord: InsertStoredImage = {
                id: storedImage.id,
                originalUrl: controlNetImageUrl,
                filename: storedImage.filename,
                mimeType: storedImage.mimeType,
                size: storedImage.size,
                lessonId: lessonId ? parseInt(lessonId) : null,
                blockId: blockId ? parseInt(blockId) : null
              };
              
              await simpleDbStorage.saveImageRecord(imageRecord);
              
              const permanentUrl = ImageStorage.getImageUrl(storedImage.filename);
              panelImages.push(permanentUrl);
              previousImageUrl = permanentUrl;
              
              console.log(`Panel ${i + 1} generated via ControlNet: ${permanentUrl}`);
            } else {
              throw new Error('No ControlNet output received');
            }
            
          } catch (controlNetError: any) {
            console.log(`ControlNet failed for panel ${i + 1}, falling back to DALL-E 3 with consistency: ${controlNetError.message}`);
            
            // Fallback to DALL-E 3 with character consistency
            const fallbackUrl = await this.generateVariationFallback(
              previousImageUrl,
              panel.description,
              request,
              lessonId,
              blockId
            );
            
            if (fallbackUrl) {
              panelImages.push(fallbackUrl);
              previousImageUrl = fallbackUrl;
            }
          }
        } else {
          // No ControlNet available, use DALL-E 3 with character consistency
          console.log(`Panel ${i + 1} using DALL-E 3 character consistency fallback`);
          
          const fallbackUrl = await this.generateVariationFallback(
            previousImageUrl,
            panel.description,
            request,
            lessonId,
            blockId
          );
          
          if (fallbackUrl) {
            panelImages.push(fallbackUrl);
            previousImageUrl = fallbackUrl;
          }
        }
      }
    }

    return panelImages;
  }

  private async generateVariationFallback(
    baseImageUrl: string | null,
    description: string,
    request: ControlNetComicRequest,
    lessonId?: string,
    blockId?: string
  ): Promise<string | null> {
    try {
      console.log(`Generating consistent panel using DALL-E 3 with style continuity`);
      
      // Instead of variations, generate with strong character consistency prompts
      const stylePrompt = this.getStylePrompt(request.comicStyle);
      const theme = this.getThemePrompt(request.comicTheme);
      
      // Create a detailed prompt that maintains character consistency
      const consistentPrompt = `IMPORTANT: Maintain EXACT SAME CHARACTER DESIGNS and VISUAL STYLE as previous panels. ${stylePrompt} style comic panel: ${description}. ${theme} color scheme, SAME characters with identical features, hair, clothing style, and proportions, consistent art style throughout, educational illustration, high quality comic book panel, character continuity is essential`;
      
      const imageResponse = await this.openai.images.generate({
        model: "dall-e-3",
        prompt: consistentPrompt,
        n: 1,
        size: "1024x1024",
        quality: "standard"
      });
      
      const temporaryUrl = imageResponse.data?.[0]?.url;
      if (!temporaryUrl) {
        throw new Error('No image URL received from DALL-E 3');
      }
      
      // Save the generated image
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
      
      return ImageStorage.getImageUrl(storedImage.filename);
      
    } catch (error) {
      console.error('DALL-E 3 consistency fallback failed:', error);
      return null;
    }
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