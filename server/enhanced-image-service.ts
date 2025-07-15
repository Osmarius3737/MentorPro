import { ImageStorage } from './image-storage';
import { simpleDbStorage } from './db-storage-simple';
import type { InsertStoredImage } from '../shared/schema-simple';
import OpenAI from 'openai';

export class EnhancedImageService {
  private openai: OpenAI;

  constructor() {
    this.openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }

  /**
   * Generate and save a comic panel image permanently
   */
  async generateAndSaveComicImage(
    prompt: string, 
    style: string, 
    theme: string,
    lessonId?: number,
    blockId?: string
  ): Promise<string> {
    try {
      console.log(`Generating comic image: ${prompt}`);
      
      // Generate image with DALL-E
      const imagePrompt = `${style} style comic panel: ${prompt}. ${theme} color scheme, educational illustration, clean and simple, suitable for language learning, high quality`;
      
      const imageResponse = await this.openai.images.generate({
        model: "dall-e-3",
        prompt: imagePrompt,
        n: 1,
        size: "1024x1024",
        quality: "standard"
      });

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
    seed?: number
  ): Promise<string[]> {
    try {
      console.log(`Generating ${sceneDescriptions.length} comic panels with coherent style`);
      
      // Generate all panels in parallel for much faster generation
      // OpenAI Variations API is too slow (3-4 minutes per panel)
      // Using enhanced prompts with character consistency for better performance
      
      const panelPromises = sceneDescriptions.map(async (sceneDescription, i) => {
        console.log(`Generating panel ${i + 1}/${sceneDescriptions.length}: ${sceneDescription}`);
        
        let panelPrompt: string;
        if (i === 0) {
          // First panel: Establish characters and setting
          panelPrompt = `${promptStyle} style comic panel: ${sceneDescription}. ${theme} color scheme, educational illustration, clean and simple, suitable for language learning, high quality, comic book style, first panel of a comic strip, establish main characters and setting for the story`;
        } else {
          // Subsequent panels: Maintain character consistency
          panelPrompt = `${promptStyle} style comic panel: ${sceneDescription}. ${theme} color scheme, educational illustration, clean and simple, suitable for language learning, high quality, comic book style, panel ${i + 1} of ${sceneDescriptions.length}, SAME CHARACTERS as previous panels, consistent art style, sequential comic narrative, continue the same story with identical character designs and consistent artistic style throughout the comic series`;
        }
        
        const imageResponse = await this.openai.images.generate({
          model: "dall-e-3",
          prompt: panelPrompt,
          n: 1,
          size: "1024x1024",
          quality: "standard"
        });
        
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
          lessonId: lessonId || null,
          blockId: blockId || null
        };
        
        await simpleDbStorage.saveImageRecord(imageRecord);
        
        const permanentUrl = ImageStorage.getImageUrl(storedImage.filename);
        console.log(`Panel ${i + 1} generated: ${permanentUrl}`);
        
        return { index: i, url: permanentUrl };
      });
      
      // Wait for all panels to complete and sort by index
      const completedPanels = await Promise.all(panelPromises);
      completedPanels.sort((a, b) => a.index - b.index);
      
      // Extract URLs in correct order
      const panelImages = completedPanels.map(panel => panel.url);
      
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
}

export const enhancedImageService = new EnhancedImageService();