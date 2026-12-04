import { Directive } from '@angular/core';

import { countDigitsBeforeCaret, getCaretIndex, getDigitsOnly } from '../utilities';

const formatExpirationDate = (value: string): string =>
  getDigitsOnly(value)
    .replace(/^(\d{2})/, '$1 / ')
    .slice(0, 7);

@Directive({
  selector: '[appExpirationDate]',
  host: {
    '(input)': 'onInput($event)'
  }
})
export class ExpirationDateDirective {
  private lastValue = '';

  protected onInput(event: InputEvent): void {
    const target = event.currentTarget as HTMLInputElement;
    let { value, selectionStart: caretIndex } = target;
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

    target.value = formattedValue;
    target.setSelectionRange(caretIndex, caretIndex);

    this.lastValue = formattedValue;
  }
}
