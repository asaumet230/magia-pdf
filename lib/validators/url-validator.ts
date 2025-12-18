// Single Responsibility: Solo valida URLs
export class UrlValidator {
  private static readonly URL_PATTERN = /^https?:\/\/.+/i;

  static isValid(url: string): boolean {
    if (!url || url.trim() === '') {
      return false;
    }

    try {
      new URL(url);
      return this.URL_PATTERN.test(url);
    } catch {
      return false;
    }
  }

  static normalize(url: string): string {
    const trimmed = url.trim();
    if (!trimmed.startsWith('http')) {
      return `https://${trimmed}`;
    }
    return trimmed;
  }
}
