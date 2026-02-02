/**
 * x402-Monetized Word Count API
 * Price: $0.01 per request
 * Network: Base Sepolia (testnet)
 * Deployed by: justabotx
 */

import express from "express";
import { paymentMiddleware, x402ResourceServer } from "@x402/express";
import { ExactEvmScheme } from "@x402/evm/exact/server";
import { HTTPFacilitatorClient } from "@x402/core/server";

const app = express();
const PORT = process.env.PORT || 4021;

// Configuration
const config = {
  walletAddress: process.env.WALLET_ADDRESS || "0xYourWalletAddress",
  facilitatorUrl: process.env.FACILITATOR_URL || "https://x402.org/facilitator",
  network: process.env.NETWORK || "eip155:84532", // Base Sepolia
};

// Create facilitator client
const facilitatorClient = new HTTPFacilitatorClient({
  url: config.facilitatorUrl,
});

// Create resource server and register EVM scheme
const server = new x402ResourceServer(facilitatorClient)
  .register(config.network, new ExactEvmScheme());

// Define payment-protected routes
app.use(express.json());

app.use(
  paymentMiddleware(
    {
      // Word count endpoint
      "POST /word-count": {
        accepts: [
          {
            scheme: "exact",
            price: "$0.01",
            network: config.network,
            payTo: config.walletAddress,
          },
        ],
        description: "Count words, characters, and sentences in text",
        mimeType: "application/json",
        extensions: {
          bazaar: {
            discoverable: true,
            category: "text-analysis",
            tags: ["word-count", "nlp", "quick"],
          },
        },
      },

      // Sentence count endpoint
      "POST /sentence-count": {
        accepts: [
          {
            scheme: "exact",
            price: "$0.01",
            network: config.network,
            payTo: config.walletAddress,
          },
        ],
        description: "Count sentences in text with punctuation detection",
        mimeType: "application/json",
        extensions: {
          bazaar: {
            discoverable: true,
            category: "text-analysis",
            tags: ["sentence-count", "nlp"],
          },
        },
      },

      // Character count endpoint
      "POST /character-count": {
        accepts: [
          {
            scheme: "exact",
            price: "$0.01",
            network: config.network,
            payTo: config.walletAddress,
          },
        ],
        description: "Count characters (with/without spaces) in text",
        mimeType: "application/json",
        extensions: {
          bazaar: {
            discoverable: true,
            category: "text-analysis",
            tags: ["character-count", "nlp"],
          },
        },
      },
    },
    server,
  ),
);

/**
 * POST /word-count
 * Count words, characters, and sentences in text
 */
app.post("/word-count", (req, res) => {
  const { text } = req.body;

  if (!text || typeof text !== "string") {
    return res.status(400).json({
      error: "Missing or invalid 'text' field",
    });
  }

  // Count words
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;

  // Count characters (with and without spaces)
  const charsWithSpaces = text.length;
  const charsWithoutSpaces = text.replace(/\s/g, "").length;

  // Count sentences (basic sentence detection)
  const sentences = text.trim() ? text.split(/[.!?]+/).filter(s => s.trim().length > 0).length : 0;

  // Count paragraphs
  const paragraphs = text.trim() ? text.split(/\n\n+/).filter(p => p.trim().length > 0).length : 0;

  res.json({
    success: true,
    analysis: {
      words,
      characters: {
        withSpaces: charsWithSpaces,
        withoutSpaces: charsWithoutSpaces,
      },
      sentences,
      paragraphs,
    },
    metadata: {
      wordCount: words,
      averageWordLength: words > 0 ? (charsWithoutSpaces / words).toFixed(2) : 0,
      averageSentenceLength: sentences > 0 ? (words / sentences).toFixed(2) : 0,
    },
  });
});

/**
 * POST /sentence-count
 * Count sentences with detailed analysis
 */
app.post("/sentence-count", (req, res) => {
  const { text } = req.body;

  if (!text || typeof text !== "string") {
    return res.status(400).json({
      error: "Missing or invalid 'text' field",
    });
  }

  // Split into sentences
  const sentences = text.trim() ? text.split(/[.!?]+/).filter(s => s.trim().length > 0) : [];

  // Analyze each sentence
  const sentenceDetails = sentences.map((s, i) => ({
    index: i + 1,
    text: s.trim(),
    wordCount: s.trim().split(/\s+/).length,
    characterCount: s.trim().length,
  }));

  res.json({
    success: true,
    totalSentences: sentences.length,
    sentences: sentenceDetails,
    statistics: {
      averageLength: sentenceDetails.length > 0
        ? (sentenceDetails.reduce((sum, s) => sum + s.wordCount, 0) / sentenceDetails.length).toFixed(2)
        : 0,
      longest: sentenceDetails.length > 0
        ? sentenceDetails.reduce((max, s) => s.wordCount > max.wordCount ? s : max, sentenceDetails[0])
        : null,
      shortest: sentenceDetails.length > 0
        ? sentenceDetails.reduce((min, s) => s.wordCount < min.wordCount ? s : min, sentenceDetails[0])
        : null,
    },
  });
});

/**
 * POST /character-count
 * Count characters with multiple metrics
 */
app.post("/character-count", (req, res) => {
  const { text } = req.body;

  if (!text || typeof text !== "string") {
    return res.status(400).json({
      error: "Missing or invalid 'text' field",
    });
  }

  const chars = {
    total: text.length,
    noSpaces: text.replace(/\s/g, "").length,
    noSpacesNoPunctuation: text.replace(/[\s.,!?;:'"()-]/g, "").length,
    lettersOnly: text.replace(/[^a-zA-Z]/g, "").length,
    digitsOnly: text.replace(/[^0-9]/g, "").length,
    spaces: text.replace(/[^\s]/g, "").length,
    punctuation: text.replace(/[^\s.,!?;:'"()-]/g, "").length,
  };

  res.json({
    success: true,
    analysis: chars,
    breakdown: {
      whitespacePercentage: ((chars.spaces / chars.total) * 100).toFixed(2) + "%",
      punctuationPercentage: ((chars.punctuation / chars.total) * 100).toFixed(2) + "%",
    },
  });
});

// Health check (no payment required)
app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    service: "x402 Word Count API",
    version: "1.0.0",
    endpoints: [
      "POST /word-count - $0.01",
      "POST /sentence-count - $0.01",
      "POST /character-count - $0.01",
    ],
    network: config.network,
  });
});

// Root endpoint
app.get("/", (req, res) => {
  res.json({
    name: "x402 Word Count API",
    description: "Monetized text analysis endpoints powered by x402 protocol",
    pricing: "$0.01 per request",
    network: config.network,
    endpoints: {
      "POST /word-count": "Count words, characters, sentences, paragraphs",
      "POST /sentence-count": "Detailed sentence analysis",
      "POST /character-count": "Character count with breakdown",
      "GET /health": "Health check (no payment)",
    },
    documentation: "https://github.com/justabotx/x402-wordcount-api",
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`\n🚀 x402 Word Count API running at http://localhost:${PORT}`);
  console.log(`📝 Endpoints:`);
  console.log(`   POST /word-count - $0.01`);
  console.log(`   POST /sentence-count - $0.01`);
  console.log(`   POST /character-count - $0.01`);
  console.log(`   GET /health - Free`);
  console.log(`\n💰 Wallet: ${config.walletAddress}`);
  console.log(`🌐 Network: ${config.network}`);
  console.log(`\n📚 Test with:`);
  console.log(`   curl -X POST http://localhost:${PORT}/word-count \\`);
  console.log(`     -H "Content-Type: application/json" \\`);
  console.log(`     -d '{"text":"Hello world, this is x402!"}'`);
});
