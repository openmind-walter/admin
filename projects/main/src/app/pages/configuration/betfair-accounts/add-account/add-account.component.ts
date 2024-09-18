import { Component, ViewChild, AfterViewInit, OnInit } from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { merge, Observable, of as observableOf } from 'rxjs';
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
  ValidatorFn,
} from '@angular/forms';
import { ReactiveFormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatButton } from '@angular/material/button';
import { TablerIconsModule } from 'angular-tabler-icons';
import { MaterialModule } from '../../../../material.module';
import { BetfairAccount } from '../betfair-accounts.component';
import { WhiteLabel } from '../../../home/white-label/white-label.component';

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
  }, {validators: this.customValidator()});
 

  customValidator(): ValidatorFn {
    return (control: AbstractControl): { [key: string]: any } | null => {
      const username = control.get('username')?.value;
      const type = control.get('type')?.value;
      const forbidden = this.data.filter((d) => d.USERNAME == username && d.ACCOUNT_TYPE == type && d.IS_ACTIVE).length > 0;
      return username && type && forbidden ? { invalidUsername: true } : null;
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

  validateAccount() {
    let formValues = this.accountFG.value;

    let activeAccount = this.data.filter(account =>
        account.USERNAME == formValues.username && account.ACCOUNT_TYPE == formValues.type && account.IS_ACTIVE == true).length > 0;
    if(activeAccount) {
      this.accountFG.get('username')?.setErrors({invalidUsername: true})
    }  
   

  }
}

export interface Currency {
  NAME: string;
  CODE: string;
}
