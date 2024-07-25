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
import { MatTableModule } from '@angular/material/table';
import { Sport } from '../risk/risk.componenet';
import { MatButtonModule } from '@angular/material/button';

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
      RouterLink,
      MatTableModule,
      MatButtonModule
    ],
    providers: [ApiService],
    templateUrl: './commission.component.html',
  })
export class CommissionComponent implements OnInit {

    requestEP = 'commission'
    sportsEP = 'sports';
    activeSports: Sport[]=[];
    commissions: Commission[];
    displayedColumns: string[] = ['name', 'rate', 'action', 'add_row'];
    commissionFG = new FormGroup({
      rate: new FormControl('', Validators.required)
    })
    uData: any;
    commissionHierarchy: any;
    totalCommission: number;
    editingRowIndex = '';

    constructor(private apiService: ApiService, private router: Router) {}

   ngOnInit(): void {
    this.fetchUser();
    this.fetchSports();
   } 

   fetchUser() {
    let user = this.apiService.getUserToken();
    this.uData = user;
   }

    async fetchSports() {
      let resp = this.apiService.send2ServerRelative(
          `${this.sportsEP}`
        );
  
        resp.subscribe((data) => {
          if (data.status == 'ok') {
            this.fetchCommissions(data.result)
          } else {
            //Show error
          }
        })
  
      }
  
     fetchCommissions(sports: Sport[]) {
      let resp = this.apiService.send2ServerRelative(
          `${this.requestEP}/${this.uData.access_token}`
        );
  
        resp.subscribe((data) => {
          if (data.status == 'ok') {
              let commissions = data.result;
              
              let activeSports = sports.reduce(
                (sps: Sport[], currentItem1) => {
                  let matchingItem = commissions.find(
                    (item: Commission) => item.SPORT_ID === currentItem1.SPORT_ID,
                  );
                  if (matchingItem) {
                    sps.push({ ...currentItem1, RATE: matchingItem.RATE });
                  } else {
                    sps.push({ ...currentItem1, RATE: null})
                  }
                  return sps;
                },
                [],
              );
              
              this.activeSports = activeSports;
          } else {
            //Show error
          }
        })
  
      }

   fetchCommissionHierarchy(sportId: string) {
    let resp = this.apiService.send2ServerRelative(
        `${this.requestEP}/hierarchy/${this.uData.access_token}/${sportId}`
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


    editRow(row: any) {
      this.editingRowIndex = row.SPORT_ID;
      this.fetchCommissionHierarchy(row.SPORT_ID);
    }

    updateRow(row: any) {
      this.editingRowIndex = row.SPORT_ID;
      this.fetchCommissionHierarchy(row.SPORT_ID);
      this.commissionFG.setValue ({
        rate: row.RATE
      })
    }

    cancelUpdate() {
      this.editingRowIndex = '';
    }

    setCommission() {
        if(this.commissionFG.valid) {
            let rate = this.commissionFG.value.rate
          
            let user = this.apiService.getUserData();
            if(user.ROLE == 'sub_account' && rate) {
              rate += this.totalCommission;
            }
            
            let body = {
              SPORT_ID: this.editingRowIndex,
              USER_ID: this.uData.access_token,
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

updateCommission() {
  if(this.commissionFG.valid) {
      let user = this.apiService.getUserData();
      let rate = this.commissionFG.value.rate
    
      if(user.ROLE == 'sub_account' && rate) {
        rate += this.totalCommission;
      }
      
      let body = {
        SPORT_ID: this.editingRowIndex,
        USER_ID: this.uData.access_token,
        RATE: rate,
    }

      let resp = this.apiService.send2ServerRelative(
          `${this.requestEP}/update`, true, body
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

export interface Commission {
  USER_ID: string,
  SPORT_ID: string,
  RATE: number
}
