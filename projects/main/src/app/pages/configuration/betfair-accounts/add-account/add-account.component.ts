import { Component, ViewChild, AfterViewInit, OnInit } from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { catchError, map, startWith, switchMap } from 'rxjs/operators';
import {
  ApiResponse,
  ApiService,
} from '../../../../../../../shared/src/lib/services/api.service';
import { Router, RouterLink } from '@angular/router';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import {
  FormControl,
  FormGroup,
  Validators,
  AbstractControl,
  ValidatorFn, ValidationErrors, AsyncValidatorFn,
} from '@angular/forms';
import { ReactiveFormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatButton } from '@angular/material/button';
import { TablerIconsModule } from 'angular-tabler-icons';
import { MaterialModule } from '../../../../material.module';
import { BetfairAccount } from '../betfair-accounts.component';
import { WhiteLabel } from '../../../home/white-label/white-label.component';
import {hashUsernameSHA256} from "../../../../../../../shared/src/lib/providers/encrypt-value";

@Component({
  selector: 'add-account',
  standalone: true,
  imports: [
    MatCardModule,
    MatProgressSpinnerModule,
    MatCheckboxModule,
    MatPaginator,
    MatSortModule,
    MatTableModule,
    MatFormFieldModule,
    ReactiveFormsModule,
    MatInputModule,
    MatButton,
    MaterialModule,
    TablerIconsModule,
    RouterLink,
  ],
  providers: [ApiService],
  templateUrl: './add-account.component.html',
})
export class AddAccountComponent implements OnInit {
  countryEP = 'country';
  currencyEP = 'currency';
  accountEP = 'bf_account';
  linkedRequestEP = 'bf_account_link'
  whiteLabelEP = 'white_label';
  wl: WhiteLabel;
  countries: any[] = [];
  currencies: Currency[] = [];
  data: BetfairAccount[] = [];
  linkedAccounts: BetfairAccount[] = [];
  uData: any;
  isActive = true;
  accountFG = new FormGroup({
    selectedCountry: new FormControl('', Validators.required),
    selectedCurrency: new FormControl('', Validators.required),
    appKey: new FormControl(''),
    username: new FormControl('', [Validators.required]),
    password: new FormControl(''),
    isSelfFunded: new FormControl(null, Validators.required),
    type: new FormControl(''),
  }, {asyncValidators: this.customValidator()});


  customValidator(): AsyncValidatorFn {
    return async (control: AbstractControl): Promise<ValidationErrors | null> => {
      const usernameControl = control.get('username');

      if (!usernameControl || !usernameControl.value ) {
        // Clear any previous 'invalidUsername' error if the input is now empty
        if (usernameControl && usernameControl.hasError('invalidUsername')) {
          const errors = usernameControl.errors;
          if (errors) {
            delete errors['invalidUsername'];
            if (Object.keys(errors).length === 0) {
              usernameControl.setErrors(null);
            } else {
              usernameControl.setErrors(errors);
            }
          }
        }
        return null;
      }

      const username = usernameControl.value;
      let hashedUsername: string;
      try {
        hashedUsername = await hashUsernameSHA256(username);
      } catch (error) {
        console.error('Error hashing username in validator:', error);
        return { hashingError: true };
      }

      const isForbidden = this.data.filter(
        (d) => d.HASHED_USERNAME === hashedUsername &&
          d.IS_ACTIVE
      ).length > 0;

      // Set/Clear the error on the 'username' control or return the error
      if (isForbidden) {
        usernameControl.setErrors({ ...usernameControl.errors, invalidUsername: true });
        return { invalidUsername: true };
      } else {
        if (usernameControl.hasError('invalidUsername')) {
          const errors = usernameControl.errors;
          if (errors) {
            delete errors['invalidUsername'];
          }
        }
        return null;
      }
    };
  }

  constructor(
    private apiService: ApiService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.fetchUser();
    this.fetchCountries();
    this.fetchCurrencies();
    this.fetchData();
    this.fetchLinkedAccount();
  }

  fetchUser() {
    let uData = this.apiService.getUserData();
    this.uData = uData;
  }

  async fetchCountries() {
    let resp = this.apiService.send2ServerRelative(this.countryEP);
    resp.subscribe((data) => {
      if (data.status == 'ok') {
        this.countries = data.result;
      }
    });
  }

  async fetchCurrencies() {
    let resp = this.apiService.send2ServerRelative(this.currencyEP);
    resp.subscribe((data) => {
      if (data.status == 'ok') {
        this.currencies = data.result;
      }
    });
  }

  async fetchData() {
    let resp = this.apiService.send2ServerRelative(this.accountEP);
    resp.subscribe((data) => {
      if (data.status == 'ok') {
        this.data = data.result;
      }
    });
  }

  fetchLinkedAccount() {
    let resp = this.apiService.send2ServerRelative(
      `${this.linkedRequestEP}`,
    );
    resp.subscribe((data) => {
      if (data.status == 'ok') {
        this.linkedAccounts = data.result;
      }
    });
  }

  addAccount() {
    // this.validateAccount();
    if (this.accountFG.valid) {
      let formValues = this.accountFG.value;
      let body = {
        USERNAME: formValues.username,
        PASSWORD: formValues.password,
        ACCOUNT_TYPE: formValues.type,
        CURRENCY_CODE: formValues.selectedCurrency,
        COUNTRY_CODE: formValues.selectedCountry,
        APP_KEY: formValues.appKey,
        IS_SELF_FUNDED: formValues.isSelfFunded,
        IS_ACTIVE: false,
        REF_ID: 0
      };

      let resp = this.apiService.send2ServerRelative(
        `${this.accountEP}`,
        true,
        body,
      );
      resp.subscribe((data) => {
        if (data.status == 'ok') {
          this.router.navigate(['/configuration/betfair-accounts']);
        }
      });
    }
  }
}

export interface Currency {
  NAME: string;
  CODE: string;
}
