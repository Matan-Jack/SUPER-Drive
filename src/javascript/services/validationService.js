// services/validationService.js

// --- Validation Constants from Frontend ---
const dataUrlRe = /^data:(image\/(png|jpeg|jpg|gif|webp));base64,(.+)$/i;
const MAX_IMAGE_BYTES = 2 * 1024 * 1024; // 2MB

/**
 * Validates and parses an image data URL.
 * Throws an error if validation fails.
 * 
 * @param {string} imageDataUrl The full data URL string for the image.
 * @returns {{mimeType: string, content: string}} The parsed mimeType and base64 content.
 */
function validateAndParseImageDataUrl(imageDataUrl) {
    if (!imageDataUrl || typeof imageDataUrl !== 'string') {
        throw new Error('Image data URL is required and must be a string.');
    }

    const matches = imageDataUrl.match(dataUrlRe);
    if (!matches) {
        throw new Error('Invalid image format. Must be a data URL (png/jpg/jpeg/gif/webp).');
    }
    
    const mimeType = matches[1];
    const content = matches[3];
    
    if (!content) {
        throw new Error('Image content cannot be empty.');
    }

    const decodedSize = Buffer.from(content, 'base64').length;

    if (decodedSize > MAX_IMAGE_BYTES) {
        throw new Error('Image is too large (max 2MB).');
    }
    if (decodedSize === 0) {
        throw new Error('Image content cannot be empty.');
    }

    return { mimeType, content };
}

module.exports = {
    validateAndParseImageDataUrl,
    // Exporting regex and constants for potential use in other parts of the backend if needed
    usernameRe: /^[A-Za-z][A-Za-z0-9_]*$/,
    passwordRe: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[^\s]+$/,
};
