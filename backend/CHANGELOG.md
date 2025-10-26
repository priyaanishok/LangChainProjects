# Changelog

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