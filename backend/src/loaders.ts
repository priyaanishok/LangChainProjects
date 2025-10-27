import path from "node:path";
import fs from "node:fs/promises";
import { Document } from "@langchain/core/documents";
import { extractPDFWithVision, extractImageWithVision } from "./vision-loader";

const loaderCache = new Map<string, any>();

// Environment variable to enable/disable vision processing
const USE_VISION_FOR_PDF = process.env.USE_VISION_FOR_PDF === "true";
const USE_VISION_FALLBACK = process.env.USE_VISION_FALLBACK !== "false"; // Default to true

// Maximum characters to avoid token limit issues
// Groq limit is 6000 tokens, so we use ~4000 tokens = ~16000 chars to leave room for question/answer
const MAX_CONTENT_LENGTH = 15000;

function truncateContent(content: string, maxLength: number = MAX_CONTENT_LENGTH): string {
  if (content.length <= maxLength) {
    return content;
  }
  
  console.warn(`Content truncated from ${content.length} to ${maxLength} characters`);
  return content.substring(0, maxLength) + "\n\n[... Content truncated due to length ...]";
}

async function getLoader(type: string) {
  if (!loaderCache.has(type)) {
    switch (type) {
      case "pdf":
        const { PDFLoader } = await import("@langchain/community/document_loaders/fs/pdf");
        loaderCache.set(type, PDFLoader);
        break;
      case "docx":
        const { DocxLoader } = await import("@langchain/community/document_loaders/fs/docx");
        loaderCache.set(type, DocxLoader);
        break;
      case "csv":
        const { CSVLoader } = await import("@langchain/community/document_loaders/fs/csv");
        loaderCache.set(type, CSVLoader);
        break;
    }
  }
  return loaderCache.get(type);
}

export async function loadDocumentToString(filePath: string): Promise<string> {
  const ext = path.extname(filePath).toLowerCase();
  console.log(`\n========== LOADING DOCUMENT ==========`);
  console.log(`File: ${filePath}`);
  console.log(`Extension: ${ext}`);
  console.log(`USE_VISION_FOR_PDF: ${USE_VISION_FOR_PDF}`);
  console.log(`ANTHROPIC_API_KEY present: ${!!process.env.ANTHROPIC_API_KEY}`);

  try {
    if (ext === ".pdf") {
      console.log(`Loading PDF file: ${filePath}`);
      
      // If vision mode is enabled, use it directly
      if (USE_VISION_FOR_PDF && process.env.ANTHROPIC_API_KEY) {
        console.log("✅ Using vision-based PDF extraction (primary mode)");
        const visionResult = await extractPDFWithVision(filePath);
        console.log(`Vision extraction result length: ${visionResult.length} chars`);
        console.log(`First 300 chars of vision result: ${visionResult.substring(0, 300)}`);
        console.log(`========== DOCUMENT LOADED (VISION) ==========\n`);
        return visionResult;
      }
      
      // Try using pdf-parse directly for better text extraction
      try {
        const pdfParse: any = (await import("pdf-parse")).default;
        const dataBuffer = await fs.readFile(filePath);
        const pdfData: { text: string } = await pdfParse(dataBuffer);
        
        const content = pdfData.text
          .replace(/\r\n/g, '\n')
          .replace(/\n{3,}/g, '\n\n')
          .trim();
        
        console.log(`PDF loaded with pdf-parse. Content length: ${content.length} characters`);
        console.log(`First 200 chars: ${JSON.stringify(content.substring(0, 200))}`);
        
        // Check if content is meaningful (not just binary data)
        const hasNullBytes = content.includes('\u0000');
        const hasBinaryChars = /[\x00-\x08\x0B\x0C\x0E-\x1F]/.test(content.substring(0, Math.min(2000, content.length)));
        const tooShort = content.trim().length < 50;
        const lowPrintableRatio = (content.match(/[a-zA-Z0-9\s]/g) || []).length / Math.max(content.length, 1) < 0.3;
        
        if (tooShort || hasNullBytes || hasBinaryChars || lowPrintableRatio) {
          console.warn(`PDF content quality check failed: tooShort=${tooShort}, hasNullBytes=${hasNullBytes}, hasBinaryChars=${hasBinaryChars}, lowPrintableRatio=${lowPrintableRatio}`);
          throw new Error("PDF appears to be scanned, image-based, or has no extractable text");
        }
        
        return truncateContent(content);
      } catch (pdfParseError) {
        console.error("pdf-parse failed:", pdfParseError);
        
        // Try vision-based extraction as fallback
        if (USE_VISION_FALLBACK && process.env.ANTHROPIC_API_KEY) {
          console.log("Falling back to vision-based PDF extraction");
          try {
            return await extractPDFWithVision(filePath);
          } catch (visionError) {
            console.error("Vision-based extraction also failed:", visionError);
          }
        }
        
        // Final fallback to LangChain's PDFLoader
        console.log("Trying LangChain PDFLoader as last resort");
        const PDFLoader = await getLoader("pdf");
        const loader = new PDFLoader(filePath, {
          parsedItemSeparator: "\n",
          splitPages: false
        });
        const pdfDocs = await loader.load();
        
        const content = pdfDocs
          .map((d: Document) => {
            // Clean up the content
            return d.pageContent
              .replace(/\r\n/g, '\n')
              .replace(/\n{3,}/g, '\n\n')
              .trim();
          })
          .filter((c: string) => c.length > 0)
          .join("\n\n");
        
        console.log(`PDF loaded with LangChain. Content length: ${content.length} characters`);
        
        if (!content || content.trim().length === 0) {
          throw new Error("No text content could be extracted from PDF using any method");
        }
        
        return truncateContent(content);
      }
    }

    if (ext === ".docx") {
      console.log(`Loading DOCX file: ${filePath}`);
      try {
        const DocxLoader = await getLoader("docx");
        const docs = await new DocxLoader(filePath).load();
        
        const content = docs
          .map((d: Document) => d.pageContent.trim())
          .filter((content: string) => content.length > 0)
          .join("\n\n");
        
        console.log(`DOCX loaded. Content length: ${content.length} characters`);
        console.log(`First 500 chars: ${content.substring(0, 500)}`);
        
        // Check if content is meaningful
        if (!content || content.trim().length < 50) {
          throw new Error("DOCX appears to have no extractable text content");
        }
        
        // Check for binary/corrupted content
        if (content.includes('\u0000') || /[\x00-\x08\x0B\x0C\x0E-\x1F]/.test(content.substring(0, Math.min(1000, content.length)))) {
          throw new Error("DOCX content appears corrupted or binary");
        }
        
        return truncateContent(content);
      } catch (docxError) {
        console.error("DOCX loading failed:", docxError);
        
        // If we have vision API and the error suggests corrupted content, try vision
        if (USE_VISION_FALLBACK && process.env.ANTHROPIC_API_KEY) {
          console.log("DOCX extraction failed, attempting vision fallback by converting to PDF first");
          // Note: For DOCX, we'd need a DOCX->PDF converter. For now, report the error clearly.
          throw new Error(`DOCX file could not be read: ${docxError instanceof Error ? docxError.message : String(docxError)}. Please ensure the file is not corrupted and is a valid DOCX format.`);
        }
        
        throw docxError;
      }
    }

    if (ext === ".csv") {
      console.log(`Loading CSV file: ${filePath}`);
      const CSVLoader = await getLoader("csv");
      const loader = new CSVLoader(filePath, {
        delimiter: ',',
        encoding: 'utf-8'
      });
      const docs = await loader.load();
      
      const content = docs
        .map((d: Document) => d.pageContent.trim())
        .filter((content: string) => content.length > 0)
        .join("\n\n");
      
      return truncateContent(content);
    }

    // JSON files
    if (ext === ".json") {
      console.log(`Loading JSON file: ${filePath}`);
      const raw = await fs.readFile(filePath, "utf8");
      const jsonData = JSON.parse(raw);
      
      // Pretty print JSON for better readability
      const content = JSON.stringify(jsonData, null, 2);
      return truncateContent(content);
    }

    // Plain text files
    if (['.txt', '.md', '.log', '.xml', '.html', '.css', '.js', '.ts', '.py', '.java', '.c', '.cpp'].includes(ext)) {
      console.log(`Loading text file: ${filePath}`);
      const raw = await fs.readFile(filePath, "utf8");
      return truncateContent(raw.trim());
    }

    // Support for image files using vision
    if (['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp'].includes(ext)) {
      console.log(`Processing image file with vision: ${filePath}`);
      
      if (!process.env.ANTHROPIC_API_KEY) {
        throw new Error("ANTHROPIC_API_KEY is required for image processing. Please set it in your .env file.");
      }
      
      return await extractImageWithVision(filePath);
    }

    // Unsupported file type - try as plain text fallback
    console.warn(`Unsupported file type ${ext}, attempting to read as plain text: ${filePath}`);
    const stats = await fs.stat(filePath);
    const raw = await fs.readFile(filePath, "utf8");
    
    // For very large files, provide a warning in metadata
    if (stats.size > 1_000_000) { // > 1MB
      console.warn(`Large file loaded: ${filePath} (${(stats.size / 1_000_000).toFixed(2)}MB)`);
    }
    
    return truncateContent(raw.trim());
    
  } catch (error) {
    throw new Error(
      `Failed to load ${ext} file at ${filePath}: ${error instanceof Error ? error.message : String(error)}`
    );
  }
}
