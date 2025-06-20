import { Request, Response } from 'express';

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

// Operation token estimates
const OPERATION_TOKEN_ESTIMATES = {
  'flashcard': 150,
  'quiz': 200,
  'text': 300,
  'lesson': 500
};

// In-memory storage for demo purposes
const userCredits = new Map<string, number>();
const creditTransactions = new Array<any>();

// Initialize demo user with credits
userCredits.set('demo-user', 1000);

export class CreditSystem {
  /**
   * Calculate credit cost for an AI operation
   */
  static calculateCreditCost(
    operationType: 'flashcard' | 'quiz' | 'text' | 'lesson',
    aiModel: 'gpt-3.5-turbo' | 'gpt-4-turbo' | 'gpt-4',
    tokensUsed?: number
  ): number {
    const tokens = tokensUsed || OPERATION_TOKEN_ESTIMATES[operationType];
    const modelCost = MODEL_COSTS[aiModel];
    
    // Formula: (tokens/1000) * 2 * model_cost * 1000 * 5
    const creditsCost = Math.ceil((tokens / 1000) * 2 * modelCost * 1000 * 5);
    return creditsCost;
  }

  /**
   * Check if user has sufficient credits
   */
  static async hasEnoughCredits(
    userId: string,
    operationType: 'flashcard' | 'quiz' | 'text' | 'lesson',
    aiModel: 'gpt-3.5-turbo' | 'gpt-4-turbo' | 'gpt-4',
    tokensUsed?: number
  ): Promise<{ hasEnough: boolean; required: number; available: number }> {
    const required = this.calculateCreditCost(operationType, aiModel, tokensUsed);
    const available = userCredits.get(userId) || 0;
    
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
    operationType: 'flashcard' | 'quiz' | 'text' | 'lesson',
    aiModel: 'gpt-3.5-turbo' | 'gpt-4-turbo' | 'gpt-4',
    tokensUsed: number,
    contentGenerated: any,
    description?: string
  ): Promise<boolean> {
    const creditsCost = this.calculateCreditCost(operationType, aiModel, tokensUsed);
    const currentCredits = userCredits.get(userId) || 0;
    
    if (currentCredits < creditsCost) {
      return false;
    }
    
    // Deduct credits
    const newBalance = currentCredits - creditsCost;
    userCredits.set(userId, newBalance);
    
    // Log transaction
    creditTransactions.push({
      userId,
      operationType,
      aiModel,
      tokensUsed,
      creditsCost,
      contentGenerated: JSON.stringify(contentGenerated),
      description: description || `Generated ${operationType} using ${aiModel}`,
      createdAt: new Date()
    });
    
    console.log(`Credits deducted: ${creditsCost} from user ${userId}. New balance: ${newBalance}`);
    return true;
  }

  /**
   * Add credits to user account (for purchases)
   */
  static async addCredits(
    userId: string,
    credits: number,
    source: 'stripe_purchase' | 'admin_grant' | 'bonus',
    description?: string
  ): Promise<boolean> {
    const currentCredits = userCredits.get(userId) || 0;
    const newBalance = currentCredits + credits;
    userCredits.set(userId, newBalance);
    
    // Log credit addition
    creditTransactions.push({
      userId,
      operationType: 'credit_purchase',
      aiModel: 'none',
      tokensUsed: 0,
      creditsCost: -credits, // Negative for credit additions
      contentGenerated: JSON.stringify({ source, credits }),
      description: description || `Added ${credits} credits from ${source}`,
      createdAt: new Date()
    });
    
    console.log(`Credits added: ${credits} to user ${userId}. New balance: ${newBalance}`);
    return true;
  }

  /**
   * Get user's credit balance and recent transactions
   */
  static async getUserCreditInfo(userId: string): Promise<{
    balance: number;
    transactions: any[];
  }> {
    const balance = userCredits.get(userId) || 0;
    const userTransactions = creditTransactions
      .filter(t => t.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, 10);
    
    return {
      balance,
      transactions: userTransactions
    };
  }

  /**
   * Get cost estimate for operation
   */
  static getCostEstimate(
    operationType: 'flashcard' | 'quiz' | 'text' | 'lesson',
    aiModel: 'gpt-3.5-turbo' | 'gpt-4-turbo' | 'gpt-4'
  ): number {
    return this.calculateCreditCost(operationType, aiModel);
  }
}

// Express route handlers
export async function getUserCredits(req: Request, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'User not authenticated' });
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