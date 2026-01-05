
/**
 * WealthStream Google Drive Integration Utility
 * Uses native Fetch API for maximum compatibility and to avoid GAPI client initialization issues.
 */

const FILE_NAME = 'wealthstream_backup.json';
const BASE_URL = 'https://www.googleapis.com/drive/v3/files';
const UPLOAD_URL = 'https://www.googleapis.com/upload/drive/v3/files';

/**
 * Searches for the backup file in the user's Google Drive.
 */
export async function findBackupFile(accessToken: string) {
  const query = encodeURIComponent(`name = '${FILE_NAME}' and trashed = false`);
  const response = await fetch(`${BASE_URL}?q=${query}&fields=files(id,name)&spaces=drive`, {
    headers: { Authorization: `Bearer ${accessToken}` }
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error?.message || 'Failed to search Google Drive');
  }

  const data = await response.json();
  return data.files?.[0] || null;
}

/**
 * Saves financial state to Google Drive as a JSON file.
 * Handles both creating a new file and updating an existing one.
 */
export async function saveToDrive(accessToken: string, data: any, fileId?: string) {
  const boundary = '-------wealthstream_boundary';
  const delimiter = "\r\n--" + boundary + "\r\n";
  const close_delim = "\r\n--" + boundary + "--";

  const metadata = {
    name: FILE_NAME,
    mimeType: 'application/json',
  };

  const multipartRequestBody =
    delimiter +
    'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
    JSON.stringify(metadata) +
    delimiter +
    'Content-Type: application/json\r\n\r\n' +
    JSON.stringify(data) +
    close_delim;

  const url = fileId 
    ? `${UPLOAD_URL}/${fileId}?uploadType=multipart` 
    : `${UPLOAD_URL}?uploadType=multipart`;

  const response = await fetch(url, {
    method: fileId ? 'PATCH' : 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': `multipart/related; boundary="${boundary}"`
    },
    body: multipartRequestBody
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error?.message || 'Failed to save to Drive');
  }

  return await response.json();
}

/**
 * Downloads and parses the JSON backup from Google Drive.
 */
export async function loadFromDrive(accessToken: string, fileId: string) {
  const response = await fetch(`${BASE_URL}/${fileId}?alt=media`, {
    headers: { Authorization: `Bearer ${accessToken}` }
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error?.message || 'Failed to load from Drive');
  }

  return await response.json();
}
