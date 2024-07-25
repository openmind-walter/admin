import { Component, ViewChild, AfterViewInit, OnInit, DEFAULT_CURRENCY_CODE } from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { ApiService, ApiResponse } from '../../../../../../../shared/src/lib/services/api.service';
import { Router, RouterLink } from '@angular/router';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { FormControl, FormGroup, Validators, AbstractControl, ValidatorFn } from '@angular/forms';
import { ReactiveFormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatButton } from '@angular/material/button';
import { TablerIconsModule } from 'angular-tabler-icons';
import { Currency } from '../../../configuration/betfair-accounts/add-account/add-account.component';
import {MatSelectModule} from '@angular/material/select';
import {MatRadioModule} from '@angular/material/radio';
import { Wallet } from '../wallet.component';


@Component({
  selector: 'wallet/add',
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
    TablerIconsModule,
    RouterLink,
    MatSelectModule,
    MatRadioModule

  ],
  providers: [ApiService],
  templateUrl: './add-wallet.component.html',
})
export class AddWalletComponent implements OnInit{

    requestEP = 'wallet';
    currencyEP = 'currency'
    data: Wallet[] = [];
    currencies: Currency[] = [];
    error: boolean=false;
    uData: any;
    wFG = new FormGroup({
        currency_code: new FormControl('', [Validators.required, this.customValidator()]),
        is_fallback: new FormControl(''),
    })

    customValidator(): ValidatorFn {
        return (control: AbstractControl): { [key: string]: any } | null => {
          const forbidden = this.data.filter((d) => d.CURRENCY_CODE == control.value).length > 0; 
          return forbidden ? { 'forbiddenValue': { value: control.value } } : null;
        };
      }

    constructor(private apiService: ApiService, private router: Router) {}

    ngOnInit(): void {
      this.fetchData(); 
      this.fetchCurrencies();
    }

      async fetchData() {
        let uData = this.apiService.getUserToken();
        this.uData = uData;
        let resp = this.apiService.send2ServerRelative(`${this.requestEP}/${uData.access_token}`);
        resp.subscribe((data) => {
          if (data.status == 'ok') {
            this.data = data.result;
          }
        });
      }

     fetchCurrencies() {
        let resp = this.apiService.send2ServerRelative(this.currencyEP);
        resp.subscribe((data) => {
          if (data.status == 'ok') {
            this.currencies = data.result;
            
          }
        });
      }

      add() {
        if(this.wFG.valid) {
            let formValues = this.wFG.value;
            let body = {
                CURRENCY_CODE: formValues.currency_code,
                USER_ID: this.uData.access_token,
                IS_FALLBACK: formValues.is_fallback
            }

            let resp = this.apiService.send2ServerRelative(
                `${this.requestEP}`, true, body
              );
              resp.subscribe((data) => {
                if (data.status == 'ok') {
                    this.router.navigate(['/home/wallet'])
                } else {
                  //Display error message
                }
              });
        }
      }
}