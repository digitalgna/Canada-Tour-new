# cPanel Upload Configuration Guide

## Problem
Getting HTTP 500 error when uploading files on cPanel shared hosting.

## Solution

The upload directory path needs to be configured for your cPanel hosting environment.

### Option 1: Use Environment Variable (Recommended)

1. **Find your uploads directory path:**
   - In cPanel, navigate to File Manager
   - Find where your backend code is located (usually in a subdirectory like `backend/` or `api/`)
   - Create or locate the `uploads` folder in your `public_html` directory
   - Note the full absolute path (e.g., `/home/username/public_html/uploads`)

2. **Set the environment variable:**
   - In your backend `.env` file, add:
   ```env
   UPLOADS_DIR=/home/username/public_html/uploads
   ```
   - Replace `/home/username/public_html/uploads` with your actual path

3. **Create the uploads directory:**
   - In cPanel File Manager, create the `uploads` directory in `public_html`
   - Set permissions to `755` (readable/writable by owner, readable by others)

### Option 2: Automatic Detection

The code will automatically try to detect the correct path:
1. First tries: `frontend/public/uploads` (default)
2. Then tries: `public_html/uploads` (cPanel default)
3. Falls back to: `backend/uploads` (relative to backend)

### Verify Configuration

1. **Check server logs** when starting the backend:
   - You should see: `✅ Using uploads directory: /path/to/uploads`
   - If you see errors, the path needs adjustment

2. **Test upload:**
   - Try uploading a small image file
   - Check if the file appears in the uploads directory
   - Check server error logs if it still fails

### Common Issues

1. **Permission Errors:**
   - Set uploads directory permissions to `755`
   - Ensure the web server user can write to the directory

2. **Path Not Found:**
   - Use absolute path in `UPLOADS_DIR` environment variable
   - Verify the path exists in cPanel File Manager

3. **File Size Limits:**
   - Default limit is 10MB
   - Check PHP `upload_max_filesize` and `post_max_size` in cPanel
   - May need to increase in `.htaccess` or PHP settings

### Server Logs

Check your server error logs in cPanel to see the exact error message. The improved error handling will now show:
- Directory creation attempts
- File upload details
- Specific error messages

### Quick Fix

If you're unsure of the exact path, try this in your backend `.env`:

```env
UPLOADS_DIR=/home/yourusername/public_html/uploads
```

Replace `yourusername` with your cPanel username (usually visible in the cPanel URL or File Manager path).

