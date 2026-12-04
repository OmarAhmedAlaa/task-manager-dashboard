import { FormControl } from '@angular/forms';
import { dueDateValidator, noWhitespaceValidator, tagsCountValidator } from './task.validators';

describe('Task Validators', () => {
  describe('noWhitespaceValidator', () => {
    const validator = noWhitespaceValidator();

    it('returns error for whitespace-only string', () => {
      expect(validator(new FormControl('   '))).toEqual({ whitespace: true });
    });

    it('returns null for non-empty trimmed string', () => {
      expect(validator(new FormControl('Valid title'))).toBeNull();
    });

    it('returns null for non-string values', () => {
      expect(validator(new FormControl(null))).toBeNull();
    });
  });

  describe('dueDateValidator', () => {
    it('rejects past dates when allowPast is false', () => {
      const validator = dueDateValidator(false);
      const yesterday = new Date(Date.now() - 86_400_000).toISOString().split('T')[0];
      expect(validator(new FormControl(yesterday))).toHaveProperty('pastDate');
    });

    it('accepts today and future dates', () => {
      const validator = dueDateValidator(false);
      const tomorrow = new Date(Date.now() + 86_400_000).toISOString().split('T')[0];
      expect(validator(new FormControl(tomorrow))).toBeNull();
    });

    it('allows past dates when allowPast is true', () => {
      const validator = dueDateValidator(true);
      expect(validator(new FormControl('2020-01-01'))).toBeNull();
    });

    it('returns invalidDate for unparseable date strings', () => {
      const validator = dueDateValidator(false);
      expect(validator(new FormControl('not-a-date'))).toEqual({ invalidDate: true });
    });
  });

  describe('tagsCountValidator', () => {
    const validator = tagsCountValidator(1, 3);

    it('returns minTags error when no valid tags exist', () => {
      expect(validator(new FormControl(['', '  ']))).toHaveProperty('minTags');
    });

    it('returns maxTags error when exceeding limit', () => {
      expect(validator(new FormControl(['A', 'B', 'C', 'D']))).toHaveProperty('maxTags');
    });

    it('returns null for valid tag counts', () => {
      expect(validator(new FormControl(['Frontend', 'Angular']))).toBeNull();
    });
  });
});
