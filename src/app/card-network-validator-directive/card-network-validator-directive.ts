import { Directive } from '@angular/core';
import { AbstractControl, NG_VALIDATORS, ValidationErrors, Validator } from '@angular/forms';

import { getCardNetwork } from '../utilities';

@Directive({
  selector: '[appCardNetwork]',
  providers: [{ provide: NG_VALIDATORS, useExisting: CardNetworkValidatorDirective, multi: true }]
})
export class CardNetworkValidatorDirective implements Validator {
  public validate(control: AbstractControl<string>): ValidationErrors | null {
    const value = control.value;

    return value && getCardNetwork(value) === 'unknown' ? { unacceptedCard: true } : null;
  }
}
