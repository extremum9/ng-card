import { Directive } from '@angular/core';
import { AbstractControl, NG_VALIDATORS, ValidationErrors, Validator } from '@angular/forms';

import { getDigitsOnly } from '../utilities';

const EXPIRATION_YEAR_THRESHOLD = 10;

const expirationDateComplete = (value: string): boolean => getDigitsOnly(value).length === 4;

@Directive({
  selector: '[appExpirationDate]',
  providers: [
    { provide: NG_VALIDATORS, useExisting: ExpirationDateValidatorDirective, multi: true }
  ]
})
export class ExpirationDateValidatorDirective implements Validator {
  public validate(control: AbstractControl<string>): ValidationErrors | null {
    const value = control.value;
    if (!value) {
      return null;
    }

    if (!expirationDateComplete(value)) {
      return { incomplete: true };
    }

    const sanitized = getDigitsOnly(value);
    const month = +sanitized.slice(0, 2);
    if (month < 1 || month > 12) {
      return { invalidMonth: true };
    }

    const year = +sanitized.slice(2, 4) + 2000;
    const currentDate = new Date();
    const currentYear = currentDate.getFullYear();
    const maxExpirationYear = currentYear + EXPIRATION_YEAR_THRESHOLD;
    if (year > maxExpirationYear) {
      return { invalidYear: true };
    }

    const currentMonth = currentDate.getMonth() + 1;
    if (year < currentYear || (year === currentYear && month < currentMonth)) {
      return { expired: true };
    }

    return null;
  }
}
