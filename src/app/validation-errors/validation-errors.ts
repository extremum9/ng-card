import { Component, computed, contentChildren, inject, input, Signal } from '@angular/core';
import {
  AbstractControl,
  ControlContainer,
  FormGroupDirective,
  FormResetEvent,
  FormSubmittedEvent,
  NgForm
} from '@angular/forms';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { NgTemplateOutlet } from '@angular/common';
import { EMPTY, filter, map, merge, startWith, switchMap } from 'rxjs';

import { ValidationErrorDirective } from './validation-error-directive';
import { ValidationDefaultErrorsService } from './validation-default-errors-service';

type ViewModel = {
  control: AbstractControl;
  error: ValidationErrorDirective | null;
};

@Component({
  selector: 'app-validation-errors',
  template: `
    @if (viewModel(); as vm) {
      @if (vm.error) {
        <ng-container
          *ngTemplateOutlet="
            vm.error.templateRef;
            context: { $implicit: label(), error: vm.control.errors![vm.error.errorCode()] }
          "
        />
      }
    }
  `,
  imports: [NgTemplateOutlet]
})
export class ValidationErrors {
  private readonly controlContainer = inject(ControlContainer, { optional: true });
  private readonly defaultValidationErrors = inject(ValidationDefaultErrorsService);

  public readonly control = input.required<AbstractControl>();
  public readonly label = input<string | null>(null);

  public readonly errorDirectives = contentChildren(ValidationErrorDirective);

  private readonly validationState = toSignal(
    toObservable(this.control).pipe(
      switchMap((control) => {
        const formDirective = this.controlContainer?.formDirective as
          NgForm | FormGroupDirective | undefined;

        return merge(
          control.events,
          formDirective
            ? formDirective.control.events.pipe(
                filter(
                  (event) => event instanceof FormSubmittedEvent || event instanceof FormResetEvent
                )
              )
            : EMPTY
        ).pipe(
          startWith(undefined),
          map(() => ({ control, shouldDisplayError: this.shouldDisplayError(control) }))
        );
      })
    )
  );

  protected readonly viewModel: Signal<ViewModel | undefined> = computed(() => {
    const validationState = this.validationState();
    if (!validationState) {
      return undefined;
    }
    const { shouldDisplayError, control } = validationState;

    return { control, error: shouldDisplayError ? this.getErrorToDisplay(control) : null };
  });

  private getErrorToDisplay(control: AbstractControl): ValidationErrorDirective | null {
    for (const errorDirective of this.errorDirectives()) {
      if (control.hasError(errorDirective.errorCode())) {
        return errorDirective;
      }
    }

    for (const errorDirective of this.defaultValidationErrors.directives()) {
      if (control.hasError(errorDirective.errorCode())) {
        return errorDirective;
      }
    }

    return null;
  }

  private shouldDisplayError(control: AbstractControl): boolean {
    if (control.valid) {
      return false;
    }
    const formDirective =
      this.controlContainer && (this.controlContainer.formDirective as NgForm | FormGroupDirective);

    return control.touched || Boolean(formDirective?.submitted);
  }
}
