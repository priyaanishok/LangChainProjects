#!/bin/bash

echo "Starting API tests..."

echo -e "\n1. Testing form data upload endpoint..."
curl -X POST http://localhost:9999/api/upload \
  -F "file=@test-data.csv" \
  -F "question=What is Jane Smith's occupation?"

echo -e "\n\n2. Testing JSON endpoint..."
curl -X POST http://localhost:9999/search/document \
  -H "Content-Type: application/json" \
  -d '{
    "document": {
      "type": "base64",
      "content": "'$(base64 test-data.csv)'",
      "name": "test-data.csv"
    },
    "question": "What is Tom Brown'\''s occupation?"
  }'

echo -e "\n\nTests completed."