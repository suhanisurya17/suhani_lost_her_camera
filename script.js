// Google API configuration
// IMPORTANT: You need to replace these with your own credentials
const CLIENT_ID = 'YOUR_CLIENT_ID.apps.googleusercontent.com';
const API_KEY = 'YOUR_API_KEY';
const DISCOVERY_DOC = 'https://www.googleapis.com/discovery/v1/apis/drive/v3/rest';
const SCOPES = 'https://www.googleapis.com/auth/drive.readonly';

// Gallery state
let photos = [];
let currentPhotoIndex = 0;
let tokenClient;
let gapiInited = false;
let gisInited = false;

// DOM elements
const authorizeBtn = document.getElementById('authorize-btn');
const signoutBtn = document.getElementById('signout-btn');
const authSection = document.getElementById('auth-section');
const folderSection = document.getElementById('folder-section');
const loadFolderBtn = document.getElementById('load-folder-btn');
const folderIdInput = document.getElementById('folder-id');
const loading = document.getElementById('loading');
const cameraFrame = document.getElementById('camera-frame');
const currentPhoto = document.getElementById('currentPhoto');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const currentIndexSpan = document.getElementById('currentIndex');
const totalPhotosSpan = document.getElementById('totalPhotos');

// Initialize Google API
function gapiLoaded() {
    gapi.load('client', initializeGapiClient);
}

async function initializeGapiClient() {
    await gapi.client.init({
        apiKey: API_KEY,
        discoveryDocs: [DISCOVERY_DOC],
    });
    gapiInited = true;
    maybeEnableButtons();
}

function gisLoaded() {
    tokenClient = google.accounts.oauth2.initTokenClient({
        client_id: CLIENT_ID,
        scope: SCOPES,
        callback: '', // defined later
    });
    gisInited = true;
    maybeEnableButtons();
}

function maybeEnableButtons() {
    if (gapiInited && gisInited) {
        authorizeBtn.style.display = 'inline-block';

        // Check if already signed in
        if (gapi.client.getToken() !== null) {
            handleAuthSuccess();
        }
    }
}

// Handle authorization
function handleAuthClick() {
    tokenClient.callback = async (resp) => {
        if (resp.error !== undefined) {
            throw (resp);
        }
        handleAuthSuccess();
    };

    if (gapi.client.getToken() === null) {
        tokenClient.requestAccessToken({prompt: 'consent'});
    } else {
        tokenClient.requestAccessToken({prompt: ''});
    }
}

function handleAuthSuccess() {
    authorizeBtn.style.display = 'none';
    signoutBtn.style.display = 'inline-block';
    authSection.style.display = 'none';
    folderSection.style.display = 'block';
}

function handleSignoutClick() {
    const token = gapi.client.getToken();
    if (token !== null) {
        google.accounts.oauth2.revoke(token.access_token);
        gapi.client.setToken('');
    }

    authorizeBtn.style.display = 'inline-block';
    signoutBtn.style.display = 'none';
    authSection.style.display = 'block';
    folderSection.style.display = 'none';
    cameraFrame.style.display = 'none';
    photos = [];
}

// Extract folder ID from URL or use as-is
function extractFolderId(input) {
    const match = input.match(/folders\/([a-zA-Z0-9-_]+)/);
    return match ? match[1] : input;
}

// Load photos from Google Drive folder
async function loadPhotosFromFolder() {
    const input = folderIdInput.value.trim();
    if (!input) {
        alert('Please enter a folder ID or URL');
        return;
    }

    const folderId = extractFolderId(input);

    loading.style.display = 'block';
    folderSection.style.display = 'none';

    try {
        const response = await gapi.client.drive.files.list({
            q: `'${folderId}' in parents and (mimeType contains 'image/')`,
            fields: 'files(id, name, mimeType, thumbnailLink, webContentLink)',
            pageSize: 1000,
        });

        const files = response.result.files;

        if (files && files.length > 0) {
            // Get direct image URLs
            photos = files.map(file => {
                // Use webContentLink with export for better quality
                return `https://drive.google.com/uc?export=view&id=${file.id}`;
            });

            currentPhotoIndex = 0;
            loading.style.display = 'none';
            cameraFrame.style.display = 'block';
            updateDisplay();
        } else {
            alert('No images found in this folder. Make sure the folder contains images and is accessible.');
            loading.style.display = 'none';
            folderSection.style.display = 'block';
        }
    } catch (error) {
        console.error('Error loading photos:', error);
        alert('Error loading photos. Make sure the folder ID is correct and the folder is shared or you have access to it.');
        loading.style.display = 'none';
        folderSection.style.display = 'block';
    }
}

// Display current photo
function displayPhoto() {
    if (photos.length === 0) return;

    currentPhoto.classList.remove('visible');

    setTimeout(() => {
        currentPhoto.src = photos[currentPhotoIndex];

        currentPhoto.onload = () => {
            currentPhoto.classList.add('visible');
        };

        // Fallback if already cached
        if (currentPhoto.complete) {
            currentPhoto.classList.add('visible');
        }
    }, 100);

    currentIndexSpan.textContent = currentPhotoIndex + 1;
}

// Update display
function updateDisplay() {
    totalPhotosSpan.textContent = photos.length;
    if (photos.length > 0) {
        displayPhoto();
    }
}

// Navigation
prevBtn.addEventListener('click', () => {
    if (photos.length === 0) return;
    currentPhotoIndex = (currentPhotoIndex - 1 + photos.length) % photos.length;
    displayPhoto();
});

nextBtn.addEventListener('click', () => {
    if (photos.length === 0) return;
    currentPhotoIndex = (currentPhotoIndex + 1) % photos.length;
    displayPhoto();
});

// Keyboard navigation
document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') {
        prevBtn.click();
    } else if (e.key === 'ArrowRight') {
        nextBtn.click();
    }
});

// Event listeners
authorizeBtn.addEventListener('click', handleAuthClick);
signoutBtn.addEventListener('click', handleSignoutClick);
loadFolderBtn.addEventListener('click', loadPhotosFromFolder);

// Auto-load API
window.gapiLoaded = gapiLoaded;
window.gisLoaded = gisLoaded;

// Load Google Identity Services
const script = document.createElement('script');
script.src = 'https://accounts.google.com/gsi/client';
script.async = true;
script.defer = true;
script.onload = gisLoaded;
document.head.appendChild(script);

// Initialize when page loads
window.onload = gapiLoaded;
