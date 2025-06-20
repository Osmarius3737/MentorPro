// Test script for AI Credit Integration System
import { CreditSystem } from './server/credit-system-complete.js';

async function testCreditSystem() {
  console.log('🧪 Testing Credit System Integration');

  // Test 1: Cost Calculations
  console.log('\n📊 Testing Cost Calculations:');
  const flashcardCost = CreditSystem.calculateCreditCost('flashcard', 'gpt-3.5-turbo');
  const quizCostHigh = CreditSystem.calculateCreditCost('quiz', 'gpt-4-turbo');
  const lessonCostPremium = CreditSystem.calculateCreditCost('lesson', 'gpt-4');
  
  console.log(`Flashcard (basic): ${flashcardCost} credits`);
  console.log(`Quiz (high): ${quizCostHigh} credits`);
  console.log(`Lesson (premium): ${lessonCostPremium} credits`);

  // Test 2: Credit Checking
  console.log('\n💰 Testing Credit Balance Checks:');
  const testUserId = 'test-user-123';
  
  // Add initial credits
  await CreditSystem.addCredits(testUserId, 1000, 'admin_grant', 'Initial test credits');
  
  const creditCheck1 = await CreditSystem.hasEnoughCredits(testUserId, 'text', 'gpt-3.5-turbo');
  console.log(`User has enough credits for basic text generation: ${creditCheck1.hasEnough}`);
  console.log(`Required: ${creditCheck1.required}, Available: ${creditCheck1.available}`);

  const creditCheck2 = await CreditSystem.hasEnoughCredits(testUserId, 'lesson', 'gpt-4');
  console.log(`User has enough credits for premium lesson generation: ${creditCheck2.hasEnough}`);
  console.log(`Required: ${creditCheck2.required}, Available: ${creditCheck2.available}`);

  // Test 3: Credit Deduction
  console.log('\n🎯 Testing Credit Deduction:');
  const mockContent = { 
    title: 'Test Generated Content',
    content: 'This is AI-generated educational content about photosynthesis.',
    blocks: [
      { type: 'text', content: 'Photosynthesis is the process by which plants make food...' }
    ]
  };

  const deductionResult = await CreditSystem.deductCredits(
    testUserId,
    'text',
    'gpt-3.5-turbo',
    300, // tokens used
    mockContent,
    'Generated educational text content'
  );

  console.log(`Credit deduction successful: ${deductionResult}`);

  // Test 4: Transaction History
  console.log('\n📋 Testing Transaction History:');
  const userInfo = await CreditSystem.getUserCreditInfo(testUserId);
  console.log(`Final balance: ${userInfo.balance} credits`);
  console.log(`Transaction count: ${userInfo.transactions.length}`);
  
  userInfo.transactions.forEach((tx, index) => {
    console.log(`Transaction ${index + 1}: ${tx.description} (${tx.creditsCost} credits)`);
  });

  console.log('\n✅ Credit System Integration Test Complete!');
}

// Run the test
if (require.main === module) {
  testCreditSystem().catch(console.error);
}

module.exports = { testCreditSystem };