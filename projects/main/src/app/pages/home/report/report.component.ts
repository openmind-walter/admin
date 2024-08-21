import { Component, ViewChild, AfterViewInit, OnInit, DEFAULT_CURRENCY_CODE } from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { ApiService, ApiResponse } from '../../../../../../shared/src/lib/services/api.service';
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
import {MatSelectModule} from '@angular/material/select';
import {MatRadioModule} from '@angular/material/radio';
import { Wallet } from '../wallet/wallet.component';
import { User } from '../users/users.component';


@Component({
  selector: 'report',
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
  templateUrl: './report.component.html',
})
export class ReportComponent implements OnInit{

    requestEP = 'reports';
    userEP = 'users/getByParent';
    walletEP = 'wallet';
    wallets: Wallet[] = [];
    users: User[] = [];
    uData: any;
    error: boolean=false;
    errorMsg: string;

    walletFG = new FormGroup({
      wallet_id: new FormControl('', [Validators.required]),
      user_id: new FormControl('')
  })

    user_id = new FormControl('');
    wallet_id = new FormControl('');
    data: AccountStatement[] = [];
    displayedColumns: string[] = ['bet_id','transaction_date', 'amount', 'previous_balance', 'current_balance', 'debit_credit', 'remarks'];

    constructor(private apiService: ApiService, private router: Router) {}

    ngOnInit(): void {
      this.fetchUser(); 
      this.fetchUsers();
    }

      async fetchUser() {
        let uData = this.apiService.getUserToken();
        this.uData = uData;
      }

      fetchUsers() {
        let resp = this.apiService.send2ServerRelative(`${this.userEP}`);
        resp.subscribe((data) => {
          if (data.status == 'ok') {
            this.users = data.result;
            
          }
        });
      }

      fetchWallets() {
        let selectedUserId = this.walletFG.value.user_id;
        let resp = this.apiService.send2ServerRelative(`${this.walletEP}/get/${selectedUserId}`);
        resp.subscribe((data) => {
          if (data.status == 'ok') {
            this.wallets = data.result;
          }
        });
      }

     
      fetchAccountStatement() {
        let walletId = this.walletFG.value.wallet_id;
        let resp = this.apiService.send2ServerRelative(`${this.requestEP}/account_statement/${walletId}`);
        resp.subscribe((data) => {
          if (data.status == 'ok') {
            this.data = data.result;
            
          }
        });
      }
}

export interface AccountStatement {
    WALLET_ID: number,
    TRANSACTION_DATE: string,
    AMOUNT: number,
    PREVIOUS_BALANCE: number,
    CURRENT_BALANCE: number,
    DEBIT_CREDIT: string,
    REMARKS: string,
    BET_ID: number,
    DESCRIPTION: string
}