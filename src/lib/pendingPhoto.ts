// Hands a photo picked on Home to the Analyzer. Kept in memory only, and read once.
let pending: File | null = null;

export function setPendingPhoto(file: File) { pending = file; }

export function takePendingPhoto(): File | null {
  const file = pending;
  pending = null;
  return file;
}
