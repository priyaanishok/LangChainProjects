import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import fetch from 'node-fetch';
import FormData from 'form-data';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Test data
const sampleData = `Name,Age,City,Occupation
John Doe,32,New York,Software Engineer
Jane Smith,28,San Francisco,Data Scientist
Mike Johnson,45,Chicago,Product Manager
Sarah Williams,35,Boston,Marketing Director
Tom Brown,41,Seattle,System Architect`;

// Create test CSV file
const csvPath = path.join(__dirname, 'test-data.csv');
fs.writeFileSync(csvPath, sampleData);

async function testFormDataUpload() {
    console.log('\n=== Testing Form Data Upload ===');
    const form = new FormData();
    form.append('file', fs.createReadStream(csvPath));
    form.append('question', 'What is Jane Smith\'s occupation?');

    try {
        console.log('Sending form data request...');
        const response = await fetch('http://localhost:8787/api/upload', {
            method: 'POST',
            body: form
        });

        const result = await response.json();
        console.log('Form Data Response:', JSON.stringify(result, null, 2));
    } catch (error) {
        console.error('Form Data Error:', error);
    }
}

async function testJSONEndpoint() {
    console.log('\n=== Testing JSON Endpoint ===');
    const fileContent = fs.readFileSync(csvPath);
    const base64Content = fileContent.toString('base64');

    try {
        console.log('Sending JSON request...');
        const response = await fetch('http://localhost:8787/search/document', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                document: {
                    type: 'base64',
                    content: base64Content,
                    name: 'test-data.csv'
                },
                question: 'What is Tom Brown\'s occupation?'
            })
        });

        const result = await response.json();
        console.log('JSON Response:', JSON.stringify(result, null, 2));
    } catch (error) {
        console.error('JSON Error:', error);
    }
}

// Run tests
async function runTests() {
    try {
        await testFormDataUpload();
        await testJSONEndpoint();
    } catch (error) {
        console.error('Test execution error:', error);
    } finally {
        // Clean up test file
        fs.unlinkSync(csvPath);
    }
}

console.log('Starting tests...');
runTests();