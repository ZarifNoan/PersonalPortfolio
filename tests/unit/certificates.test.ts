import { describe, it, expect } from 'vitest';
import { parseCertificateTab } from '../../src/scripts/certificates';

describe('parseCertificateTab', () => {
  it('defaults to skills when tab param is absent or unknown', () => {
    expect(parseCertificateTab('')).toBe('skills');
    expect(parseCertificateTab('?tab=')).toBe('skills');
    expect(parseCertificateTab('?tab=other')).toBe('skills');
  });

  it('recognizes skills and literacy case-insensitively', () => {
    expect(parseCertificateTab('?tab=skills')).toBe('skills');
    expect(parseCertificateTab('?tab=literacy')).toBe('literacy');
    expect(parseCertificateTab('?tab=LiTeRaCy')).toBe('literacy');
  });
});
