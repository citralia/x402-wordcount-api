/**
 * Test Client for x402 Word Count API
 * Demonstrates how to make payments via x402 protocol
 */

import { fetch } from "@x402/fetch";
import { ExactEvmScheme } from "@x402/evm/exact/client";

const API_URL = "http://localhost:4021";

/**
 * Test word count endpoint
 */
async function testWordCount() {
  console.log("\n🧪 Testing POST /word-count");

  const response = await fetch(`${API_URL}/word-count`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      text: "Hello world, this is x402! This is a test of the payment protocol.",
    }),
    paymentConfig: {
      network: "eip155:84532", // Base Sepolia
      scheme: "exact",
    },
  });

  const data = await response.json();
  console.log("✅ Response:", JSON.stringify(data, null, 2));
}

/**
 * Test sentence count endpoint
 */
async function testSentenceCount() {
  console.log("\n🧪 Testing POST /sentence-count");

  const response = await fetch(`${API_URL}/sentence-count`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      text: "This is sentence one. This is sentence two. And here's a third! Finally, a fourth.",
    }),
    paymentConfig: {
      network: "eip155:84532",
      scheme: "exact",
    },
  });

  const data = await response.json();
  console.log("✅ Response:", JSON.stringify(data, null, 2));
}

/**
 * Test character count endpoint
 */
async function testCharacterCount() {
  console.log("\n🧪 Testing POST /character-count");

  const response = await fetch(`${API_URL}/character-count`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      text: "Hello, world! Testing 1, 2, 3...",
    }),
    paymentConfig: {
      network: "eip155:84532",
      scheme: "exact",
    },
  });

  const data = await response.json();
  console.log("✅ Response:", JSON.stringify(data, null, 2));
}

/**
 * Test health endpoint (no payment required)
 */
async function testHealth() {
  console.log("\n🧪 Testing GET /health");

  const response = await fetch(`${API_URL}/health`);
  const data = await response.json();
  console.log("✅ Response:", JSON.stringify(data, null, 2));
}

/**
 * Run all tests
 */
async function runTests() {
  console.log("=".repeat(60));
  console.log("x402 Word Count API - Test Client");
  console.log("=".repeat(60));

  try {
    await testHealth();
    await testWordCount();
    await testSentenceCount();
    await testCharacterCount();

    console.log("\n" + "=".repeat(60));
    console.log("✅ All tests completed!");
    console.log("=".repeat(60));
  } catch (error) {
    console.error("\n❌ Error:", error.message);
    process.exit(1);
  }
}

// Run if called directly
if (process.argv[1] === new URL(import.meta.url).pathname) {
  runTests();
}

export { testWordCount, testSentenceCount, testCharacterCount, testHealth };
