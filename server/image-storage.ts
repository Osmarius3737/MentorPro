import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import crypto from 'crypto';

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(process.cwd(), 'uploads', 'images');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

export interface StoredImage {
  id: string;
  originalUrl: string;
  filename: string;
  filepath: string;
  mimeType: string;
  size: number;
  createdAt: Date;
}

export class ImageStorage {
  /**
   * Downloads an image from a URL and saves it locally
   */
  static async saveImageFromUrl(imageUrl: string): Promise<StoredImage> {
    try {
      console.log(`Downloading image from: ${imageUrl}`);
      
      // Fetch the image
      const response = await fetch(imageUrl);
      if (!response.ok) {
        throw new Error(`Failed to fetch image: ${response.statusText}`);
      }

      // Get image data
      const imageBuffer = await response.arrayBuffer();
      const buffer = Buffer.from(imageBuffer);
      
      // Generate unique filename
      const imageId = crypto.randomUUID();
      const contentType = response.headers.get('content-type') || 'image/png';
      const extension = this.getExtensionFromMimeType(contentType);
      const filename = `${imageId}${extension}`;
      const filepath = path.join(uploadsDir, filename);
      
      // Save image to disk
      fs.writeFileSync(filepath, buffer);
      
      const storedImage: StoredImage = {
        id: imageId,
        originalUrl: imageUrl,
        filename,
        filepath,
        mimeType: contentType,
        size: buffer.length,
        createdAt: new Date()
      };

      console.log(`Image saved successfully: ${filename} (${buffer.length} bytes)`);
      return storedImage;
      
    } catch (error: any) {
      console.error('Error saving image:', error);
      throw new Error(`Failed to save image: ${error.message}`);
    }
  }

  /**
   * Get the local URL for a stored image
   */
  static getImageUrl(filename: string): string {
    return `/uploads/images/${filename}`;
  }

  /**
   * Delete a stored image file
   */
  static deleteImage(filename: string): boolean {
    try {
      const filepath = path.join(uploadsDir, filename);
      if (fs.existsSync(filepath)) {
        fs.unlinkSync(filepath);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error deleting image:', error);
      return false;
    }
  }

  /**
   * Get file extension from MIME type
   */
  private static getExtensionFromMimeType(mimeType: string): string {
    const mimeToExt: Record<string, string> = {
      'image/jpeg': '.jpg',
      'image/jpg': '.jpg',
      'image/png': '.png',
      'image/gif': '.gif',
      'image/webp': '.webp',
      'image/bmp': '.bmp',
      'image/svg+xml': '.svg'
    };
    
    return mimeToExt[mimeType.toLowerCase()] || '.png';
  }

  /**
   * Check if an image file exists
   */
  static imageExists(filename: string): boolean {
    const filepath = path.join(uploadsDir, filename);
    return fs.existsSync(filepath);
  }
}