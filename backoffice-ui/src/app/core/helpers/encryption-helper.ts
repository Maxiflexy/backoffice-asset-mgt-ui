import { Buffer } from 'buffer';
import * as forge from 'node-forge';
import { SessionKeyManager } from './session-key-manager';

type KeyPair = { publicKey: string; privateKey: string };

export class EncryptionUtils {
  // Convert  key string to ASN.1 format
  public static convertKeyToAsn1(publicKey: any) {
    return forge.util.decode64(publicKey);
  }

  // Generate AES key
  public static generateAESKey() {
    const keyBytes = forge.random.getBytesSync(32); // 256-bit key
    return forge.util.encode64(keyBytes);
  }

  public static reconstructKeys(exposedKey: string, delimiter: string): KeyPair {
    const parts = exposedKey.split(delimiter);

    if (parts.length !== 4) {
      throw new Error('Invalid exposed key format');
    }

    const reversed = parts.map((p) => p.split('').reverse().join(''));

    const publicKey = reversed[3] + reversed[0];
    const privateKey = reversed[2] + reversed[1];

    return { publicKey, privateKey };
  }

  private static decodeDelimiter(encoded: string): string {
    const reversed = encoded.split('').reverse().join('');

    const decoded = Buffer.from(reversed, 'base64').toString('utf-8');

    return decoded.split('').reverse().join('');
  }

  public static async generateEncryptedRequest(data: any, rsaKey: string, asqKey: string) {
    const aesKey = this.generateAESKey();

    // retrieve public key from the RSA
    const { publicKey } = EncryptionUtils.reconstructKeys(rsaKey, this.decodeDelimiter(asqKey));

    const encryptedBody = this.encryptAES(data, aesKey);

    // encrypt the aes key with RSA
    const encryptedAesKey = this.encryptRSA(aesKey, publicKey);

    return {
      body: encryptedBody,
      key: encryptedAesKey,
    };
  }

  public static async decryptEncryptedBody(
    body: string,
    secretKey: any,
    rsaKey: string,
    asqKey: string,
  ) {
    // retrieve private key from the RSA
    const { privateKey } = EncryptionUtils.reconstructKeys(rsaKey, this.decodeDelimiter(asqKey));

    // Decrypt the secret Key Using RSA
    const decryptedAesKey = this.decryptRSA(secretKey, privateKey);

    try {
      const decryptedBody = this.decryptAES(body, decryptedAesKey);

      return JSON.parse(decryptedBody);
    } catch (error) {
    }
  }

  /**
   * === RSA Helpers ===
   */
  public static toPublicPem(base64Key: string): string {
    const formatted = base64Key.match(/.{1,64}/g)?.join('\n') || base64Key;
    return `-----BEGIN PUBLIC KEY-----\n${formatted}\n-----END PUBLIC KEY-----`;
  }

  public static toPrivatePem(base64Key: string): string {
    const formatted = base64Key.match(/.{1,64}/g)?.join('\n') || base64Key;
    return `-----BEGIN PRIVATE KEY-----\n${formatted}\n-----END PRIVATE KEY-----`;
  }

  /**
   * RSA Encrypt (PKCS#1 v1.5 padding — same as crypto.constants.RSA_PKCS1_PADDING)
   */
  public static encryptRSA(data: string, base64PublicKey: string): string {
    const pem = this.toPublicPem(base64PublicKey);
    const publicKey = forge.pki.publicKeyFromPem(pem);
    const encrypted = publicKey.encrypt(data, 'RSAES-PKCS1-V1_5');
    return forge.util.encode64(encrypted);
  }

  /**
   * RSA Decrypt (PKCS#1 v1.5)
   */
  public static decryptRSA(encryptedBase64: string, base64PrivateKey: string): string {
    const pem = this.toPrivatePem(base64PrivateKey);
    const privateKey = forge.pki.privateKeyFromPem(pem);
    const encryptedBytes = forge.util.decode64(encryptedBase64);
    const decrypted = privateKey.decrypt(encryptedBytes, 'RSAES-PKCS1-V1_5');
    return decrypted;
  }

  public static encryptAES(data: string, base64Key: string): string {
    const keyBytes = forge.util.decode64(base64Key);
    const iv = forge.random.getBytesSync(16);

    const cipher = forge.cipher.createCipher('AES-CBC', keyBytes);
    cipher.start({ iv });
    cipher.update(forge.util.createBuffer(data, 'utf8'));
    cipher.finish();

    const encrypted = cipher.output.getBytes();

    // Combine IV + Ciphertext
    const combined = iv + encrypted;
    return forge.util.encode64(combined);
  }

  public static decryptAES(encryptedBase64: string, base64Key: string): string {
    const keyBytes = forge.util.decode64(base64Key);
    const combinedBytes = forge.util.decode64(encryptedBase64);

    // Split IV (first 16 bytes) and ciphertext
    const iv = combinedBytes.slice(0, 16);
    const ciphertext = combinedBytes.slice(16);

    const decipher = forge.cipher.createDecipher('AES-CBC', keyBytes);
    decipher.start({ iv });
    decipher.update(forge.util.createBuffer(ciphertext));
    decipher.finish();

    return decipher.output.toString();
  }

  public static sign(data: string): string {
    const key = SessionKeyManager.getKey();
    // Very lightweight "signature" → data + key hashed
    let hash = 0;
    const input = data + key;
    for (let i = 0; i < input.length; i++) {
      hash = (hash << 5) - hash + input.charCodeAt(i);
      hash |= 0;
    }
    return hash.toString(36); // small base36 signature
  }

  public static verify(data: string, signature: string): boolean {
    return this.sign(data) === signature;
  }
}
