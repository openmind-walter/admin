import { Component, ViewChild, AfterViewInit, OnInit } from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { merge, Observable, of as observableOf } from 'rxjs';
import { catchError, map, startWith, switchMap } from 'rxjs/operators';
import {
  ApiResponse,
  ApiService,
} from '../../../../../../../shared/src/lib/services/api.service';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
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
  FormBuilder,
} from '@angular/forms';
import { ReactiveFormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatButton } from '@angular/material/button';
import { TablerIconsModule } from 'angular-tabler-icons';
import { MaterialModule } from '../../../../material.module';
import { BetfairAccountList } from '../betfair-accounts.component';

@Component({
  selector: 'edit-account',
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
  templateUrl: './edit-account.component.html',
})
export class EditAccountComponent implements OnInit, AfterViewInit {
  countryEP = 'country';
  currencyEP = 'currency';
  accountEP = 'bf_account';
  countries: any[] = [];
  currencies: Currency[] = [];
  data: BetfairAccountList[] = [];
  account: '';
  username: any;
  selfFunded: boolean = true;
  accountFG: FormGroup;

  customValidator(): ValidatorFn {
    return (control: AbstractControl): { [key: string]: any } | null => {
      const forbidden =
        this.data.filter((d) => d.USERNAME == control.value).length > 0;
      return forbidden ? { forbiddenValue: { value: control.value } } : null;
    };
  }

  constructor(
    private apiService: ApiService,
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private fb: FormBuilder,
  ) {}

  ngOnInit(): void {
    this.fetchCountries();
    this.fetchCurrencies();
    this.fetchData();
    this.initForm();

    this.activatedRoute.queryParamMap.subscribe((p) => {
      this.username = p.get('username');
    });

    let resp = this.apiService.send2ServerRelative(
      `${this.accountEP}/${this.username}`,
    );
    resp.subscribe((data) => {
      if (data.status == 'ok') {
        let account = data.result[0];
        this.accountFG.patchValue({
          selectedCountry: account.COUNTRY_CODE,
          selectedCurrency: account.CURRENCY_CODE,
          appKey: account.APP_KEY,
          isSelfFunded: account.IS_SELF_FUNDED,
        });
        this.account = account.USERNAME;
      }
    });
  }

  initForm() {
    this.accountFG = this.fb.group({
      selectedCountry: ['', Validators.required],
      selectedCurrency: ['', Validators.required],
      appKey: [''],
      isSelfFunded: [true],
    });
  }

  ngAfterViewInit(): void {}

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

  updateAccount() {
    if (this.accountFG.valid) {
      let formValues = this.accountFG.value;
      let body = {
        USERNAME: this.username,
        CURRENCY_CODE: formValues.selectedCurrency,
        COUNTRY_CODE: formValues.selectedCountry,
        APP_KEY: formValues.appKey,
        IS_SELF_FUNDED: formValues.isSelfFunded,
      };

      let resp = this.apiService.send2ServerRelative(
        `${this.accountEP}/update`,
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
