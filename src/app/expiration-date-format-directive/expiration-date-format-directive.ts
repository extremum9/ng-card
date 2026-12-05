import { Directive, ElementRef, inject } from '@angular/core';
import { NgControl } from '@angular/forms';

import { countDigitsBeforeCaret, getCaretIndex, getDigitsOnly } from '../utilities';

const formatExpirationDate = (value: string): string =>
  getDigitsOnly(value)
    .replace(/^(\d{2})/, '$1 / ')
    .slice(0, 7);

@Directive({
  selector: '[appExpirationDateFormat]',
  host: {
    '(input)': 'onInput()'
  }
})
export class ExpirationDateFormatDirective {
  private readonly elementRef = inject<ElementRef<HTMLInputElement>>(ElementRef);
  private readonly ngControl = inject(NgControl, { optional: true, self: true });
  private lastValue = '';

  protected onInput(): void {
    const element = this.elementRef.nativeElement;
    let { value, selectionStart: caretIndex } = element;
    if (caretIndex === null) {
      return;
    }

    const deleting = value.length < this.lastValue.length;
    if (!deleting && value.length === 1 && /[2-9]/.test(value)) {
      value = `0${value}`;
      caretIndex++;
    }

    // If the deleted character is not a digit, remove the second digit
    // of the month.
    if (deleting && !/\d/.test(this.lastValue[caretIndex])) {
      value = value.slice(0, 1) + value.slice(caretIndex);
      caretIndex = 1;
    }

    const formattedValue = formatExpirationDate(value);
    const digitsBeforeCaret = countDigitsBeforeCaret(value, caretIndex);
    caretIndex = getCaretIndex(formattedValue, digitsBeforeCaret);

    if (!deleting && formattedValue.slice(caretIndex, caretIndex + 3) === ' / ') {
      caretIndex += 3;
    }

    element.value = formattedValue;
    element.setSelectionRange(caretIndex, caretIndex);

    this.ngControl?.control?.setValue(formattedValue);
    this.lastValue = formattedValue;
  }
}
