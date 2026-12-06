import { Directive, input, OnChanges } from '@angular/core';
import { AbstractControl, NG_VALIDATORS, ValidationErrors, Validator } from '@angular/forms';

import { getCardNetwork, getDigitsOnly } from '../utilities';

@Directive({
  selector: '[appSecurityCode]',
  providers: [{ provide: NG_VALIDATORS, useExisting: SecurityCodeValidatorDirective, multi: true }]
})
export class SecurityCodeValidatorDirective implements Validator, OnChanges {
  public readonly number = input.required<string>({ alias: 'appSecurityCode' });

  private onChange?: () => void;

  public ngOnChanges(): void {
    this.onChange?.();
  }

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

  public registerOnValidatorChange(fn: () => void): void {
    this.onChange = fn;
  }
}
