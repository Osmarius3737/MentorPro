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