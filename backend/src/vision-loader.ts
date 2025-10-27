import fs from "node:fs/promises";
import path from "node:path";
import { pdf } from "pdf-to-img";
import Anthropic from "@anthropic-ai/sdk";

// Maximum characters to avoid token limit issues
const MAX_CONTENT_LENGTH = 15000;

function truncateContent(content: string, maxLength: number = MAX_CONTENT_LENGTH): string {
  if (content.length <= maxLength) {
    return content;
  }
  
  console.warn(`Content truncated from ${content.length} to ${maxLength} characters`);
  return content.substring(0, maxLength) + "\n\n[... Content truncated due to length ...]";
}

/**
 * Extract text from PDF using Claude's vision API
 * Converts each PDF page to an image and uses vision model to extract text
 */
export async function extractPDFWithVision(filePath: string): Promise<string> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  
  console.log(`\n🔍 VISION EXTRACTION STARTED`);
  console.log(`File: ${filePath}`);
  console.log(`API Key present: ${!!apiKey}`);
  
  if (!apiKey) {
    throw new Error("ANTHROPIC_API_KEY is required for vision-based PDF processing");
  }

  const anthropic = new Anthropic({ apiKey });
  
  console.log(`Converting PDF to images: ${filePath}`);
  
  try {
    // Convert PDF pages to images
    const document = await pdf(filePath, { scale: 2.0 });
    const pages: string[] = [];
    let pageNum = 0;
    
    for await (const page of document) {
      pageNum++;
      console.log(`📄 Processing page ${pageNum} with vision API...`);
      
      // Convert page buffer to base64
      const base64Image = page.toString('base64');
      console.log(`   Image size: ${base64Image.length} chars (base64)`);
      
      // Use Claude's vision API to extract text from the image
      const message = await anthropic.messages.create({
        model: process.env.ANTHROPIC_MODEL || "claude-sonnet-4-20250514",
        max_tokens: 4096,
        messages: [
          {
            role: "user",
            content: [
              {
                type: "image",
                source: {
                  type: "base64",
                  media_type: "image/png",
                  data: base64Image,
                },
              },
              {
                type: "text",
                text: "Extract all text content from this document page. Include all text, tables, and any readable content. Format tables in a readable way. Do not add any commentary - just extract the text as-is."
              }
            ],
          },
        ],
      });
      
      // Extract text from the response
      const textContent = message.content
        .filter((block): block is Anthropic.TextBlock => block.type === 'text')
        .map(block => block.text)
        .join('\n');
      
      console.log(`   ✅ Page ${pageNum} extracted: ${textContent.length} chars`);
      console.log(`   Preview: ${textContent.substring(0, 150)}...`);
      
      pages.push(`--- Page ${pageNum} ---\n${textContent}`);
      
      // Rate limiting - wait a bit between pages to avoid API limits
      if (pageNum < document.length) {
        await new Promise(resolve => setTimeout(resolve, 500));
      }
    }
    
    const fullContent = pages.join('\n\n');
    console.log(`\n✅ Vision-based extraction complete!`);
    console.log(`   Total pages: ${pageNum}`);
    console.log(`   Total content length: ${fullContent.length} characters`);
    console.log(`   First 200 chars: ${fullContent.substring(0, 200)}`);
    console.log(`🔍 VISION EXTRACTION ENDED\n`);
    
    return truncateContent(fullContent);
    
  } catch (error) {
    console.error("Vision-based PDF extraction failed:", error);
    throw new Error(`Failed to extract PDF with vision: ${error instanceof Error ? error.message : String(error)}`);
  }
}

/**
 * Extract text from image using Claude's vision API
 */
export async function extractImageWithVision(filePath: string): Promise<string> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  
  if (!apiKey) {
    throw new Error("ANTHROPIC_API_KEY is required for vision-based image processing");
  }

  const anthropic = new Anthropic({ apiKey });
  
  console.log(`Processing image with vision API: ${filePath}`);
  
  try {
    // Read the image file
    const imageBuffer = await fs.readFile(filePath);
    const base64Image = imageBuffer.toString('base64');
    
    // Determine media type from file extension
    const ext = path.extname(filePath).toLowerCase();
    const mediaTypeMap: Record<string, string> = {
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.png': 'image/png',
      '.gif': 'image/gif',
      '.webp': 'image/webp',
    };
    const mediaType = mediaTypeMap[ext] || 'image/jpeg';
    
    // Use Claude's vision API to extract text from the image
    const message = await anthropic.messages.create({
      model: process.env.ANTHROPIC_MODEL || "claude-sonnet-4-20250514",
      max_tokens: 4096,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image",
              source: {
                type: "base64",
                media_type: mediaType as "image/jpeg" | "image/png" | "image/gif" | "image/webp",
                data: base64Image,
              },
            },
            {
              type: "text",
              text: "Describe this image in detail and extract any text visible in it. If there are charts, tables, or diagrams, describe them. If it's a document, extract all the text."
            }
          ],
        },
      ],
    });
    
    // Extract text from the response
    const textContent = message.content
      .filter((block): block is Anthropic.TextBlock => block.type === 'text')
      .map(block => block.text)
      .join('\n');
    
    console.log(`Vision-based image extraction complete. Content length: ${textContent.length} characters`);
    
    return truncateContent(textContent);
    
  } catch (error) {
    console.error("Vision-based image extraction failed:", error);
    throw new Error(`Failed to extract image with vision: ${error instanceof Error ? error.message : String(error)}`);
  }
}
