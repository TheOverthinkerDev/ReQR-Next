import QRCode from 'qrcode';

export type QRModule = {
  x: number;
  y: number;
  isDark: boolean;
  isFinderPattern: boolean;
  isAlignmentPattern: boolean;
};

export type QRMatrix = {
  size: number;
  modules: QRModule[][];
};

/**
 * Generates a QR code matrix for the given text with Error Correction Level H.
 */
export function generateQRMatrix(text: string): QRMatrix {
  // Always use Level H (30%) for maximum error correction, 
  // which is required when applying custom shapes/logos to ensure scannability.
  const qr = QRCode.create(text, { errorCorrectionLevel: 'H' });
  const size = qr.modules.size;
  const data = qr.modules.data;

  const modules: QRModule[][] = [];

  for (let y = 0; y < size; y++) {
    const row: QRModule[] = [];
    for (let x = 0; x < size; x++) {
      const isDark = data[y * size + x] === 1;

      // The 3 Finder Patterns are always 7x7 squares at the corners.
      const isTopLeft = x < 7 && y < 7;
      const isTopRight = x >= size - 7 && y < 7;
      const isBottomLeft = x < 7 && y >= size - 7;
      const isFinderPattern = isTopLeft || isTopRight || isBottomLeft;

      // Note: Alignment patterns are more complex to locate dynamically 
      // without re-implementing QR standard logic, but they are generally small.
      // For this project, we prioritize the 3 main Finder Patterns.
      const isAlignmentPattern = false; // Placeholder if needed later

      row.push({ x, y, isDark, isFinderPattern, isAlignmentPattern });
    }
    modules.push(row);
  }

  return { size, modules };
}
