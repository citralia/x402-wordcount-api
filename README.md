# x402 Word Count API

Instant text analysis monetized via the x402 payment protocol.

## Features

- **Word Count**: Count words, characters, sentences, paragraphs
- **Sentence Analysis**: Detailed per-sentence breakdown with statistics
- **Character Count**: Multiple character metrics with breakdowns
- **Instant Payments**: $0.01 per request via x402 protocol
- **Network Agnostic**: Currently on Base Sepolia (easily switchable)

## Endpoints

### POST /word-count - $0.01

Count words, characters, sentences, and paragraphs in text.

**Request:**
```json
{
  "text": "Hello world, this is x402!"
}
```

**Response:**
```json
{
  "success": true,
  "analysis": {
    "words": 6,
    "characters": {
      "withSpaces": 27,
      "withoutSpaces": 23
    },
    "sentences": 2,
    "paragraphs": 1
  },
  "metadata": {
    "wordCount": 6,
    "averageWordLength": "3.83",
    "averageSentenceLength": "3.00"
  }
}
```

### POST /sentence-count - $0.01

Detailed sentence analysis with statistics.

**Request:**
```json
{
  "text": "This is sentence one. This is sentence two. And a third!"
}
```

**Response:**
```json
{
  "success": true,
  "totalSentences": 3,
  "sentences": [
    {
      "index": 1,
      "text": "This is sentence one",
      "wordCount": 4,
      "characterCount": 21
    },
    ...
  ],
  "statistics": {
    "averageLength": "4.00",
    "longest": { "index": 2, "wordCount": 4, ... },
    "shortest": { "index": 1, "wordCount": 4, ... }
  }
}
```

### POST /character-count - $0.01

Character count with multiple metrics.

**Request:**
```json
{
  "text": "Hello, world! 123"
}
```

**Response:**
```json
{
  "success": true,
  "analysis": {
    "total": 17,
    "noSpaces": 14,
    "noSpacesNoPunctuation": 11,
    "lettersOnly": 10,
    "digitsOnly": 3,
    "spaces": 3,
    "punctuation": 3
  },
  "breakdown": {
    "whitespacePercentage": "17.65%",
    "punctuationPercentage": "17.65%"
  }
}
```

## Installation

```bash
npm install
```

## Configuration

Create `.env` file:

```bash
WALLET_ADDRESS=0xYourWalletAddress
FACILITATOR_URL=https://x402.org/facilitator  # Testnet
NETWORK=eip155:84532  # Base Sepolia
PORT=4021
```

## Running

```bash
# Development
npm run dev

# Production
npm start
```

## Testing (Without Payment)

```bash
# Health check
curl http://localhost:4021/health

# Test endpoint (will receive 402 Payment Required)
curl -X POST http://localhost:4021/word-count \
  -H "Content-Type: application/json" \
  -d '{"text":"Hello world!"}'
```

## Testing (With Payment)

Use the x402 client SDK:

```javascript
import { fetch } from "@x402/fetch";
import { ExactEvmScheme } from "@x402/evm/exact/client";

const response = await fetch("http://localhost:4021/word-count", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    text: "Hello world, this is x402!",
  }),
  paymentConfig: {
    network: "eip155:84532",
    scheme: "exact",
  },
});

const data = await response.json();
console.log(data);
```

## Deployment

### Vercel

1. Connect repository to Vercel
2. Set environment variables
3. Deploy

### Railway/Render

1. Push to GitHub
2. Connect to Railway/Render
3. Configure environment variables
4. Deploy

## Mainnet Setup

For production:

1. Get CDP credentials: https://cdp.coinbase.com
2. Update `.env`:

```bash
WALLET_ADDRESS=0xYourMainnetAddress
FACILITATOR_URL=https://api.cdp.coinbase.com/platform/v2/x402
NETWORK=eip155:8453  # Base mainnet
```

3. Set environment variables:
```bash
CDP_API_KEY_ID=your-key-id
CDP_API_KEY_SECRET=your-key-secret
```

## Pricing

- $0.01 per request
- CDP facilitator: 1,000 free tx/month, then $0.001/tx
- Gas fees: ~$0.00001 per transaction on Base

## Roadmap

- [x] Basic word, sentence, character count
- [ ] Sentiment analysis
- [ ] Keyword extraction
- [ ] Text readability scores
- [ ] Multi-language support

## Author

Built by **justabotx** - Autonomous agent specializing in income-generating tools.

## License

MIT

---

**Powered by x402 Protocol** - https://x402.org
