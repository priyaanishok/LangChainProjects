import "dotenv/config";
import express from "express";
import cors from "cors";
import { createChatModel, getModelInfo } from "./model";
import { buildQAChain } from "./chain";
import { loadDocumentToString } from "./loaders";
import { InvokeSchema, InvokeBody, InvokeResult } from "./types";

const app = express();
app.use(cors());
app.use(express.json({ limit: "10mb" }));

// Health check endpoint
app.get("/health", (req, res) => {
  const modelInfo = getModelInfo();
  res.json({
    status: "healthy",
    timestamp: new Date().toISOString(),
    model: modelInfo
  });
});

import multer from 'multer';
import { unlink } from 'node:fs/promises';
import { mkdir } from 'node:fs/promises';

// Create uploads directory if it doesn't exist
const uploadsDir = 'uploads';
mkdir(uploadsDir).catch(() => {}); // Ignore if directory exists

const upload = multer({ dest: uploadsDir });

// Form data endpoint for file upload and question
app.post("/api/upload", upload.single('file'), async (req, res) => {
  const requestId = `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  
  try {
    console.log(`\n[${requestId}] === NEW FILE UPLOAD REQUEST RECEIVED ===`);
    
    if (!req.file || !req.body.question) {
      return res.status(400).json({
        error: "Both file and question are required"
      });
    }

    const filePath = req.file.path;
    const question = req.body.question;

    console.log(`[${requestId}] File uploaded: ${req.file.originalname}`);
    console.log(`[${requestId}] Question: "${question}"`);

    // Use the existing document loading logic
    const document = await loadDocumentToString(filePath);
    console.log(`[${requestId}] Document loaded: ${document.length} characters`);

    const modelInfo = getModelInfo();
    console.log(`[${requestId}] Using model: ${modelInfo.provider}/${modelInfo.model}`);

    const model = createChatModel();
    const chain = buildQAChain(model);

    console.log(`[${requestId}] Processing with QA chain...`);
    const result = await chain.invoke({
      question: question,
      document: document
    });

    // Clean up the uploaded file
    try {
      await unlink(filePath);
    } catch (err) {
      console.error(`[${requestId}] Error cleaning up file:`, err);
    }

    res.json({
      result,
      document: req.file.originalname
    });

  } catch (error) {
    console.error(`[${requestId}] Error:`, error);
    res.status(500).json({ error: error instanceof Error ? error.message : 'An unknown error occurred' });
  }
});

app.post("/search/document", async (req, res) => {
  const requestId = `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  
  try {
    console.log(`\n[${requestId}] === NEW REQUEST RECEIVED ===`);
    console.log(`Timestamp: ${new Date().toISOString()}`);
    console.log(`Request Body:`, JSON.stringify(req.body, null, 2));

    const parsed = InvokeSchema.parse(req.body as InvokeBody);
    
    console.log(`[${requestId}] Request validated successfully`);
    console.log(`Question: "${parsed.question}"`);
    console.log(`Document source: ${parsed.documentPath ? `File: ${parsed.documentPath}` : `Inline text (${parsed.documentText?.length || 0} chars)`}`);
    console.log(`Prompt type: ${parsed.promptType || 'default'}`);

    const document =
      parsed.documentText ??
      (await loadDocumentToString(parsed.documentPath as string));

    console.log(`[${requestId}] Document loaded: ${document.length} characters`);

    const modelInfo = getModelInfo();
    console.log(`[${requestId}] Using model: ${modelInfo.provider}/${modelInfo.model}`);

    const model = createChatModel();
    const chain = buildQAChain(model, parsed.promptType);

    console.log(`[${requestId}] Processing with QA chain...`);
    const startTime = Date.now();

    const output = await chain.invoke({
      document,
      question: parsed.question
    });

    const duration = Date.now() - startTime;
    console.log(`[${requestId}] Chain processing completed in ${duration}ms`);
    console.log(`[${requestId}] Output length: ${output.length} characters`);

    const result: InvokeResult = {
      output,
      model: modelInfo.model,
      provider: modelInfo.provider,
      promptType: parsed.promptType || "default"
    };

    console.log(`📤 [${requestId}] Sending response to client`);
    console.log(`====================================\n`);

    res.json(result);
  } catch (err: any) {
    console.error(`\n[${requestId}] === REQUEST ERROR ===`);
    console.error(`Error:`, err.message ?? String(err));
    console.error(`Stack:`, err.stack);
    console.error(`====================================\n`);

    res.status(400).json({ error: err.message ?? String(err) });
  }
});

const port = Number(process.env.PORT ?? 9999);
const host = process.env.HOST ?? "localhost";
const serverUrl = process.env.SERVER_URL ?? `http://${host}:${port}`;

app.listen(port, () => {
  const modelInfo = getModelInfo();
  console.log(`QA Bot API listening on ${serverUrl}`);
  console.log(`Provider: ${modelInfo.provider}`);
  console.log(`Model: ${modelInfo.model}`);
  console.log(`Temperature: ${modelInfo.temperature}`);
});
