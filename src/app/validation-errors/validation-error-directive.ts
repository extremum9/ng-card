import { Directive, inject, input, TemplateRef } from '@angular/core';

@Directive({
  selector: 'ng-template[appValidationError]'
})
export class ValidationErrorDirective {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  public readonly templateRef =
    inject<TemplateRef<{ $implicit: string | null; error: any }>>(TemplateRef);

  public readonly errorCode = input.required<string>({ alias: 'appValidationError' });
}
