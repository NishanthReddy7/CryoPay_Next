import crypto from 'crypto';

const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY; // Must be 32 bytes (256 bits) for AES-256

if (!ENCRYPTION_KEY || ENCRYPTION_KEY.length < 32) {
    console.warn("WARNING: ENCRYPTION_KEY is missing or too short in .env.local. Using a default insecure key. SET THIS FOR PRODUCTION!");
}
// Use a fixed key derived from the env var for AES-256
const key = crypto.createHash('sha256').update(String(ENCRYPTION_KEY || 'default-insecure-key-32-chars--')).digest('base64').substr(0, 32);


export function encrypt(text: string): string {
    if (!text) return '';
    try {
        const iv = crypto.randomBytes(16); // Initialization Vector
        const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
        let encrypted = cipher.update(text, 'utf8', 'hex');
        encrypted += cipher.final('hex');
        const authTag = cipher.getAuthTag();
        // Store iv and authTag with the encrypted data
        return iv.toString('hex') + ':' + encrypted + ':' + authTag.toString('hex');
    } catch (error) {
        console.error("Encryption failed:", error);
        throw new Error("Encryption process failed.");
    }
}

// Decryption function (if needed later, e.g., for exporting keys)
export function decrypt(text: string): string {
     if (!text) return '';
    try {
        const parts = text.split(':');
        if (parts.length !== 3) throw new Error("Invalid encrypted text format.");

        const iv = Buffer.from(parts[0], 'hex');
        const encryptedText = parts[1];
        const authTag = Buffer.from(parts[2], 'hex');

        const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
        decipher.setAuthTag(authTag); // Set the auth tag for verification

        let decrypted = decipher.update(encryptedText, 'hex', 'utf8');
        decrypted += decipher.final('utf8');
        return decrypted;
    } catch (error) {
        console.error("Decryption failed:", error);
        // Avoid leaking details; maybe log internally
        throw new Error("Decryption process failed. Input may be invalid or key incorrect.");
    }
}
