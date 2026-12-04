import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/**
 * Validates that a text control contains non-whitespace characters.
 */
export function noWhitespaceValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (typeof control.value !== 'string') {
      return null;
    }
    const isWhitespaceOnly = control.value.trim().length === 0;
    return isWhitespaceOnly ? { whitespace: true } : null;
  };
}

/**
 * Validates that a due date string (YYYY-MM-DD) is today or in the future.
 * Allows past dates when `allowPast` is true (e.g., when editing existing overdue tasks).
 */
export function dueDateValidator(allowPast = false): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const raw = control.value;
    if (!raw) {
      return null;
    }

    const parsed = new Date(raw);
    if (Number.isNaN(parsed.getTime())) {
      return { invalidDate: true };
    }

    if (allowPast) {
      return null;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    parsed.setHours(0, 0, 0, 0);

    return parsed < today ? { pastDate: { minDate: today.toISOString().split('T')[0] } } : null;
  };
}

/**
 * Validates that a dynamic tags FormArray has between `min` and `max` non-empty tags.
 */
export function tagsCountValidator(min = 1, max = 5): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;
    if (!Array.isArray(value)) {
      return null;
    }
    const validTags = value.filter((t) => typeof t === 'string' && t.trim().length > 0);
    if (validTags.length < min) {
      return { minTags: { required: min, actual: validTags.length } };
    }
    if (validTags.length > max) {
      return { maxTags: { allowed: max, actual: validTags.length } };
    }
    return null;
  };
}
