import { Request, Response } from 'express';
const storage = new (class {
  async updateUserCredits(id: string, credits: number) {
    // For demo purposes, we'll simulate this operation
    console.log(`Updated user ${id} credits to ${credits}`);
    return { id, credits };
  }
  
  async logCreditTransaction(transaction: any) {
    console.log('Credit transaction logged:', transaction);
  }
  
  async getUserCreditTransactions(userId: string, limit?: number) {
    // Return empty array for demo
    return [];
  }
})();
import { creditTransactions } from '../shared/schema';

// Credit cost calculations based on the provided formula
// Cost in credits = (tokens/1000) * 2 * model_cost * 1000 * 5 (USD to AI coins to Mentor coins conversion)

export interface CreditCost {
  operationType: 'flashcard' | 'quiz' | 'text' | 'lesson';
  aiModel: 'gpt-3.5-turbo' | 'gpt-4-turbo' | 'gpt-4';
  tokensUsed: number;
  creditsCost: number;
}

// Model costs per 1000 tokens in USD
const MODEL_COSTS = {
  'gpt-3.5-turbo': 0.0035,
  'gpt-4-turbo': 0.04,
  'gpt-4': 0.09
};

// Estimated token usage for different operations
const OPERATION_TOKENS = {
  'flashcard': 50,
  'quiz': 200,
  'text': 500,
  'lesson': 1250
};

export class CreditSystem {
  
  /**
   * Calculate credit cost for an AI operation
   */
  static calculateCreditCost(
    operationType: keyof typeof OPERATION_TOKENS,
    aiModel: keyof typeof MODEL_COSTS,
    tokensUsed?: number
  ): number {
    const tokens = tokensUsed || OPERATION_TOKENS[operationType];
    const modelCost = MODEL_COSTS[aiModel];
    
    // Formula: (tokens/1000) * 2 * model_cost * 1000 * 5
    // 2x margin, 1000 AI coins per USD, 5 Mentor coins per AI coin
    const creditCost = Math.ceil((tokens / 1000) * 2 * modelCost * 1000 * 5);
    
    return creditCost;
  }

  /**
   * Check if user has sufficient credits
   */
  static async hasEnoughCredits(
    userId: string,
    operationType: keyof typeof OPERATION_TOKENS,
    aiModel: keyof typeof MODEL_COSTS,
    tokensUsed?: number
  ): Promise<{ hasEnough: boolean; required: number; available: number }> {
    const user = await storage.getUser(userId);
    if (!user) {
      throw new Error('User not found');
    }

    const required = this.calculateCreditCost(operationType, aiModel, tokensUsed);
    const available = user.credits || 0;

    return {
      hasEnough: available >= required,
      required,
      available
    };
  }

  /**
   * Deduct credits and log transaction
   */
  static async deductCredits(
    userId: string,
    operationType: keyof typeof OPERATION_TOKENS,
    aiModel: keyof typeof MODEL_COSTS,
    tokensUsed: number,
    contentGenerated: any,
    description?: string
  ): Promise<void> {
    const creditCost = this.calculateCreditCost(operationType, aiModel, tokensUsed);
    
    // Check if user has enough credits
    const creditCheck = await this.hasEnoughCredits(userId, operationType, aiModel, tokensUsed);
    if (!creditCheck.hasEnough) {
      throw new Error(`Insufficient credits. Required: ${creditCheck.required}, Available: ${creditCheck.available}`);
    }

    // Deduct credits from user
    const user = await storage.getUser(userId);
    if (!user) {
      throw new Error('User not found');
    }

    const newCreditBalance = user.credits - creditCost;
    await storage.updateUserCredits(userId, newCreditBalance);

    // Log the transaction
    await storage.logCreditTransaction({
      userId,
      operationType,
      aiModel,
      tokensUsed,
      creditsCost: creditCost,
      contentGenerated,
      description: description || `Generated ${operationType} using ${aiModel}`
    });
  }

  /**
   * Add credits to user account (for purchases)
   */
  static async addCredits(
    userId: string,
    creditsToAdd: number,
    source: string = 'purchase'
  ): Promise<void> {
    const user = await storage.getUser(userId);
    if (!user) {
      throw new Error('User not found');
    }

    const newCreditBalance = user.credits + creditsToAdd;
    await storage.updateUserCredits(userId, newCreditBalance);

    // Log the credit addition
    await storage.logCreditTransaction({
      userId,
      operationType: 'credit_purchase' as any,
      aiModel: 'none' as any,
      tokensUsed: 0,
      creditsCost: -creditsToAdd, // Negative for credits added
      contentGenerated: null,
      description: `Credits added: ${creditsToAdd} (${source})`
    });
  }

  /**
   * Get user's credit balance and recent transactions
   */
  static async getUserCreditInfo(userId: string): Promise<{
    balance: number;
    recentTransactions: any[];
  }> {
    const user = await storage.getUser(userId);
    if (!user) {
      throw new Error('User not found');
    }

    const transactions = await storage.getUserCreditTransactions(userId, 10);
    
    return {
      balance: user.credits || 0,
      recentTransactions: transactions
    };
  }

  /**
   * Get cost estimate for operation
   */
  static getCostEstimate(
    operationType: keyof typeof OPERATION_TOKENS,
    aiModel: keyof typeof MODEL_COSTS
  ): {
    operationType: string;
    aiModel: string;
    estimatedTokens: number;
    creditCost: number;
    qualityLevel: string;
  } {
    const creditCost = this.calculateCreditCost(operationType, aiModel);
    const qualityLevels = {
      'gpt-3.5-turbo': 'Basic Quality',
      'gpt-4-turbo': 'High Quality',
      'gpt-4': 'Premium Quality'
    };

    return {
      operationType,
      aiModel,
      estimatedTokens: OPERATION_TOKENS[operationType],
      creditCost,
      qualityLevel: qualityLevels[aiModel]
    };
  }
}

// API endpoints
export async function getUserCredits(req: Request, res: Response) {
  try {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    const creditInfo = await CreditSystem.getUserCreditInfo(req.user.id);
    res.json(creditInfo);
  } catch (error: any) {
    console.error('Error fetching user credits:', error);
    res.status(500).json({ error: error.message });
  }
}

export async function getCostEstimates(req: Request, res: Response) {
  try {
    const estimates = {
      flashcard: {
        basic: CreditSystem.getCostEstimate('flashcard', 'gpt-3.5-turbo'),
        high: CreditSystem.getCostEstimate('flashcard', 'gpt-4-turbo'),
        premium: CreditSystem.getCostEstimate('flashcard', 'gpt-4')
      },
      quiz: {
        basic: CreditSystem.getCostEstimate('quiz', 'gpt-3.5-turbo'),
        high: CreditSystem.getCostEstimate('quiz', 'gpt-4-turbo'),
        premium: CreditSystem.getCostEstimate('quiz', 'gpt-4')
      },
      text: {
        basic: CreditSystem.getCostEstimate('text', 'gpt-3.5-turbo'),
        high: CreditSystem.getCostEstimate('text', 'gpt-4-turbo'),
        premium: CreditSystem.getCostEstimate('text', 'gpt-4')
      },
      lesson: {
        basic: CreditSystem.getCostEstimate('lesson', 'gpt-3.5-turbo'),
        high: CreditSystem.getCostEstimate('lesson', 'gpt-4-turbo'),
        premium: CreditSystem.getCostEstimate('lesson', 'gpt-4')
      }
    };

    res.json(estimates);
  } catch (error: any) {
    console.error('Error generating cost estimates:', error);
    res.status(500).json({ error: error.message });
  }
}