import { AfterContentInit, contentChildren, Directive, inject } from '@angular/core';

import { ValidationErrorDirective } from './validation-error-directive';
import { ValidationDefaultErrorsService } from './validation-default-errors-service';

@Directive({
  selector: '[appValidationDefaultErrors]'
})
export class ValidationDefaultErrorsDirective implements AfterContentInit {
  private readonly defaultValidationErrors = inject(ValidationDefaultErrorsService);

  public readonly errorDirectives = contentChildren(ValidationErrorDirective);

  public ngAfterContentInit(): void {
    this.defaultValidationErrors.directives.set(this.errorDirectives());
  }
}
