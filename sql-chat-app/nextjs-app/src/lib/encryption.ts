import crypto from "node:crypto";

const CURRENT_VERSION = "v2";
const CURRENT_ALGORITHM = "aes-256-gcm";
const LEGACY_ALGORITHM = "aes-256-cbc";
const GCM_IV_BYTES = 12;

function readKey(name: "DB_ENCRYPTION_KEY" | "DB_ENCRYPTION_KEY_PREVIOUS"): Buffer {
    const value = process.env[name];
    if (!value) {
        throw new Error(`Server configuration error: ${name} is not set.`);
    }
    if (!/^[0-9a-fA-F]{64}$/.test(value)) {
        throw new Error(`Server configuration error: ${name} must be a 64-character hex string.`);
    }
    return Buffer.from(value, "hex");
}

function getCurrentKeyId(): string {
    const keyId = process.env.DB_ENCRYPTION_KEY_ID || "primary";
    if (!/^[A-Za-z0-9_-]{1,64}$/.test(keyId)) {
        throw new Error("Server configuration error: DB_ENCRYPTION_KEY_ID must use letters, numbers, _ or -.");
    }
    return keyId;
}

function getKeyForId(keyId: string): Buffer {
    if (keyId === getCurrentKeyId()) return readKey("DB_ENCRYPTION_KEY");

    const previousKeyId = process.env.DB_ENCRYPTION_KEY_PREVIOUS_ID || "previous";
    if (keyId === previousKeyId && process.env.DB_ENCRYPTION_KEY_PREVIOUS) {
        return readKey("DB_ENCRYPTION_KEY_PREVIOUS");
    }

    throw new Error(`Decryption failed: encryption key '${keyId}' is not configured.`);
}

/** Encrypt new values with authenticated AES-256-GCM and a versioned key ID. */
export function encrypt(text: string): string {
    const iv = crypto.randomBytes(GCM_IV_BYTES);
    const keyId = getCurrentKeyId();
    const cipher = crypto.createCipheriv(CURRENT_ALGORITHM, readKey("DB_ENCRYPTION_KEY"), iv);
    const ciphertext = Buffer.concat([cipher.update(text, "utf8"), cipher.final()]);
    const tag = cipher.getAuthTag();

    return [CURRENT_VERSION, keyId, iv.toString("hex"), tag.toString("hex"), ciphertext.toString("hex")].join(":");
}

/** Decrypt current GCM values and legacy IV:ciphertext CBC values. */
export function decrypt(encryptedText: string): string {
    if (typeof encryptedText !== "string" || encryptedText.length === 0) {
        throw new Error("Decryption failed: encrypted value is empty or invalid.");
    }

    if (encryptedText.startsWith(`${CURRENT_VERSION}:`)) {
        const parts = encryptedText.split(":");
        if (parts.length !== 5) {
            throw new Error("Decryption failed: encrypted value has an unexpected format.");
        }

        const [, keyId, ivHex, tagHex, ciphertextHex] = parts;
        if (!/^[A-Za-z0-9_-]{1,64}$/.test(keyId)
            || !/^[0-9a-fA-F]{24}$/.test(ivHex)
            || !/^[0-9a-fA-F]{32}$/.test(tagHex)
            || !/^(?:[0-9a-fA-F]{2})+$/.test(ciphertextHex)) {
            throw new Error("Decryption failed: encrypted value contains invalid data.");
        }

        try {
            const decipher = crypto.createDecipheriv(CURRENT_ALGORITHM, getKeyForId(keyId), Buffer.from(ivHex, "hex"));
            decipher.setAuthTag(Buffer.from(tagHex, "hex"));
            return Buffer.concat([
                decipher.update(Buffer.from(ciphertextHex, "hex")),
                decipher.final(),
            ]).toString("utf8");
        } catch {
            throw new Error("Decryption failed: authentication failed or the configured key is incorrect.");
        }
    }

    const parts = encryptedText.split(":");
    if (parts.length !== 2) {
        throw new Error("Decryption failed: stored value has an unexpected format.");
    }

    const [ivHex, ciphertextHex] = parts;
    if (!/^[0-9a-fA-F]{32}$/.test(ivHex)
        || !/^(?:[0-9a-fA-F]{2})+$/.test(ciphertextHex)
        || ciphertextHex.length % 32 !== 0) {
        throw new Error("Decryption failed: legacy encrypted value contains invalid data.");
    }

    // During key rotation, legacy CBC rows were encrypted with the prior key.
    const legacyKey = process.env.DB_ENCRYPTION_KEY_PREVIOUS
        ? readKey("DB_ENCRYPTION_KEY_PREVIOUS")
        : readKey("DB_ENCRYPTION_KEY");
    try {
        const decipher = crypto.createDecipheriv(LEGACY_ALGORITHM, legacyKey, Buffer.from(ivHex, "hex"));
        return Buffer.concat([
            decipher.update(Buffer.from(ciphertextHex, "hex")),
            decipher.final(),
        ]).toString("utf8");
    } catch {
        throw new Error("Decryption failed: legacy value is invalid or the configured key is incorrect.");
    }
}

/** Return true for legacy CBC values or GCM values encrypted with a prior key. */
export function needsReencryption(encryptedText: string): boolean {
    if (!encryptedText.startsWith(`${CURRENT_VERSION}:`)) return true;
    const [, keyId] = encryptedText.split(":");
    return keyId !== getCurrentKeyId();
}

/** Upgrade a legacy or previous-key value while keeping reads backward compatible. */
export function reencryptIfNeeded(encryptedText: string): string {
    return needsReencryption(encryptedText) ? encrypt(decrypt(encryptedText)) : encryptedText;
}
