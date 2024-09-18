import { Component, ViewChild, AfterViewInit, OnInit, DEFAULT_CURRENCY_CODE } from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { ApiService, ApiResponse } from '../../../../../../../shared/src/lib/services/api.service';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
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
import { Wallet } from '../../wallet/wallet.component';


@Component({
  selector: 'transfer/:ID',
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
  templateUrl: './transfer.component.html',
})
export class TransferComponent implements OnInit{

    requestEP = 'wallet';
    srcWallets: Wallet[] = [];
    destWallets: Wallet[] = [];
    userId: string;
    userName: any;
    uData: any;
    error: boolean=false;
    errorMsg: string;
    transferFG = new FormGroup({
        src_wallet_id: new FormControl('', [Validators.required]),
        dest_wallet_id: new FormControl('', Validators.required),
        amount: new FormControl('', [Validators.required]),
        description: new FormControl('')
    })

    constructor(private apiService: ApiService, private router: Router,  private activatedRoute: ActivatedRoute) {}

    ngOnInit(): void {
        let id = this.activatedRoute.snapshot.params['ID'];
        this.activatedRoute.queryParamMap.subscribe(p => {
          this.userName = p.get('name');
        });
        this.userId = id;
        this.fetchDestWallet(id);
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

      fetchDestWallet(id:string) {
        let resp = this.apiService.send2ServerRelative(`${this.requestEP}/get/${id}`);
        resp.subscribe((data) => {
          if (data.status == 'ok') {
            this.destWallets = data.result;
            
          }
        });
      }

      transfer() {
        if(this.transferFG.valid) {
            let formValues = this.transferFG.value;
            let body = {
                SOURCE_WALLET_ID: formValues.src_wallet_id,
                DESTINATION_WALLET_ID: formValues.dest_wallet_id,
                AMOUNT: formValues.amount,
                IS_SELF_TRANSFER: false,
                DESCRIPTION: formValues.description
            }

            let resp = this.apiService.send2ServerRelative(
                `${this.requestEP}/transfer`, true, body
              );
              resp.subscribe((data) => {
                if (data.status == 'ok') {
                    this.router.navigate(['/home/users'])
                } else {
                    this.error = true;
                    this.errorMsg = data.status;
                  //Display error message
                }
              });
        }
      }

      formatNumber(value:number) {
        return value ? Number(value).toFixed(2) : value;
      }
}