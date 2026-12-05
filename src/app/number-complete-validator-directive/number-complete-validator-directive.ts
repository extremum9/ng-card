import { Directive } from '@angular/core';
import { AbstractControl, NG_VALIDATORS, ValidationErrors, Validator } from '@angular/forms';

import { getCardNetwork, getDigitsOnly } from '../utilities';

@Directive({
  selector: '[appNumberComplete]',
  providers: [
    { provide: NG_VALIDATORS, useExisting: NumberCompleteValidatorDirective, multi: true }
  ]
})
export class NumberCompleteValidatorDirective implements Validator {
  public validate(control: AbstractControl<string>): ValidationErrors | null {
    const value = control.value;
    if (!value) {
      return null;
    }
    const sanitized = getDigitsOnly(value);
    const expectedLength = getCardNetwork(sanitized) === 'amex' ? 15 : 16;

    return sanitized.length !== expectedLength ? { numberIncomplete: true } : null;
  }
}
