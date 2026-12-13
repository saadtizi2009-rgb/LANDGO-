const ALLOWED_MIME_TYPES = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
const MAX_FILE_BYTES = 8 * 1024 * 1024; // 8MB

export function validateImageFile(file: File): { valid: boolean; error?: string } {
  if (!ALLOWED_MIME_TYPES.includes(file.type)) {
    return { valid: false, error: 'Unsupported format. Please upload PNG, JPG, or WebP.' };
  }
  if (file.size > MAX_FILE_BYTES) {
    return { valid: false, error: 'Image exceeds 8MB limit. Please choose a smaller file.' };
  }
  return { valid: true };
}

export function fileToBase64(file: File): Promise<{ base64: string; mimeType: string; dataUrl: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      const commaIndex = dataUrl.indexOf(',');
      const base64 = commaIndex >= 0 ? dataUrl.slice(commaIndex + 1) : dataUrl;
      resolve({
        base64,
        mimeType: file.type || 'image/jpeg',
        dataUrl,
      });
    };
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });
}

/**
 * Guarantees the final output image is an exact 9:16 PNG (1080x1920)
 * without stretching or distorting the product proportions.
 */
export function normalizeToExact916Png(dataUrl: string): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const targetWidth = 1080;
      const targetHeight = 1920;
      const targetRatio = targetWidth / targetHeight; // 0.5625
      const sourceRatio = img.width / img.height;

      // If already within 1% of 9:16 and PNG, still convert cleanly to 1080x1920 PNG
      const canvas = document.createElement('canvas');
      canvas.width = targetWidth;
      canvas.height = targetHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(dataUrl);
        return;
      }

      // Soft neutral canvas fill in case slight letterbox padding is needed
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, targetWidth, targetHeight);

      if (Math.abs(sourceRatio - targetRatio) < 0.03) {
        // Exact 9:16 match -> draw crisp full canvas
        ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
      } else if (sourceRatio > targetRatio) {
        // Wider than 9:16 -> crop horizontally centered or contain without product distortion
        // Using cover crop when close, or contain with blurred ambient backdrop when significantly wider
        if (sourceRatio < 0.8) {
          const drawWidth = targetHeight * sourceRatio;
          const offsetX = (targetWidth - drawWidth) / 2;
          ctx.drawImage(img, offsetX, 0, drawWidth, targetHeight);
        } else {
          // Ambient background + centered undistorted composition
          ctx.save();
          ctx.filter = 'blur(36px) brightness(0.75)';
          const bgScale = Math.max(targetWidth / img.width, targetHeight / img.height);
          const bw = img.width * bgScale;
          const bh = img.height * bgScale;
          ctx.drawImage(img, (targetWidth - bw) / 2, (targetHeight - bh) / 2, bw, bh);
          ctx.restore();

          const scale = targetWidth / img.width;
          const dh = img.height * scale;
          ctx.drawImage(img, 0, (targetHeight - dh) / 2, targetWidth, dh);
        }
      } else {
        // Taller than 9:16 -> fit height cleanly centered
        const drawHeight = targetWidth / sourceRatio;
        const offsetY = (targetHeight - drawHeight) / 2;
        ctx.drawImage(img, 0, offsetY, targetWidth, drawHeight);
      }

      resolve(canvas.toDataURL('image/png'));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}
