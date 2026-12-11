const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_RAW_BYTES = 10 * 1024 * 1024; // 10 MB input limit

/**
 * Validates and compresses an uploaded image file into a local Data URL
 * so photos stay private on the user's device and fit comfortably in browser storage.
 */
export function processImageUpload(file, options = {}) {
  const { maxDimension = 960, quality = 0.82 } = options;

  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error('Please select an image file.'));
      return;
    }

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      reject(new Error('Unsupported format. Please upload a JPG, PNG, WebP, or GIF image.'));
      return;
    }

    if (file.size > MAX_RAW_BYTES) {
      reject(new Error('Image is too large (max 10 MB). Please choose a smaller photo.'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => {
      reject(new Error('Could not read the selected photo. Please try another image.'));
    };

    reader.onload = () => {
      const dataUrl = reader.result;
      // Preserve animated GIFs directly if reasonably small
      if (file.type === 'image/gif' && file.size < 1.5 * 1024 * 1024) {
        resolve(dataUrl);
        return;
      }

      const img = new Image();
      img.onerror = () => {
        reject(new Error('The selected file does not appear to be a valid image.'));
      };
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const compressed = canvas.toDataURL('image/jpeg', quality);
        resolve(compressed);
      };
      img.src = dataUrl;
    };

    reader.readAsDataURL(file);
  });
}
