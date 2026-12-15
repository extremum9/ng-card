import { Component } from '@angular/core';

import { ValidationDefaultErrorsDirective } from './validation-errors/validation-default-errors-directive';
import { ValidationErrorDirective } from './validation-errors/validation-error-directive';

@Component({
  selector: 'app-validation-defaults',
  imports: [ValidationDefaultErrorsDirective, ValidationErrorDirective],
  template: `
    <ng-container appValidationDefaultErrors>
      <ng-template appValidationError="required" let-label>
        {{ label }} is <strong>required</strong>
      </ng-template>
      <ng-template appValidationError="unacceptedCard"
        >This card is <strong>not accepted</strong></ng-template
      >
      <ng-template appValidationError="incomplete" let-label
        >{{ label }} is <strong>incomplete</strong></ng-template
      >
      <ng-template appValidationError="invalid" let-label
        >{{ label }} is <strong>invalid</strong></ng-template
      >
      <ng-template appValidationError="invalidMonth">
        Month is <strong>invalid</strong>
      </ng-template>
      <ng-template appValidationError="invalidYear"> Year is <strong>invalid</strong> </ng-template>
      <ng-template appValidationError="expired"> Card has <strong>expired</strong> </ng-template>
    </ng-container>
  `
})
export class ValidationDefaults {}
