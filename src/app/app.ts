import { Component, computed, inject, signal } from '@angular/core';
import { MatCard, MatCardContent } from '@angular/material/card';
import { MatError, MatFormField, MatInput, MatLabel, MatSuffix } from '@angular/material/input';
import { FormsModule, NgForm } from '@angular/forms';
import { MatButton } from '@angular/material/button';
import { MatIcon, MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';

import { ExpirationDateFormatDirective } from './expiration-date-format-directive/expiration-date-format-directive';
import { SecurityCodeFormatDirective } from './security-code-format-directive/security-code-format-directive';
import { CardNumberValidatorDirective } from './card-number-validator-directive/card-number-validator-directive';
import { CardNumberFormatDirective } from './card-number-format-directive/card-number-format-directive';
import { ExpirationDateValidatorDirective } from './expiration-date-validator-directive/expiration-date-validator-directive';
import { SecurityCodeValidatorDirective } from './security-code-validator-directive/security-code-validator-directive';
import { AutoTabDirective } from './auto-tab-directive/auto-tab-directive';
import { getCardNetwork } from './utilities';
import { ValidationErrors } from './validation-errors/validation-errors';
import { ValidationErrorDirective } from './validation-errors/validation-error-directive/validation-error-directive';

const ICONS = [
  { name: 'visa', url: 'visa.svg' },
  { name: 'mastercard', url: 'mastercard.svg' },
  { name: 'discover', url: 'discover.svg' },
  { name: 'amex', url: 'amex.svg' },
  { name: 'credit-card', url: 'credit-card.svg' }
] as const;

@Component({
  selector: 'app-root',
  template: `
    <div class="container">
      <mat-card>
        <mat-card-content>
          <form (ngSubmit)="submit(ngForm)" #ngForm="ngForm">
            <mat-form-field appearance="outline">
              <mat-label>Card number</mat-label>
              <input
                matInput
                type="text"
                name="number"
                [(ngModel)]="form.number"
                inputmode="numeric"
                autocomplete="cc-number"
                spellcheck="false"
                placeholder="1234 1234 1234 1234"
                [appAutoTab]="nameInputElement"
                appCardNumberFormat
                required
                appCardNumber
                #number="ngModel"
              />
              <mat-icon class="card-icon" [svgIcon]="cardNetworkIcon()" matSuffix />
              <app-validation-errors matError [control]="number.control">
                <ng-template appValidationError="required">
                  Card number is <strong>required</strong>
                </ng-template>
                <ng-template appValidationError="unacceptedCard"
                  >This card is <strong>not accepted</strong></ng-template
                >
                <ng-template appValidationError="incomplete"
                  >Card number is <strong>incomplete</strong></ng-template
                >
                <ng-template appValidationError="invalid"
                  >Card number is <strong>invalid</strong></ng-template
                >
              </app-validation-errors>
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Cardholder name</mat-label>
              <input
                matInput
                type="text"
                name="name"
                [(ngModel)]="form.name"
                autocomplete="cc-name"
                spellcheck="false"
                placeholder="John Doe"
                required
                #name="ngModel"
                #nameInputElement
              />
              <app-validation-errors matError [control]="name.control">
                <ng-template appValidationError="required">
                  Name is <strong>required</strong>
                </ng-template>
              </app-validation-errors>
            </mat-form-field>

            <div class="row">
              <mat-form-field appearance="outline">
                <mat-label>Expiration date</mat-label>
                <input
                  matInput
                  type="text"
                  name="expirationDate"
                  [(ngModel)]="form.expirationDate"
                  inputmode="numeric"
                  autocomplete="cc-exp"
                  spellcheck="false"
                  placeholder="MM / YY"
                  appExpirationDateFormat
                  [appAutoTab]="securityCodeInputElement"
                  required
                  appExpirationDate
                  #expirationDate="ngModel"
                />
                <app-validation-errors matError [control]="expirationDate.control">
                  <ng-template appValidationError="required">
                    Expiration date is <strong>required</strong>
                  </ng-template>
                  <ng-template appValidationError="incomplete">
                    Expiration date is <strong>incomplete</strong>
                  </ng-template>
                  <ng-template appValidationError="invalidMonth">
                    Month is <strong>invalid</strong>
                  </ng-template>
                  <ng-template appValidationError="invalidYear">
                    Year is <strong>invalid</strong>
                  </ng-template>
                  <ng-template appValidationError="expired">
                    Card has <strong>expired</strong>
                  </ng-template>
                </app-validation-errors>
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Security code</mat-label>
                <input
                  matInput
                  type="text"
                  name="securityCode"
                  [(ngModel)]="form.securityCode"
                  inputmode="numeric"
                  autocomplete="cc-csc"
                  spellcheck="false"
                  placeholder="CVC"
                  [appSecurityCodeFormat]="form.number()"
                  required
                  [appSecurityCode]="form.number()"
                  #securityCode="ngModel"
                  #securityCodeInputElement
                />
                <app-validation-errors matError [control]="securityCode.control">
                  <ng-template appValidationError="required">
                    Security code is <strong>required</strong>
                  </ng-template>
                  <ng-template appValidationError="incomplete" let-error="error">
                    Security code must be
                    <strong>{{ error.requiredLength }} digits</strong>
                  </ng-template>
                </app-validation-errors>
              </mat-form-field>
            </div>

            <button matButton="filled" type="submit">Submit</button>
          </form>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: `
    :host {
      display: grid;
      place-items: center;
    }

    form {
      display: grid;
      row-gap: 8px;
    }

    button[type='submit'] {
      margin-block-start: 8px;
    }

    mat-form-field {
      width: 100%;
    }

    .container {
      width: 100%;
      max-width: 450px;
      padding-inline: 16px;
    }

    .row {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 16px;
    }

    .card-icon,
    .card-icon svg {
      width: 42px;
      height: 28px;
    }
  `,
  imports: [
    MatCard,
    MatCardContent,
    MatFormField,
    MatLabel,
    MatInput,
    FormsModule,
    MatButton,
    MatIcon,
    MatSuffix,
    ExpirationDateFormatDirective,
    SecurityCodeFormatDirective,
    MatError,
    CardNumberValidatorDirective,
    CardNumberFormatDirective,
    ExpirationDateValidatorDirective,
    SecurityCodeValidatorDirective,
    AutoTabDirective,
    ValidationErrors,
    ValidationErrorDirective
  ]
})
export class App {
  private readonly initialFormState = {
    number: '',
    name: '',
    expirationDate: '',
    securityCode: ''
  };

  protected readonly form = {
    number: signal(this.initialFormState.number),
    name: signal(this.initialFormState.name),
    expirationDate: signal(this.initialFormState.expirationDate),
    securityCode: signal(this.initialFormState.securityCode)
  };

  protected readonly cardNetworkIcon = computed(() => {
    const network = getCardNetwork(this.form.number());

    return network === 'unknown' ? 'credit-card' : network;
  });

  constructor() {
    const iconRegistry = inject(MatIconRegistry);
    const sanitizer = inject(DomSanitizer);
    for (const icon of ICONS) {
      iconRegistry.addSvgIcon(icon.name, sanitizer.bypassSecurityTrustResourceUrl(icon.url));
    }
  }

  protected submit(ngForm: NgForm): void {
    if (ngForm.invalid) {
      return;
    }
    ngForm.resetForm(this.initialFormState);
    alert('Success');
  }
}
