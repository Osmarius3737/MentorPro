import { ImageStorage } from './image-storage';
import { simpleDbStorage } from './db-storage-simple';
import type { InsertStoredImage } from '../shared/schema-simple';
import OpenAI from 'openai';
import { ControlNetService } from './controlnet-service.js';

export class EnhancedImageService {
  private openai: OpenAI;
  private controlNetService: ControlNetService;

  constructor() {
    this.openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    this.controlNetService = new ControlNetService(this.openai);
  }

  /**
   * Generate and save a comic panel image permanently
   */
  async generateAndSaveComicImage(
    prompt: string, 
    style: string, 
    theme: string,
    lessonId?: number,
    blockId?: string,
    imageModel: string = 'gpt-image-1',
    imageSize: string = '1024x1024', 
    imageQuality: string = 'medium'
  ): Promise<string> {
    try {
      console.log(`Generating comic image: ${prompt}`);
      
      // Generate image with DALL-E
      const imagePrompt = `${style} style comic panel: ${prompt}. ${theme} color scheme, educational illustration, clean and simple, suitable for language learning, high quality`;
      
      console.log(`Using ${imageModel} with ${imageSize} size and ${imageQuality} quality`);
      
      let imageResponse;
      try {
        imageResponse = await this.openai.images.generate({
          model: imageModel as any,
          prompt: imagePrompt,
          n: 1,
          size: imageSize as any,
          quality: imageQuality as any
        });
      } catch (modelError: any) {
        if (modelError.message?.includes('gpt-image-1') || modelError.message?.includes('organization must be verified')) {
          console.log('GPT-Image 1 not available, falling back to DALL-E 3');
          imageResponse = await this.openai.images.generate({
            model: 'dall-e-3',
            prompt: imagePrompt,
            n: 1,
            size: imageSize === '1792x1024' ? '1792x1024' : imageSize === '1024x1792' ? '1024x1792' : '1024x1024',
            quality: imageQuality === 'low' ? 'standard' : imageQuality === 'medium' ? 'standard' : 'hd'
          });
        } else {
          throw modelError;
        }
      }

      const temporaryUrl = imageResponse.data?.[0]?.url;
      if (!temporaryUrl) {
        throw new Error('No image URL received from DALL-E');
      }

      console.log(`DALL-E generated temporary URL: ${temporaryUrl}`);

      // Download and save the image permanently
      const storedImage = await ImageStorage.saveImageFromUrl(temporaryUrl);
      
      // Save image record to database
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
      
      // Return the permanent local URL
      const permanentUrl = ImageStorage.getImageUrl(storedImage.filename);
      console.log(`Image saved permanently: ${permanentUrl}`);
      
      return permanentUrl;

    } catch (error: any) {
      console.error('Error generating and saving comic image:', error);
      throw new Error(`Failed to generate image: ${error.message}`);
    }
  }

  /**
   * Generate coherent comic panels using img2img pipeline
   * First panel: txt2img, subsequent panels: img2img based on previous panel
   */
  async generateComicPanels(
    promptStyle: string,
    sceneDescriptions: string[],
    theme: string,
    lessonId?: number,
    blockId?: string,
    strength: number = 0.4,
    seed?: number,
    imageModel: string = 'gpt-image-1',
    imageSize: string = '1024x1024',
    imageQuality: string = 'medium'
  ): Promise<string[]> {
    try {
      console.log(`Generating ${sceneDescriptions.length} comic panels with coherent style`);
      
      const panelImages: string[] = [];
      let baseImageUrl: string | null = null;
      
      for (let i = 0; i < sceneDescriptions.length; i++) {
        const sceneDescription = sceneDescriptions[i];
        const isFirstPanel = i === 0;
        
        console.log(`Generating panel ${i + 1}/${sceneDescriptions.length}: ${sceneDescription}`);
        
        if (isFirstPanel) {
          // First panel: Generate from scratch (txt2img)
          const firstPanelPrompt = `${promptStyle} style comic panel: ${sceneDescription}. ${theme} color scheme, educational illustration, clean and simple, suitable for language learning, high quality, comic book style, consistent character design`;
          
          console.log(`Using ${imageModel} with ${imageSize} size and ${imageQuality} quality for first panel`);
          
          let imageResponse;
          try {
            imageResponse = await this.openai.images.generate({
              model: imageModel as any,
              prompt: firstPanelPrompt,
              n: 1,
              size: imageSize as any,
              quality: imageQuality as any
            });
          } catch (modelError: any) {
            if (modelError.message?.includes('gpt-image-1') || modelError.message?.includes('organization must be verified')) {
              console.log('GPT-Image 1 not available, falling back to DALL-E 3');
              imageResponse = await this.openai.images.generate({
                model: 'dall-e-3',
                prompt: firstPanelPrompt,
                n: 1,
                size: imageSize === '1792x1024' ? '1792x1024' : imageSize === '1024x1792' ? '1024x1792' : '1024x1024',
                quality: imageQuality === 'low' ? 'standard' : imageQuality === 'medium' ? 'standard' : 'hd'
              });
            } else {
              throw modelError;
            }
          }
          
          const temporaryUrl = imageResponse.data?.[0]?.url;
          if (!temporaryUrl) {
            throw new Error('No image URL received from DALL-E for first panel');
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
          baseImageUrl = permanentUrl;
          
          console.log(`First panel generated: ${permanentUrl}`);
          
        } else {
          // Subsequent panels: Use img2img based on previous panel
          // Since DALL-E doesn't support img2img, we'll use variations API
          // This creates a new image based on the previous one
          
          try {
            // Try to use variations API first (true img2img approach)
            const baseImagePath = baseImageUrl?.replace('/uploads/images/', '');
            const baseImageFullPath = `uploads/images/${baseImagePath}`;
            
            // Read the base image file
            const fs = await import('fs');
            const baseImageBuffer = fs.readFileSync(baseImageFullPath);
            
            // Create variation based on previous image
            const variationResponse = await this.openai.images.createVariation({
              image: baseImageBuffer as any,
              n: 1,
              size: "1024x1024"
            });
            
            const temporaryUrl = variationResponse.data?.[0]?.url;
            if (!temporaryUrl) {
              throw new Error('No variation URL received');
            }
            
            console.log(`Generated variation for panel ${i + 1} based on previous image`);
            
            // Save the variation
            const storedImage = await ImageStorage.saveImageFromUrl(temporaryUrl);
            const imageRecord: InsertStoredImage = {
              id: storedImage.id,
              originalUrl: temporaryUrl,
              filename: storedImage.filename,
              mimeType: storedImage.mimeType,
              size: storedImage.size,
              modelUsed: 'dalle-variation', // Track that this was made via DALL-E variation API
              lessonId: lessonId || null,
              blockId: blockId || null
            };
            
            await simpleDbStorage.saveImageRecord(imageRecord);
            
            const permanentUrl = ImageStorage.getImageUrl(storedImage.filename);
            panelImages.push(permanentUrl);
            baseImageUrl = permanentUrl;
            
            console.log(`Panel ${i + 1} generated via variation: ${permanentUrl}`);
            
          } catch (variationError: any) {
            console.log(`Variation failed for panel ${i + 1}, falling back to enhanced prompt: ${variationError.message}`);
            
            // Fallback: Enhanced prompt with explicit continuity instructions
            const continuationPrompt = `${promptStyle} style comic panel: ${sceneDescription}. ${theme} color scheme, educational illustration, clean and simple, suitable for language learning, high quality, comic book style, consistent character design, same art style as previous panel, sequential comic narrative, continue the same story with same characters and setting`;
            
            let imageResponse;
            try {
              imageResponse = await this.openai.images.generate({
                model: imageModel as any,
                prompt: continuationPrompt,
                n: 1,
                size: imageSize as any,
                quality: imageQuality as any
              });
            } catch (modelError: any) {
              if (modelError.message?.includes('gpt-image-1') || modelError.message?.includes('organization must be verified')) {
                console.log('GPT-Image 1 not available, falling back to DALL-E 3');
                imageResponse = await this.openai.images.generate({
                  model: 'dall-e-3',
                  prompt: continuationPrompt,
                  n: 1,
                  size: imageSize === '1792x1024' ? '1792x1024' : imageSize === '1024x1792' ? '1024x1792' : '1024x1024',
                  quality: imageQuality === 'low' ? 'standard' : imageQuality === 'medium' ? 'standard' : 'hd'
                });
              } else {
                throw modelError;
              }
            }
            
            const temporaryUrl = imageResponse.data?.[0]?.url;
            if (!temporaryUrl) {
              throw new Error(`No image URL received from DALL-E for panel ${i + 1}`);
            }
            
            // Save panel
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
            baseImageUrl = permanentUrl;
            
            console.log(`Panel ${i + 1} generated via enhanced prompt: ${permanentUrl}`);
          }
        }
      }
      
      console.log(`Generated ${panelImages.length} coherent comic panels`);
      return panelImages;
      
    } catch (error: any) {
      console.error('Error generating comic panels:', error);
      console.error('Error details:', {
        message: error.message,
        stack: error.stack,
        promptStyle,
        sceneDescriptions,
        theme
      });
      throw new Error(`Failed to generate comic panels: ${error.message}`);
    }
  }

  /**
   * Regenerate an existing comic image
   */
  async regenerateComicImage(
    prompt: string,
    style: string,
    theme: string,
    oldImageUrl?: string,
    lessonId?: number,
    blockId?: string
  ): Promise<string> {
    try {
      // If there's an old image, try to clean it up
      if (oldImageUrl && oldImageUrl.startsWith('/uploads/images/')) {
        const filename = oldImageUrl.split('/').pop();
        if (filename) {
          ImageStorage.deleteImage(filename);
          // Note: We could also delete from database, but keeping for history might be useful
        }
      }

      // Generate new image
      return await this.generateAndSaveComicImage(prompt, style, theme, lessonId, blockId);
      
    } catch (error: any) {
      console.error('Error regenerating comic image:', error);
      throw new Error(`Failed to regenerate image: ${error.message}`);
    }
  }

  /**
   * Get permanent URL for a stored image
   */
  getImageUrl(filename: string): string {
    return ImageStorage.getImageUrl(filename);
  }

  /**
   * Check if an image exists
   */
  imageExists(filename: string): boolean {
    return ImageStorage.imageExists(filename);
  }

  /**
   * Generate coherent comic panels with ControlNet for true img2img continuity
   */
  async generateCoherentComicPanels(
    topic: string,
    difficulty: string,
    language: string,
    style: string,
    layout: string,
    theme: string,
    interactionMode: string,
    educationalFocus: string,
    lessonId?: string,
    blockId?: string
  ): Promise<any> {
    // Use ControlNet service for true img2img comic generation
    return await this.controlNetService.generateCoherentComic({
      topic,
      difficulty,
      language,
      comicStyle: style,
      comicLayout: layout,
      comicTheme: theme,
      comicInteractionMode: interactionMode,
      comicEducationalFocus: educationalFocus,
      lessonId,
      blockId
    });
  }
}

export const enhancedImageService = new EnhancedImageService();