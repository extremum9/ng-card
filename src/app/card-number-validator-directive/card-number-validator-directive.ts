import { Directive } from '@angular/core';
import { AbstractControl, NG_VALIDATORS, ValidationErrors, Validator } from '@angular/forms';

import { getCardNetwork, getDigitsOnly } from '../utilities';

const numberComplete = (value: string): boolean => {
  const sanitized = getDigitsOnly(value);
  const expectedLength = getCardNetwork(sanitized) === 'amex' ? 15 : 16;

  return sanitized.length === expectedLength;
};

const luhnValid = (value: string): boolean => {
  const sanitized = getDigitsOnly(value);
  let sum = 0;
  let even = false;
  for (let index = sanitized.length - 1; index >= 0; index--) {
    let digit = +sanitized[index];
    if (even && (digit *= 2) > 9) {
      digit -= 9;
    }
    sum += digit;
    even = !even;
  }

  return sum % 10 === 0;
};

@Directive({
  selector: '[appCardNumber]',
  providers: [{ provide: NG_VALIDATORS, useExisting: CardNumberValidatorDirective, multi: true }]
})
export class CardNumberValidatorDirective implements Validator {
  public validate(control: AbstractControl<string>): ValidationErrors | null {
    const value = control.value;
    if (!value) {
      return null;
    }

    if (getCardNetwork(value) === 'unknown') {
      return { unacceptedCard: true };
    }

    if (!numberComplete(value)) {
      return { incomplete: true };
    }

    if (!luhnValid(value)) {
      return { invalid: true };
    }

    return null;
  }
}
