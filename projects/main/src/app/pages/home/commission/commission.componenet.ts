import { Component, ViewChild, AfterViewInit, OnInit } from '@angular/core';
import { ApiService } from '../../../../../../shared/src/lib/services/api.service';
import { Router, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ReactiveFormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatButton } from '@angular/material/button';
import { TablerIconsModule } from 'angular-tabler-icons';

@Component({
    selector: 'commission',
    standalone: true,
    imports: [
      MatCardModule,
      MatFormFieldModule,
      ReactiveFormsModule,
      MatInputModule,
      MatButton,
      TablerIconsModule,
      RouterLink
    ],
    providers: [ApiService],
    templateUrl: './commission.component.html',
  })
export class CommissionComponent implements OnInit {

    requestEP = 'commission'
    userCommission: any;
    commissionFG = new FormGroup({
      rate: new FormControl('', Validators.required)
    })
    user: any;
    commissionHierarchy: any;
    totalCommission: number;

    constructor(private apiService: ApiService, private router: Router) {}

   ngOnInit(): void {
    this.fetchUser();
    this.fetchCommission();
    this.fetchCommissionHierarchy();
   } 

   fetchUser() {
    let user = this.apiService.getUserData();
    this.user = user;
   }

   fetchCommission() {
    let resp = this.apiService.send2ServerRelative(
        `${this.requestEP}/${this.user.ID}`
      );

      resp.subscribe((data) => {
        if (data.status == 'ok' && data.result.length > 0) {
            this.userCommission = data.result[0];
        } else {
          //Show error
        }
      })

    }

   fetchCommissionHierarchy() {
    let resp = this.apiService.send2ServerRelative(
        `${this.requestEP}/hierarchy/${this.user.PARERNT_ID}`
      );

      resp.subscribe((data) => {
        if (data.status == 'ok' && data.result.length > 0) {
            this.commissionHierarchy = data.result;
            let total = data.result.reduce((sum:number, commission:any) => sum + Number(commission.RATE), 0);
            this.totalCommission = total;
        } else {
          //Show error
        }
      })

    }
    setCommission() {
        if(this.commissionFG.valid) {
            let user = this.apiService.getUserData();
            let rate = this.commissionFG.value.rate
          
            if(this.user.role == 'sub_account' && rate) {
              rate += this.totalCommission;
            }
            let body = {
              USER_ID: user.ID,
              RATE: rate,
            }
  
            let resp = this.apiService.send2ServerRelative(
                `${this.requestEP}`, true, body
              );
  
              resp.subscribe((data) => {
                if (data.status == 'ok') {
                  window.location.reload();
                } else {
                  //Show error
                }
              })
    }
}

}