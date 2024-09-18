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
  selector: 'wallet-transfer',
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
  templateUrl: './wallet-transfer.component.html',
})
export class WalletTransferComponent implements OnInit{

    requestEP = 'wallet';
    userEP = 'users/getByParent';
    srcWallets: Wallet[] = [];
    destWallets: Wallet[] = [];
    users: User[] = [];
    uData: any;
    error: boolean=false;
    errorMsg: string;
    parentTransfer: boolean=false;
    transferFG = new FormGroup({
        src_wallet_id: new FormControl('', [Validators.required]),
        user_id: new FormControl(''),
        dest_wallet_id: new FormControl('', Validators.required),
        amount: new FormControl('', [Validators.required]),
        is_self_transfer: new FormControl(true, Validators.required),
        description: new FormControl('')
    })

    // customValidator(): ValidatorFn {
    //     return (control: AbstractControl): { [key: string]: any } | null => {
    //       const forbidden = this.data.filter((d) => d.CURRENCY_CODE == control.value).length > 0; 
    //       return forbidden ? { 'forbiddenValue': { value: control.value } } : null;
    //     };
    //   }

    constructor(private apiService: ApiService, private router: Router) {}

    ngOnInit(): void {
      this.fetchSrcWallet();
    }

     fetchSrcWallet() {
        let resp = this.apiService.send2ServerRelative(`${this.requestEP}`);
        resp.subscribe((data) => {
          if (data.status == 'ok') {
            this.srcWallets = data.result;
            
          }
        });
      }

      fetchUsers() {
        let resp = this.apiService.send2ServerRelative(`${this.userEP}`);
        resp.subscribe((data) => {
          if (data.status == 'ok') {
            this.users = data.result;
          }
        });
      }

      fetchDestWallet() {
        let selectedUserId = this.transferFG.value.user_id;
        let resp = this.apiService.send2ServerRelative(`${this.requestEP}/get/${selectedUserId}`);
        resp.subscribe((data) => {
          if (data.status == 'ok') {
            this.destWallets = data.result;
            
          }
        });
      }

      selfWallets() {
        let selectedWallet = this.transferFG.value.src_wallet_id;
        let destWallets = this.srcWallets.filter((wallet) => wallet.ID !== selectedWallet);
        this.destWallets = destWallets;
      }

      loadWallets(event: any) { 
        this.transferFG.patchValue({
          src_wallet_id: '',
          dest_wallet_id: '',
          user_id: '',
          amount: ''
        })
        if(event.value == false) {
            this.parentTransfer=true;
            this.fetchUsers();
          } else {
            this.parentTransfer=false;
            this.users=[];
          }
}

      loadDestWallet() {
        if(this.parentTransfer == false) {
            this.selfWallets();
        } 
    }

      transfer() {
        if(this.transferFG.valid) {
            let formValues = this.transferFG.value;
            let body = {
                SOURCE_WALLET_ID: formValues.src_wallet_id,
                DESTINATION_WALLET_ID: formValues.dest_wallet_id,
                AMOUNT: formValues.amount,
                IS_SELF_TRANSFER: formValues.is_self_transfer,
                DESCRIPTION: formValues.description
            }

            let resp = this.apiService.send2ServerRelative(
                `${this.requestEP}/transfer`, true, body
              );
              resp.subscribe((data) => {
                if (data.status == 'ok') {
                    this.router.navigate(['/starter'])
                } else {
                    this.error = true;
                    this.errorMsg = data.status;
                  //Display error message
                }
              });
        }
      }

      formatNumber(value:number) {
        return Number(value).toFixed(2);
      }
}