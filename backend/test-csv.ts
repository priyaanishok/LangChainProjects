import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import fetch from 'node-fetch';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function testCSVQA() {
  try {
    console.log('Reading CSV file...');
    const csvPath = path.join(__dirname, 'sample.csv');
    const fileContent = fs.readFileSync(csvPath);
    const base64Content = fileContent.toString('base64');
    console.log('CSV file read successfully');

    // Prepare the request
    const requestBody = {
      document: {
        type: 'base64',
        content: base64Content,
        name: 'sample.csv'
      },
      question: 'What is the occupation of Jane Smith?'
    };
    
    console.log('Sending request to API...');

    try {
      const response = await fetch('http://localhost:8787/api/invoke', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody)
      });

      const result = await response.json();
      console.log('API Response:', result);
    } catch (error) {
      console.error('Error during API call:', error);
    }
  } catch (error) {
    console.error('Error reading file:', error);
  }
}

// Run the test
testCSVQA().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});