// Info: formats Google Drive file info and folder detection


// Converts a file size in bytes into a readable string.
export const formatFileSize = (bytes) => {

  if (!bytes) return '';

  const size = parseInt(bytes);
  
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;


  return `${(size / (1024 * 1024)).toFixed(1)} MB`;

};


// Formats a modified date string into a readable Indian locale date.
export const formatModifiedDate = (dateString) => {

  if (!dateString) return '';

  const date = new Date(dateString);


  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

};


// Returns an icon based on the file MIME type.
export const getFileIcon = (mimeType) => {

  if (!mimeType) return '📄';
  if (mimeType === 'application/vnd.google-apps.folder') return '📁';
  if (mimeType.includes('image')) return '🖼️';
  if (mimeType.includes('video')) return '🎥';
  if (mimeType.includes('audio')) return '🎵';
  if (mimeType.includes('pdf')) return '📕';
  if (mimeType.includes('spreadsheet') || mimeType.includes('excel')) return '📊';
  if (mimeType.includes('presentation') || mimeType.includes('powerpoint')) return '📑';
  if (mimeType.includes('document') || mimeType.includes('word')) return '📝';
  if (mimeType.includes('zip') || mimeType.includes('compressed')) return '🗜️';


  return '📄';

};

// Checks whether the MIME type represents a Google Drive folder.
export const isFolder = (mimeType) =>
  mimeType === 'application/vnd.google-apps.folder';
