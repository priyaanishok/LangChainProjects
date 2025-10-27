# Changelog

## [1.3.1] - 2025-10-26

### Fixed
- Improved PDF text extraction with better content cleaning
- Fixed binary data appearing in PDF output
- Better handling of whitespace and formatting in PDFs

### Added
- Image file support in UI (JPG, PNG, GIF, BMP, WEBP)
- Better logging for document processing

## [1.3.0] - 2025-10-26

### Added
- Modern web UI for multiple file uploads and Q&A
- Drag and drop file upload interface
- Real-time file preview and management
- Improved error handling and user feedback

### Fixed
- Document length truncation to prevent token limit errors
- Automatic content truncation for documents exceeding 30,000 characters
- Better error messages for connection and server issues

### Improvements
- Enhanced UI with gradient design and animations
- Loading states and progress indicators
- Client-side validation before submission

## [1.2.0] - 2025-10-26

### Added
- Multiple file upload support via `/api/upload-multiple` endpoint
  - Support for uploading up to 10 files simultaneously
  - Combines content from all files for comprehensive Q&A
  - Maintains file separation with clear document markers
  - Automatic cleanup of all uploaded files

### Improvements
- Enhanced document processing to handle multiple files
- Improved error handling for multi-file uploads
- Better logging for tracking multiple file operations

## [1.1.0] - 2025-10-26

### Added
- New form data upload endpoint `/api/upload` for handling file attachments
  - Supports multipart form data with file and question fields
  - Compatible with all existing file types (PDF, DOCX, CSV, text)
  - Automatic cleanup of uploaded files
- CSV file support in document loader
  - Integration with LangChain CSV loader
  - Support for parsing CSV files with proper encoding
  - Maintains text-based fallback for unsupported formats

### Dependencies Added
- `multer` and `@types/multer` for handling multipart form data
- `d3-dsv` and `@types/d3-dsv` for CSV parsing
- `cors` and `@types/cors` for CORS support

### Technical Improvements
- Added temporary file storage management in `uploads` directory
- Improved error handling for file operations
- Added CORS support for cross-origin requests

## [1.0.0] - Initial Release
- Base QA bot functionality
- Support for PDF and DOCX files
- JSON-based API endpoints
- Document loading and processing pipeline