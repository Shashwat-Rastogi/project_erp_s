export const MAX_ASSIGNMENT_FILE_BYTES = 10 * 1024 * 1024 // 10 MB

const DOCX_MIME = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
const PDF_MIME = 'application/pdf'

function hasPdfSignature(bytes) {
  return (
    bytes.length >= 5 &&
    bytes[0] === 0x25 && // %
    bytes[1] === 0x50 && // P
    bytes[2] === 0x44 && // D
    bytes[3] === 0x46 && // F
    bytes[4] === 0x2d // -
  )
}

function hasZipSignature(bytes) {
  return (
    bytes.length >= 4 &&
    bytes[0] === 0x50 && // P
    bytes[1] === 0x4b && // K
    bytes[2] === 0x03 &&
    bytes[3] === 0x04
  )
}

/**
 * Inspects ZIP Central Directory entries in an ArrayBuffer to verify
 * genuine DOCX structure (`[Content_Types].xml` and at least one `word/` entry).
 */
function hasDocxZipEntries(buffer) {
  const bytes = new Uint8Array(buffer)
  const view = new DataView(buffer)

  // Locate End of Central Directory (EOCD) signature 0x06054b50 near the end of the file.
  const minOffset = Math.max(0, bytes.length - 65557)
  let eocdOffset = -1
  for (let i = bytes.length - 22; i >= minOffset; i -= 1) {
    if (view.getUint32(i, true) === 0x06054b50) {
      eocdOffset = i
      break
    }
  }
  if (eocdOffset === -1) return false

  const totalEntries = view.getUint16(eocdOffset + 10, true)
  const cdOffset = view.getUint32(eocdOffset + 16, true)
  if (cdOffset >= bytes.length) return false

  const decoder = new TextDecoder('utf-8', { fatal: false })
  let cursor = cdOffset
  let foundContentTypes = false
  let foundWordFolder = false

  for (let idx = 0; idx < totalEntries && cursor + 46 <= bytes.length; idx += 1) {
    if (view.getUint32(cursor, true) !== 0x02014b50) break

    const nameLen = view.getUint16(cursor + 28, true)
    const extraLen = view.getUint16(cursor + 30, true)
    const commentLen = view.getUint16(cursor + 32, true)
    const nameStart = cursor + 46
    const nameEnd = nameStart + nameLen
    if (nameEnd > bytes.length) break

    const entryName = decoder.decode(bytes.subarray(nameStart, nameEnd))
    if (entryName === '[Content_Types].xml') {
      foundContentTypes = true
    }
    if (entryName.startsWith('word/')) {
      foundWordFolder = true
    }
    if (foundContentTypes && foundWordFolder) {
      return true
    }

    cursor = nameEnd + extraLen + commentLen
  }

  return foundContentTypes && foundWordFolder
}

export function sanitizeFileName(name) {
  return String(name || 'attachment')
    .split('')
    .filter((ch) => ch.charCodeAt(0) >= 32)
    .join('')
    .replace(/[<>:"/\\|?*]/g, '_')
    .trim()
    .slice(0, 140)
}

export async function validateAssignmentFile(file) {
  if (!file) {
    return { valid: false, error: 'Please select a PDF or DOCX file.' }
  }
  if (file.size === 0) {
    return { valid: false, error: 'The selected file is empty.' }
  }
  if (file.size > MAX_ASSIGNMENT_FILE_BYTES) {
    return { valid: false, error: 'File size exceeds the 10 MB limit.' }
  }

  const sanitizedName = sanitizeFileName(file.name)
  const lower = sanitizedName.toLowerCase()
  const ext = lower.includes('.') ? lower.split('.').pop() : ''

  if (ext !== 'pdf' && ext !== 'docx') {
    return { valid: false, error: 'Only PDF (.pdf) and Word (.docx) files are allowed.' }
  }

  const buffer = await file.arrayBuffer()
  const bytes = new Uint8Array(buffer)

  if (ext === 'pdf') {
    if (file.type && file.type !== PDF_MIME) {
      return { valid: false, error: 'Invalid MIME type for a PDF document.' }
    }
    if (!hasPdfSignature(bytes)) {
      return {
        valid: false,
        error: 'File content does not match a valid PDF signature (%PDF-).',
      }
    }
    return {
      valid: true,
      fileType: 'pdf',
      mimeType: PDF_MIME,
      sanitizedName,
      sizeBytes: file.size,
      blob: new Blob([buffer], { type: PDF_MIME }),
    }
  }

  if (file.type && file.type !== DOCX_MIME && file.type !== 'application/octet-stream') {
    return { valid: false, error: 'Invalid MIME type for a DOCX document.' }
  }
  if (!hasZipSignature(bytes) || !hasDocxZipEntries(buffer)) {
    return {
      valid: false,
      error: 'Invalid DOCX file: missing required [Content_Types].xml or word/ ZIP entries.',
    }
  }

  return {
    valid: true,
    fileType: 'docx',
    mimeType: DOCX_MIME,
    sanitizedName,
    sizeBytes: file.size,
    blob: new Blob([buffer], { type: DOCX_MIME }),
  }
}
