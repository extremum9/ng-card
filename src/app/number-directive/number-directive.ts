import { Directive } from '@angular/core';

import { countDigitsBeforeCaret, getCardNetwork, getCaretIndex, getDigitsOnly } from '../utilities';

const formatNumber = (value: string): string => {
  const sanitized = getDigitsOnly(value);
  switch (getCardNetwork(sanitized)) {
    case 'amex':
      return sanitized
        .replace(/^(\d{4})/, '$1 ')
        .replace(/^(\d{4}\s\d{6})/, '$1 ')
        .slice(0, 17);
    case 'visa':
    case 'mastercard':
    case 'discover':
    default:
      return sanitized.replace(/(\d{4})/g, '$1 ').slice(0, 19);
  }
};

@Directive({
  selector: '[appNumber]',
  host: {
    '(input)': 'onInput($event)'
  }
})
export class NumberDirective {
  private lastValue = '';

  protected onInput(event: InputEvent): void {
    const target = event.currentTarget as HTMLInputElement;
    let { value, selectionStart: caretIndex } = target;
    if (caretIndex === null) {
      return;
    }

    const deleting = value.length < this.lastValue.length;

    // If the deleted character is a space, remove the preceding character
    // and adjust the caret index.
    if (deleting && this.lastValue[caretIndex] === ' ') {
      value = value.slice(0, caretIndex - 1) + value.slice(caretIndex);
      caretIndex--;
    }

    const formattedValue = formatNumber(value);
    const finalValue = deleting ? formattedValue.trimEnd() : formattedValue;

    const digitsBeforeCaret = countDigitsBeforeCaret(value, caretIndex);
    caretIndex = getCaretIndex(finalValue, digitsBeforeCaret);
    // Move the caret past the newly added space.
    if (!deleting && finalValue[caretIndex] === ' ') {
      caretIndex++;
    }

    target.value = finalValue;
    target.setSelectionRange(caretIndex, caretIndex);

    this.lastValue = finalValue;
  }
}
