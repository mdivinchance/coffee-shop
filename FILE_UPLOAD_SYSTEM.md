# Menu Item Image Upload System

## Overview
This document describes the complete file upload system implemented for menu item images in the Novaterra Coffee website. The system allows administrators to upload images directly from their computer instead of providing URLs.

## Features

### ✅ **Frontend Features**
- **Drag & Drop Interface**: Users can drag images directly onto the upload area
- **File Validation**: Client-side validation for file type, size, and dimensions
- **Image Preview**: Shows preview of selected image before upload
- **Progress Feedback**: Visual feedback during upload process
- **Error Handling**: Clear error messages with auto-reset functionality
- **Persistent State**: Images are properly maintained when editing existing menu items

### ✅ **Backend Features**
- **File Processing**: Automatic image resizing and optimization using Sharp
- **Security**: File type validation, size limits, and admin authentication
- **Storage Management**: Organized file storage with unique naming
- **Cleanup System**: Automatic cleanup of unused uploaded images
- **Error Handling**: Comprehensive error handling and logging

## Technical Implementation

### **File Upload Endpoint**
```
POST /api/upload/image
```
- **Authentication**: Requires admin login
- **File Size Limit**: 20MB maximum
- **Supported Formats**: JPEG, PNG, GIF, WebP
- **Processing**: Resizes to 400x300px with quality optimization
- **Response**: Returns image URL for database storage

### **File Cleanup Endpoint**
```
POST /api/upload/cleanup
```
- **Purpose**: Removes unused uploaded images
- **Safety**: Only removes processed images not referenced in database
- **Response**: Returns count of deleted files

### **File Storage Structure**
```
backend/public/uploads/
├── menu-[timestamp]-[random].jpg     (original uploads)
├── processed-menu-[timestamp]-[random].jpg  (optimized images)
└── ...
```

## Configuration

### **File Size Limits**
- **Frontend Validation**: 20MB
- **Backend Validation**: 20MB
- **Server Configuration**: Configured in multer middleware

### **Image Processing Settings**
- **Dimensions**: 400x300px (cover fit)
- **JPEG Quality**: 85% with progressive encoding
- **PNG Quality**: 90% with compression level 6

### **Security Settings**
- **File Type Validation**: Both client and server-side
- **Filename Sanitization**: Automatic unique naming
- **Admin Authentication**: Required for all upload operations

## Usage Instructions

### **For Administrators**

1. **Adding New Menu Item with Image**:
   - Click "Add Item" button
   - Fill in menu item details
   - Click upload area or drag image file
   - Wait for upload confirmation
   - Save menu item

2. **Editing Existing Menu Item**:
   - Click "Edit" on menu item
   - Existing image will be shown if available
   - To replace: click upload area and select new image
   - To remove: click "Remove Image" button
   - Save changes

3. **Cleaning Up Unused Images**:
   - Click "Cleanup Images" button
   - Confirm deletion of unused files
   - System will remove orphaned image files

### **File Requirements**
- **Format**: JPEG, PNG, GIF, or WebP
- **Size**: Maximum 20MB
- **Dimensions**: Minimum 100x100px recommended
- **Quality**: Higher quality images will be optimized automatically

## Error Handling

### **Common Upload Errors**
- **"Invalid file type"**: File is not a supported image format
- **"File too large"**: File exceeds 20MB limit
- **"Image too small"**: Image dimensions below 100x100px
- **"Upload failed"**: Network or server error during upload

### **Troubleshooting**
1. **Upload fails**: Check internet connection and file format
2. **Image not showing**: Refresh page and check if upload completed
3. **File too large**: Compress image or use different file
4. **Permission errors**: Ensure admin login is active

## Maintenance

### **Regular Maintenance Tasks**
1. **Image Cleanup**: Run cleanup function monthly to remove unused files
2. **Storage Monitoring**: Monitor upload directory size
3. **Backup**: Include uploads directory in backup procedures

### **File System Permissions**
- Upload directory must be writable by Node.js process
- Static file serving must be configured for `/uploads/` path

## API Reference

### **Upload Image**
```javascript
POST /api/upload/image
Content-Type: multipart/form-data

FormData:
- image: File (required)

Response:
{
  "success": true,
  "message": "Image uploaded and processed successfully",
  "imageUrl": "/uploads/processed-menu-1234567890-123456789.jpg",
  "filename": "processed-menu-1234567890-123456789.jpg",
  "originalName": "coffee-image.jpg"
}
```

### **Cleanup Images**
```javascript
POST /api/upload/cleanup

Response:
{
  "success": true,
  "message": "Cleanup completed. Deleted 5 unused images.",
  "deletedCount": 5,
  "unusedFiles": ["processed-menu-old1.jpg", "processed-menu-old2.jpg"]
}
```

## Dependencies

### **Backend Dependencies**
- `multer`: File upload handling
- `sharp`: Image processing and optimization
- `express`: Web framework
- `path`: File path utilities
- `fs`: File system operations

### **Frontend Dependencies**
- Modern browser with File API support
- Drag & Drop API support
- Fetch API for uploads

## Security Considerations

### **Implemented Security Measures**
- File type validation (MIME type checking)
- File size limits
- Admin authentication required
- Unique filename generation
- Directory traversal prevention
- Input sanitization

### **Additional Recommendations**
- Regular security updates for dependencies
- Monitor upload directory for suspicious files
- Implement rate limiting for upload endpoints
- Consider virus scanning for uploaded files

## Performance Optimization

### **Current Optimizations**
- Image compression and resizing
- Progressive JPEG encoding
- Efficient file storage structure
- Cleanup system for unused files

### **Future Improvements**
- CDN integration for image serving
- WebP format conversion for better compression
- Lazy loading for image previews
- Thumbnail generation for admin interface
