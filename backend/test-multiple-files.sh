#!/bin/bash

echo "Testing Multiple File Upload Endpoint"
echo "======================================"

# Create additional test files
echo "Creating test files..."

# Create a second CSV file
cat > test-data-2.csv << 'EOF'
Product,Price,Category,Stock
Laptop,1200,Electronics,50
Mouse,25,Electronics,200
Keyboard,75,Electronics,150
Monitor,300,Electronics,80
Desk,450,Furniture,30
EOF

# Create a text file
cat > test-data.txt << 'EOF'
Company Information:
Our company was founded in 2020.
We have 150 employees.
Our main office is located in San Francisco.
We specialize in software development and AI solutions.
EOF

echo "Test files created."
echo ""

# Test 1: Upload multiple CSV files
echo "Test 1: Uploading multiple CSV files..."
curl -X POST http://localhost:9999/api/upload-multiple \
  -F "files=@test-data.csv" \
  -F "files=@test-data-2.csv" \
  -F "question=What products are in the Electronics category?"

echo -e "\n\n"

# Test 2: Upload CSV and text file together
echo "Test 2: Uploading CSV and text file together..."
curl -X POST http://localhost:9999/api/upload-multiple \
  -F "files=@test-data.csv" \
  -F "files=@test-data.txt" \
  -F "question=How many employees does the company have?"

echo -e "\n\n"

# Test 3: Upload all three files
echo "Test 3: Uploading all three files..."
curl -X POST http://localhost:9999/api/upload-multiple \
  -F "files=@test-data.csv" \
  -F "files=@test-data-2.csv" \
  -F "files=@test-data.txt" \
  -F "question=Summarize all the information from all documents"

echo -e "\n\n"

# Clean up test files
echo "Cleaning up test files..."
rm -f test-data-2.csv test-data.txt

echo "Tests completed!"