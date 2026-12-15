import { Injectable, signal } from '@angular/core';

import { ValidationErrorDirective } from './validation-error-directive';

@Injectable({
  providedIn: 'root'
})
export class ValidationDefaultErrorsService {
  public readonly directives = signal<readonly ValidationErrorDirective[]>([]);
}
