import { Directive, inject, input } from '@angular/core';
import { NgControl } from '@angular/forms';

@Directive({
  selector: '[appAutoTab]',
  host: {
    '(input)': 'onInput()'
  }
})
export class AutoTabDirective {
  private readonly ngControl = inject(NgControl, { optional: true, self: true });

  public readonly nextElement = input.required<HTMLInputElement>({ alias: 'appAutoTab' });

  protected onInput(): void {
    if (this.ngControl?.valid) {
      queueMicrotask(() => this.nextElement().focus());
    }
  }
}
