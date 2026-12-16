import { environment } from '../../../environments/environment';

export class SessionKeyManager {
  private static keyName = environment.keyName;

  // Get or create a per-session random key
  static getKey(): string {
    let key = sessionStorage.getItem(this.keyName);
    if (!key) {
      // Rotate new key on first use
      key = this.generateKey();
      sessionStorage.setItem(this.keyName, key);
    }
    return key;
  }

  // Rotate key manually (e.g., on logout/login)
  static rotateKey(): string {
    const key = this.generateKey();
    sessionStorage.setItem(this.keyName, key);
    return key;
  }

  private static generateKey(): string {
    const buf = new Uint8Array(16);
    crypto.getRandomValues(buf);
    return Array.from(buf)
      .map((b) => b.toString(36))
      .join('');
  }
}
