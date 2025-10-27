# QA Bot Frontend

A beautiful, user-friendly web interface for the QA Bot API.

## Features

- 📁 **Drag & Drop File Upload** - Easy file uploading with drag and drop support
- 📎 **Multiple File Support** - Upload up to 10 files simultaneously
- 📄 **File Format Support** - PDF, DOCX, CSV, and text files
- 💬 **Interactive Q&A** - Ask questions and get instant answers
- 🎨 **Modern UI** - Clean, responsive design with smooth animations
- ⚡ **Real-time Feedback** - Loading states and error handling

## Usage

### Option 1: Open Directly in Browser

Simply open `index.html` in your web browser:

```bash
open frontend/index.html
```

### Option 2: Serve with a Local Server

Using Python:
```bash
cd frontend
python3 -m http.server 8080
```

Then visit: http://localhost:8080

Using Node.js (with http-server):
```bash
npx http-server frontend -p 8080
```

## How to Use

1. **Upload Files**
   - Click the upload area or drag and drop files
   - You can upload 1-10 files at once
   - Supported formats: PDF, DOCX, CSV, TXT

2. **Ask a Question**
   - Type your question in the text area
   - Questions can be about any content in the uploaded files

3. **Get Answer**
   - Click "Ask Question" button
   - Wait for the AI to process your files
   - View the answer in the result section

## Configuration

If your backend is running on a different port or host, update the API endpoints in `index.html`:

```javascript
const endpoint = selectedFiles.length === 1 
    ? 'http://localhost:9999/api/upload'
    : 'http://localhost:9999/api/upload-multiple';
```

Change `localhost:9999` to your backend URL.

## Screenshots

The UI includes:
- Beautiful gradient header
- Drag & drop upload area
- File list with remove buttons
- Question input field
- Loading spinner
- Result display area

## Requirements

- Modern web browser (Chrome, Firefox, Safari, Edge)
- Backend API running on the configured port

## Browser Compatibility

- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+