import { APP_VERSION, WorkspaceMode, isValidHubData } from './storage';
import { LiteracyHubData } from '../types/literacy';

export interface EncryptedBackupEnvelope {
  encrypted: true;
  salt: string;
  iv: string;
  ciphertext: string;
  algorithm?: 'AES-GCM';
  kdf?: 'PBKDF2-SHA256';
  iterations?: number;
  appVersion?: string;
}

export interface PlainBackupEnvelope {
  encrypted?: false;
  appVersion: string;
  exportedAt: string;
  workspaceMode: WorkspaceMode;
  data: LiteracyHubData;
}

export interface BackupWritableStream {
  write: (data: string | Blob) => Promise<void>;
  close: () => Promise<void>;
}

export interface BackupFileHandle {
  name: string;
  createWritable: () => Promise<BackupWritableStream>;
}

interface SaveFilePickerWindow extends Window {
  showSaveFilePicker?: (options?: {
    suggestedName?: string;
    types?: Array<{
      description?: string;
      accept: Record<string, string[]>;
    }>;
  }) => Promise<BackupFileHandle>;
}

const PBKDF2_ITERATIONS = 250_000;
const SALT_BYTES = 16;
const IV_BYTES = 12;

function bytesToBase64(bytes: Uint8Array): string {
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...slice);
  }
  return btoa(binary);
}

function base64ToBytes(base64: string): Uint8Array<ArrayBuffer> {
  const binary = atob(base64);
  const buffer = new ArrayBuffer(binary.length);
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function deriveAesKey(
  passphrase: string,
  salt: Uint8Array<ArrayBuffer>,
  iterations: number = PBKDF2_ITERATIONS,
): Promise<CryptoKey> {
  if (!window.crypto?.subtle) {
    throw new Error(
      'Web Crypto API is unavailable in this browser context. Encrypted backups require HTTPS or localhost.',
    );
  }
  const encoder = new TextEncoder();
  const baseKey = await window.crypto.subtle.importKey(
    'raw',
    encoder.encode(passphrase),
    'PBKDF2',
    false,
    ['deriveKey'],
  );

  return window.crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt,
      iterations,
      hash: 'SHA-256',
    },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}

export function isEncryptedBackupEnvelope(
  value: unknown,
): value is EncryptedBackupEnvelope {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Partial<EncryptedBackupEnvelope>;
  return (
    candidate.encrypted === true &&
    typeof candidate.salt === 'string' &&
    typeof candidate.iv === 'string' &&
    typeof candidate.ciphertext === 'string'
  );
}

export function extractValidatedWorkspaceData(parsed: unknown): LiteracyHubData {
  if (isValidHubData(parsed)) {
    return parsed;
  }
  if (
    parsed &&
    typeof parsed === 'object' &&
    'data' in parsed &&
    isValidHubData((parsed as { data: unknown }).data)
  ) {
    return (parsed as { data: LiteracyHubData }).data;
  }
  throw new Error(
    'This file is not a valid NI Literacy Support Hub workspace backup.',
  );
}

export function buildBackupFilename(
  mode: WorkspaceMode,
  encrypted: boolean,
): string {
  const dateStamp = new Date().toISOString().slice(0, 10);
  const suffix = encrypted ? 'encrypted' : 'backup';
  return `st-kierans-literacy-${mode}-${suffix}-${dateStamp}.json`;
}

export function serializeWorkspaceJson(
  data: LiteracyHubData,
  mode: WorkspaceMode,
): string {
  const envelope: PlainBackupEnvelope = {
    encrypted: false,
    appVersion: APP_VERSION,
    exportedAt: new Date().toISOString(),
    workspaceMode: mode,
    data,
  };
  return JSON.stringify(envelope, null, 2);
}

function triggerJsonDownload(content: string, filename: string): void {
  const blob = new Blob([content], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function exportPlainJsonBackup(
  data: LiteracyHubData,
  mode: WorkspaceMode,
): void {
  const json = serializeWorkspaceJson(data, mode);
  triggerJsonDownload(json, buildBackupFilename(mode, false));
}

export function parsePlainJsonBackup(jsonText: string): LiteracyHubData {
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    throw new Error('Could not parse JSON file. Please check the file format.');
  }

  if (isEncryptedBackupEnvelope(parsed)) {
    throw new Error(
      'This file is an encrypted backup. Use the Encrypted Backup Import section with your passphrase instead.',
    );
  }

  return extractValidatedWorkspaceData(parsed);
}

export async function encryptWorkspaceData(
  data: LiteracyHubData,
  passphrase: string,
): Promise<EncryptedBackupEnvelope> {
  const trimmed = passphrase.trim();
  if (trimmed.length < 4) {
    throw new Error('Please enter a passphrase of at least 4 characters.');
  }
  if (!window.crypto?.subtle) {
    throw new Error(
      'Web Crypto API is unavailable in this browser context.',
    );
  }

  const saltBuffer = new ArrayBuffer(SALT_BYTES);
  const salt = new Uint8Array(saltBuffer);
  window.crypto.getRandomValues(salt);

  const ivBuffer = new ArrayBuffer(IV_BYTES);
  const iv = new Uint8Array(ivBuffer);
  window.crypto.getRandomValues(iv);

  const key = await deriveAesKey(trimmed, salt, PBKDF2_ITERATIONS);
  const plaintextBytes = new TextEncoder().encode(JSON.stringify(data));

  const ciphertextBuffer = await window.crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    plaintextBytes,
  );

  return {
    encrypted: true,
    salt: bytesToBase64(salt),
    iv: bytesToBase64(iv),
    ciphertext: bytesToBase64(new Uint8Array(ciphertextBuffer)),
    algorithm: 'AES-GCM',
    kdf: 'PBKDF2-SHA256',
    iterations: PBKDF2_ITERATIONS,
    appVersion: APP_VERSION,
  };
}

export async function decryptWorkspaceData(
  envelope: EncryptedBackupEnvelope,
  passphrase: string,
): Promise<LiteracyHubData> {
  const trimmed = passphrase.trim();
  if (!trimmed) {
    throw new Error('Please enter the backup passphrase to decrypt this file.');
  }

  const salt = base64ToBytes(envelope.salt);
  const iv = base64ToBytes(envelope.iv);
  const ciphertext = base64ToBytes(envelope.ciphertext);
  const iterations =
    typeof envelope.iterations === 'number' && envelope.iterations >= 100_000
      ? envelope.iterations
      : PBKDF2_ITERATIONS;

  const key = await deriveAesKey(trimmed, salt, iterations);

  let decryptedBuffer: ArrayBuffer;
  try {
    decryptedBuffer = await window.crypto.subtle.decrypt(
      { name: 'AES-GCM', iv },
      key,
      ciphertext,
    );
  } catch {
    throw new Error(
      'Decryption failed. Please check that your passphrase is correct and the file has not been altered.',
    );
  }

  const decodedText = new TextDecoder().decode(decryptedBuffer);
  let parsed: unknown;
  try {
    parsed = JSON.parse(decodedText);
  } catch {
    throw new Error('Decrypted backup content is not valid JSON.');
  }

  return extractValidatedWorkspaceData(parsed);
}

export async function exportEncryptedBackup(
  data: LiteracyHubData,
  passphrase: string,
  mode: WorkspaceMode,
): Promise<void> {
  const envelope = await encryptWorkspaceData(data, passphrase);
  triggerJsonDownload(
    JSON.stringify(envelope, null, 2),
    buildBackupFilename(mode, true),
  );
}

export async function importEncryptedBackupText(
  jsonText: string,
  passphrase: string,
): Promise<LiteracyHubData> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    throw new Error('Could not parse the selected file as JSON.');
  }

  if (!isEncryptedBackupEnvelope(parsed)) {
    throw new Error(
      'This file does not appear to be an encrypted backup. Try Plain JSON Import instead.',
    );
  }

  return decryptWorkspaceData(parsed, passphrase);
}

export function isFileSystemAccessSupported(): boolean {
  const win = window as SaveFilePickerWindow;
  return typeof win.showSaveFilePicker === 'function';
}

export async function selectBackupFile(
  suggestedName = 'st-kierans-literacy-autosave.json',
): Promise<BackupFileHandle | null> {
  const win = window as SaveFilePickerWindow;
  if (typeof win.showSaveFilePicker !== 'function') {
    throw new Error(
      'Automatic local file linking is not supported in this browser (use Chrome or Edge on desktop, or download a manual backup instead).',
    );
  }

  try {
    const handle = await win.showSaveFilePicker({
      suggestedName,
      types: [
        {
          description: 'NI Literacy Support Hub JSON Backup',
          accept: { 'application/json': ['.json'] },
        },
      ],
    });
    return handle;
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      return null;
    }
    if (error instanceof DOMException && error.name === 'SecurityError') {
      throw new Error(
        'File picker was blocked by the embedded preview frame. Open the app in a standalone browser tab to link a OneDrive/C2k auto-save file, or use manual export above.',
      );
    }
    throw new Error(
      'Could not link a local backup file. You can still use one-click JSON or Encrypted Export at any time.',
    );
  }
}

export async function writeBackupToFile(
  handle: BackupFileHandle,
  data: LiteracyHubData,
  mode: WorkspaceMode,
): Promise<void> {
  const writable = await handle.createWritable();
  try {
    const json = serializeWorkspaceJson(data, mode);
    await writable.write(json);
  } finally {
    await writable.close();
  }
}
