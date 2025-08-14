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
  imageModel?: string; // New: 'gpt-image-1' or 'dall-e-3'
  imageSize?: string;  // New: '1024x1024', '1792x1024', '1024x1792'
  imageQuality?: string; // New: 'standard' or 'high'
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
      
    } catch (error) {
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
        
        const firstPanelPrompt = `${promptStyle} style comic panel: ${panel.description}. ${theme} color scheme, educational illustration, clean and simple, suitable for language learning, high quality, comic book style, consistent character design`;
        
        // Use configured image model (default to GPT-Image 1)
        const imageModel = request.imageModel || "gpt-image-1";
        const imageSize = request.imageSize || "1024x1024";
        const imageQuality = request.imageQuality || "high";
        
        console.log(`Using ${imageModel} for first panel generation`);
        
        const imageResponse = await this.openai.images.generate({
          model: imageModel,
          prompt: firstPanelPrompt,
          n: 1,
          size: imageSize,
          quality: imageQuality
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
          modelUsed: imageModel, // Track which model was used
          lessonId: lessonId || null,
          blockId: blockId || null
        };
        
        await simpleDbStorage.saveImageRecord(imageRecord);
        
        const permanentUrl = ImageStorage.getImageUrl(storedImage.filename);
        panelImages.push(permanentUrl);
        previousImageUrl = permanentUrl;
        
        console.log(`First panel generated: ${permanentUrl}`);
        console.log(`[ComicGen] Panel 1 with ${imageModel} completed, estimated cost ~$${this.getCostEstimate(imageModel, imageSize)} USD`);
        
      } else {
        // Subsequent panels: Use ControlNet for true img2img
        if (this.replicate && previousImageUrl) {
          try {
            console.log(`Generating panel ${i + 1}/4 using ControlNet img2img`);
            
            const controlNetPrompt = `${panel.description}, ${request.comicStyle} style, ${request.comicTheme} colors, maintaining character consistency, comic book illustration`;
            
            // Use ControlNet OpenPose for character consistency
            const output = await this.replicate.run(
              "thibaud/controlnet-openpose",
              {
                input: {
                  image: previousImageUrl,
                  prompt: controlNetPrompt,
                  num_inference_steps: 20,
                  guidance_scale: 7.5,
                  seed: Math.floor(Math.random() * 1000000)
                }
              }
            );
            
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
                modelUsed: 'stable-diffusion-controlnet',
                lessonId: lessonId || null,
                blockId: blockId || null
              };
              
              await simpleDbStorage.saveImageRecord(imageRecord);
              
              const permanentUrl = ImageStorage.getImageUrl(storedImage.filename);
              panelImages.push(permanentUrl);
              previousImageUrl = permanentUrl;
              
              console.log(`Panel ${i + 1} generated via ControlNet: ${permanentUrl}`);
              console.log(`[ComicGen] Panel ${i + 1} with ControlNet completed, estimated cost ~$0.018 USD`);
            } else {
              throw new Error('No ControlNet output received');
            }
            
          } catch (controlNetError) {
            console.log(`ControlNet failed for panel ${i + 1}, falling back to OpenAI Variations: ${controlNetError.message}`);
            
            // Fallback to OpenAI Variations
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
          // No ControlNet available, use OpenAI Variations as fallback
          console.log(`Panel ${i + 1} using OpenAI Variations fallback`);
          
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
      if (!baseImageUrl) {
        throw new Error('No base image URL for variation');
      }
      
      // Read and potentially resize the base image file
      const baseImagePath = baseImageUrl.replace('/uploads/images/', '');
      const baseImageFullPath = `uploads/images/${baseImagePath}`;
      
      const fs = await import('fs');
      const sharp = await import('sharp');
      
      // Read and resize image to reduce size for API
      const originalBuffer = fs.readFileSync(baseImageFullPath);
      const resizedBuffer = await sharp.default(originalBuffer)
        .resize(512, 512, { fit: 'inside', withoutEnlargement: false })
        .jpeg({ quality: 85 })
        .toBuffer();
      
      console.log(`Original image size: ${originalBuffer.length}, Resized: ${resizedBuffer.length}`);
      
      // Create variation based on previous image
      const variationResponse = await this.openai.images.createVariation({
        image: resizedBuffer,
        n: 1,
        size: "1024x1024"
      });
      
      const temporaryUrl = variationResponse.data?.[0]?.url;
      if (!temporaryUrl) {
        throw new Error('No variation URL received');
      }
      
      // Save the variation
      const storedImage = await ImageStorage.saveImageFromUrl(temporaryUrl);
      const imageRecord: InsertStoredImage = {
        id: storedImage.id,
        originalUrl: temporaryUrl,
        filename: storedImage.filename,
        mimeType: storedImage.mimeType,
        size: storedImage.size,
        modelUsed: 'dall-e-variations', // Track fallback method
        lessonId: lessonId || null,
        blockId: blockId || null
      };
      
      await simpleDbStorage.saveImageRecord(imageRecord);
      
      return ImageStorage.getImageUrl(storedImage.filename);
      
    } catch (error) {
      console.error('Variation fallback failed:', error);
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

  private getCostEstimate(model: string, size: string): string {
    // Cost estimates based on OpenAI pricing
    if (model === 'gpt-image-1') {
      switch (size) {
        case '1024x1024': return '0.035';
        case '1792x1024':
        case '1024x1792': return '0.055';
        default: return '0.035';
      }
    } else if (model === 'dall-e-3') {
      switch (size) {
        case '1024x1024': return '0.040';
        case '1792x1024':
        case '1024x1792': return '0.080';
        default: return '0.040';
      }
    }
    return '0.035';
  }
}