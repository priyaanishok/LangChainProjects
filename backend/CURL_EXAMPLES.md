# QA Bot API - cURL Examples

## Single File Upload

```bash
curl -X POST http://localhost:9999/api/upload \
  -F "file=@test-data.csv" \
  -F "question=What is Jane Smith's occupation?"
```

## Multiple Files Upload

### Upload 2 files
```bash
curl -X POST http://localhost:9999/api/upload-multiple \
  -F "files=@document1.pdf" \
  -F "files=@document2.csv" \
  -F "question=What information is in these documents?"
```

### Upload 3 files
```bash
curl -X POST http://localhost:9999/api/upload-multiple \
  -F "files=@file1.csv" \
  -F "files=@file2.txt" \
  -F "files=@file3.pdf" \
  -F "question=Summarize all the information"
```

## JSON Endpoint (Base64)

```bash
curl -X POST http://localhost:9999/search/document \
  -H "Content-Type: application/json" \
  -d '{
    "document": {
      "type": "base64",
      "content": "'$(base64 test-data.csv)'",
      "name": "test-data.csv"
    },
    "question": "What is the main topic?"
  }'
```

## Health Check

```bash
curl http://localhost:9999/health
```

---

**Note:** Replace `localhost:9999` with your server address and port if different.