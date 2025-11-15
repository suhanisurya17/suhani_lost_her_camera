# Canon PowerShot A510 Memorial Gallery

A tribute page for my lost Canon PowerShot A510, displaying photos from a Google Drive folder in the camera's LCD screen.

## Setup Instructions

To use this with Google Drive, you need to set up Google API credentials:

### 1. Create a Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the **Google Drive API**:
   - Go to "APIs & Services" > "Library"
   - Search for "Google Drive API"
   - Click "Enable"

### 2. Create OAuth 2.0 Credentials

1. Go to "APIs & Services" > "Credentials"
2. Click "Create Credentials" > "OAuth client ID"
3. Configure the consent screen if prompted
4. Choose "Web application"
5. Add authorized JavaScript origins:
   - `http://localhost:8000` (for local testing)
   - Your production URL (if deploying)
6. Add authorized redirect URIs:
   - `http://localhost:8000` (for local testing)
   - Your production URL (if deploying)
7. Copy the **Client ID**

### 3. Create an API Key

1. Go to "APIs & Services" > "Credentials"
2. Click "Create Credentials" > "API Key"
3. Copy the **API Key**
4. (Optional) Restrict the key to Google Drive API only

### 4. Update the Code

Open `script.js` and replace these lines at the top:

```javascript
const CLIENT_ID = 'YOUR_CLIENT_ID.apps.googleusercontent.com';
const API_KEY = 'YOUR_API_KEY';
```

### 5. Run the Project

You need to serve the files over HTTP (not file://):

```bash
# Using Python 3
python3 -m http.server 8000

# Using Python 2
python -m SimpleHTTPServer 8000

# Using Node.js (npx)
npx http-server -p 8000
```

Then open `http://localhost:8000` in your browser.

### 6. Use the Gallery

1. Click "Sign in with Google"
2. Authorize the app to access your Google Drive
3. Enter your Google Drive folder ID or URL
   - To get the folder ID: Open your folder in Google Drive, the URL will look like:
     `https://drive.google.com/drive/folders/ABC123xyz`
   - The folder ID is: `ABC123xyz`
4. Click "Load Photos"
5. Your photos will display in the camera's LCD screen!

## Folder Permissions

Make sure the Google Drive folder is either:
- Owned by you, or
- Shared with your Google account with at least "Viewer" access

## Features

- Displays photos from Google Drive in a Canon PowerShot A510 camera frame
- Navigate with Previous/Next buttons or arrow keys
- Beautiful fade transitions between photos
- Mobile responsive design

## Notes

- Photos are loaded directly from Google Drive (not downloaded)
- No photos are stored locally except in browser cache
- Sign in is required each time you visit (unless you keep the tab open)
