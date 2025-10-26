# QA Bot API

A TypeScript-based Question Answering API that supports multiple file formats and provides flexible interaction methods.

## Features

- Multiple file format support:
  - PDF documents
  - Word documents (DOCX)
  - CSV files
  - Plain text files
- Dual API interfaces:
  - JSON-based API for programmatic access
  - Form data API for file uploads
- Built with TypeScript for type safety
- Powered by LangChain for document processing
- Configurable model providers (GROQ, OpenAI, Anthropic)

## Getting Started

### Prerequisites

- Node.js >= 18.17
- npm or yarn package manager

### Installation

```bash
# Clone the repository
git clone <repository-url>

# Install dependencies
cd backend
npm install
```

### Environment Setup

Create a `.env` file in the backend directory:

```env
# Provider switch: groq | openai | anthropic
MODEL_PROVIDER=groq
TEMPERATURE=0.2

# Groq
GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=meta-llama/llama-4-maverick-17b-128e-instruct

# OpenAI (optional)
OPENAI_API_KEY=your_openai_key

# Anthropic (optional)
ANTHROPIC_API_KEY=your_anthropic_key
```

### Running the Server

```bash
# Development mode
npm run dev

# Production build
npm run build
npm start
```

## API Documentation

### 1. JSON-based API

#### Document Search Endpoint

\`POST /search/document\`

Request body:
```json
{
  "document": {
    "type": "base64",
    "content": "base64_encoded_content",
    "name": "filename.extension"
  },
  "question": "Your question here"
}
```

### 2. Form Data API

#### Single File Upload Endpoint

\`POST /api/upload\`

Form fields:
- \`file\`: File attachment (PDF, DOCX, CSV, or text)
- \`question\`: Question text

Example using curl:
```bash
curl -X POST http://localhost:8787/api/upload \
  -F "file=@document.pdf" \
  -F "question=What is the main topic?"
```

#### Multiple Files Upload Endpoint

\`POST /api/upload-multiple\`

Form fields:
- \`files\`: Multiple file attachments (up to 10 files)
- \`question\`: Question text

Example using curl:
```bash
curl -X POST http://localhost:8787/api/upload-multiple \
  -F "files=@document1.pdf" \
  -F "files=@document2.csv" \
  -F "files=@document3.txt" \
  -F "question=Summarize information from all documents"
```

Example using curl:
```bash
curl -X POST http://localhost:8787/api/upload \
  -F "file=@document.pdf" \
  -F "question=What is the main topic?"
```

Example using HTML:
```html
<form action="http://localhost:8787/api/upload" method="post" enctype="multipart/form-data">
  <input type="file" name="file">
  <input type="text" name="question">
  <button type="submit">Submit</button>
</form>
```

### Response Format

Both endpoints return JSON responses in the format:

```json
{
  "result": "Answer to the question",
  "document": "filename.extension"
}
```

## Error Handling

The API includes comprehensive error handling:
- File validation errors (400)
- Missing required fields (400)
- Processing errors (500)
- Invalid file types (400)

## Security

- Automatic file cleanup after processing
- File size limits (10MB by default)
- CORS support for cross-origin requests

## Development

### Project Structure

```
backend/
├── src/
│   ├── chain.ts      # QA chain configuration
│   ├── loaders.ts    # Document loaders
│   ├── model.ts      # Model configurations
│   ├── prompts.ts    # Prompt templates
│   ├── server.ts     # Express server
│   └── types.ts      # TypeScript types
├── uploads/          # Temporary file storage
├── package.json
└── tsconfig.json
```

### Adding New File Types

To add support for new file types, extend the `getLoader` function in `loaders.ts`:

```typescript
async function getLoader(type: string) {
  if (!loaderCache.has(type)) {
    switch (type) {
      case "new-type":
        const { NewLoader } = await import("@langchain/community/document_loaders/fs/new-type");
        loaderCache.set(type, NewLoader);
        break;
    }
  }
  return loaderCache.get(type);
}
```

## Testing

Run the included test scripts:

```bash
# Test CSV functionality
npx tsx test-csv.ts

# Test file upload
curl -X POST http://localhost:8787/api/upload \
  -F "file=@sample.csv" \
  -F "question=What is the main topic?"
```

## License

[Add your license information here]

## Changelog

See [CHANGELOG.md](CHANGELOG.md) for detailed version history and updates.