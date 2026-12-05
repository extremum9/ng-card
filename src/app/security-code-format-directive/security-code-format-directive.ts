import { Directive, ElementRef, inject, input } from '@angular/core';
import { NgControl } from '@angular/forms';

import { getCardNetwork, getDigitsOnly } from '../utilities';

const formatSecurityCode = (value: string, number: string): string => {
  const network = getCardNetwork(number);

  return getDigitsOnly(value).slice(0, network === 'amex' ? 4 : 3);
};

@Directive({
  selector: '[appSecurityCodeFormat]',
  host: {
    '(input)': 'onInput()'
  }
})
export class SecurityCodeFormatDirective {
  private readonly elementRef = inject<ElementRef<HTMLInputElement>>(ElementRef);
  private readonly ngControl = inject(NgControl, { optional: true, self: true });

  public readonly number = input.required<string>({ alias: 'appSecurityCodeFormat' });

  protected onInput(): void {
    const element = this.elementRef.nativeElement;
    const { value, selectionStart: caretIndex } = element;
    if (caretIndex === null) {
      return;
    }
    const formattedValue = formatSecurityCode(value, this.number());
    element.value = formattedValue;
    element.setSelectionRange(caretIndex, caretIndex);
    this.ngControl?.control?.setValue(formattedValue);
  }
}
