import { Component, ViewChild, AfterViewInit, OnInit } from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { ApiService, ApiResponse } from '../../../../../../../shared/src/lib/services/api.service';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { FormControl, FormGroup, Validators, FormBuilder, ValidatorFn } from '@angular/forms';
import { ReactiveFormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatButton } from '@angular/material/button';
import { TablerIconsModule } from 'angular-tabler-icons';
import { MaterialModule } from '../../../../material.module';
import { BetfairAccount } from '../../../configuration/betfair-accounts/betfair-accounts.component';
import { WhiteLabelComponent } from '../white-label.component';

@Component({
  selector: 'accounts/:ID',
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
    RouterLink
  ],
  providers: [ApiService],
  templateUrl: './accounts.component.html',
})
export class AccountsComponent implements OnInit{

    requestEP = 'wlbf';
    bfAccountEP = 'bf_account';
    wlID: number;
    wlName: any;
    wlAdmin: any;
    wlAccount: WhiteLabelBF;
    accounts: BetfairAccount[]=[];
    accountFG: FormGroup;

    constructor(private apiService: ApiService, private router: Router,  private activatedRoute: ActivatedRoute, private fb: FormBuilder) {}

    ngOnInit(): void {
      this.wlID = this.activatedRoute.snapshot.params['ID'];
      this.activatedRoute.queryParamMap.subscribe(p => {
        this.wlName = p.get('name');
        this.wlAdmin = p.get('user_id');
      });
        //initialize the account form
        this.accountFG = this.fb.group({
          account_id: ['', [Validators.required]],
        })  

        //fetch white label account if there is already linked
        let resp = this.apiService.send2ServerRelative(`${this.requestEP}`);
        resp.subscribe((data) => {
          if (data.status == 'ok') {
            let account = data.result.filter((item : WhiteLabelBF) => item.PARENT_ID == this.wlAdmin);
            this.wlAccount = account[0];
            this.accountFG.patchValue({
              account_id: account?.ACCOUNT_ID
            })
            
          }
        });
        
    }

      async fetchAccounts() {
        let resp = this.apiService.send2ServerRelative(this.bfAccountEP);
        resp.subscribe((data) => {
          if (data.status == 'ok') {
            this.accounts = data.result;
          }
        });
      }

      addAccount() {
        if(this.accountFG.valid) {
            let formValues = this.accountFG.value;
            let body = {
                WHITE_LABEL_ID: this.wlID,
                ACCOUNT_ID: formValues.account_id,
            }

            let url= this.wlAccount? `${this.requestEP}/update` : `${this.requestEP}`
            let resp = this.apiService.send2ServerRelative( url, true, body );
            resp.subscribe((data) => {
              if (data.status == 'ok') {
                  this.router.navigate(['/home/white-label'])
              } else {
                //Display error message
              }  
            });  
        }
      }
}

export interface WhiteLabelAccount {
  ID: number,
  WHITE_LABEL_ID: number,
  ACCOUNT_ID: number,
  TYPE: string,
  IS_ACTIVE: boolean

}

export interface WhiteLabelBF {
  BF_ACCOUNT_ID:number,
  BF_ACCOUNT_NAME:string,
  COUNTRY_CODE:string,
  CURRENCY_CODE:string,
  DOMAIN_NAME:string,
  USER_ID:string,
  PARENT_ID:string
}