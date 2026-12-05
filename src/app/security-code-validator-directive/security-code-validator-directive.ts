import { Directive, input } from '@angular/core';
import { AbstractControl, NG_VALIDATORS, ValidationErrors } from '@angular/forms';

import { getCardNetwork, getDigitsOnly } from '../utilities';

@Directive({
  selector: '[appSecurityCode]',
  providers: [{ provide: NG_VALIDATORS, useExisting: SecurityCodeValidatorDirective, multi: true }]
})
export class SecurityCodeValidatorDirective {
  public readonly number = input.required<string>({ alias: 'appSecurityCode' });

  public validate(control: AbstractControl<string>): ValidationErrors | null {
    const value = control.value;
    if (!value) {
      return null;
    }

    const sanitized = getDigitsOnly(value);
    const expectedLength = getCardNetwork(this.number()) === 'amex' ? 4 : 3;
    if (sanitized.length !== expectedLength) {
      return { incomplete: { requiredLength: expectedLength } };
    }

    return null;
  }
}
