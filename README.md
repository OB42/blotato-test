# Blotato Technical Test - Social Media Content Moderation API

A Node.js API service that provides content moderation for social media posts, supporting text, images, video and audio content using OpenAI's moderation services.

## How It Works

1. **Content Reception**: The API receives a social media post with text, images, and optional video
2. **Video Processing**: If a video is provided, FFmpeg extracts frames and audio
3. **Audio Transcription**: Video audio is transcribed using OpenAI's Whisper model
4. **Multi-modal Moderation**: All content types are sent to OpenAI's moderation API
5. **Result Aggregation**: Results are combined into a single moderation decision
6. **Response**: The API returns whether content should be flagged and why

## Prerequisites

Before installing and running this project, make sure you have the following installed:

### Required Software

1. **Node.js** (version 20 or higher)

   ```bash
   # Check your Node.js version
   node --version
   ```

2. **FFmpeg** - Required for video processing

   **On macOS:**

   ```bash
   brew install ffmpeg
   ```

   **On Ubuntu/Debian:**

   ```bash
   sudo apt update
   sudo apt install ffmpeg
   ```

   **On Windows:**

   - Download from [https://ffmpeg.org/download.html](https://ffmpeg.org/download.html)
   - Add FFmpeg to your system PATH

   **Verify installation:**

   ```bash
   ffmpeg -version
   ```

## Installation

1. **Clone the repository:**

   ```bash
   git clone https://github.com/OB42/blotato-test
   cd blotato-test
   ```

2. **Install dependencies:**

   ```bash
   yarn install
   ```

3. **OpenAI API Key**

   You need to add an OpenAI API key in an .env file following the .env.dist structure.

4. **Starting the Server**

   ```bash
   npm run dev
   ```

The server will start on `http://localhost:3000` (or the port specified in your `.env` file).

### Running Tests

```bash
# Run all tests
npm test
```

### API Endpoints

#### Moderate Content

**Endpoint:** `POST /api/moderate`

**Request Body:**

```json
{
  "id": "unique-post-id",
  "text": "The text content to moderate",
  "images": [
    "https://example.com/image1.jpg",
    "https://example.com/image2.jpg"
  ], //can be an empty array
  "videoUrl": "https://example.com/video.mp4" //optional
}
```

**Response example:**

```json
{
  "flagged": true,
  "flagReason": "The post's text was flagged for the following reasons: harassment",
  "rawFlagData": {
    "text": {
      /* OpenAI moderation response */
    },
    "audio": {
      /* OpenAI moderation response for video audio */
    },
    "videoFrames": [
      /* Array of OpenAI moderation responses for video frames(one frame per second is extracted from the video */
    ],
    "images": [
      /* Array of OpenAI moderation responses for images */
    ]
  }
}
```

**Example using curl:**

```bash
curl -X POST http://localhost:3000/api/moderate \
  -H "Content-Type: application/json" \
  -d '{
    "id": "test-post-1",
    "text": "This is a sample post to moderate",
    "images": ["https://placehold.co/600x400/png"],
    "videoUrl": "https://samplelib.com/lib/preview/mp4/sample-5s.mp4"
  }'
```

## Project structure

```
blotato/
├── src/
│   ├── controllers/          # Request handlers
│   │   └── moderation.controller.ts
│   ├── moderation/          # Core moderation logic
│   │   ├── moderation.service.ts
│   │   └── videoHandler.ts
│   ├── routes/              # API route definitions
│   │   └── moderation.ts
│   ├── types/               # TypeScript type definitions
│   │   └── moderation.ts
│   └── index.ts             # Application entry point
├── tests/                   # Test files
│   ├── moderation.test.ts
│   └── setup.ts
├── package.json
├── tsconfig.json
├── jest.config.js
└── README.md
```
