import { Component, ViewChild, AfterViewInit, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ReactiveFormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatButton } from '@angular/material/button';
import { TablerIconsModule } from 'angular-tabler-icons';
import { MatTableModule } from '@angular/material/table';
import { Sport } from '../edit-user-risk/edit-user-risk.componenet';
import { MatButtonModule } from '@angular/material/button';
import { ApiService } from '../../../../../../../../shared/src/lib/services/api.service';

@Component({
    selector: 'edit-user-commission',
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
    templateUrl: './edit-user-commission.component.html',
  })
export class EditUserCommissionComponent implements OnInit {

    requestEP = 'commission'
    sportsEP = 'sports';
    activeSports: Sport[]=[];
    commissions: Commission[];
    displayedColumns: string[] = ['name', 'rate', 'action', 'add_row'];
    commissionFG = new FormGroup({
      rate: new FormControl('', Validators.required)
    })
    commissionHierarchy: any;
    totalCommission: number;
    editingRowIndex = '';
    user_id:String;

    constructor(private apiService: ApiService, private router: Router,private activatedRoute: ActivatedRoute) {}

   ngOnInit(): void {
   
    let userId  = this.activatedRoute.snapshot.params['ID'];
    this.user_id=userId;
    this.fetchSports();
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
          `${this.requestEP}/${this.user_id}`
        );
  
        resp.subscribe((data) => {
          if (data.status == 'ok') {

            let commissions = data.result;
            // Create a map for quick lookup of commissions by SPORT_ID
            const commissionMap = new Map<string, Commission>();
            commissions.forEach((commission: Commission) => {
              commissionMap.set(commission.SPORT_ID, commission);
            });

            let activeSports = sports.map((currentItem1: Sport) => {
              const matchingItem = commissionMap.get(currentItem1.SPORT_ID);
              return {
                ...currentItem1,
                RATE: matchingItem ? matchingItem.RATE : null,
              };
            });

            this.activeSports = activeSports;
          } else {
            //Show error
          }
        })
  
      }

   fetchCommissionHierarchy(sportId: string) {
    let resp = this.apiService.send2ServerRelative(
        `${this.requestEP}/hierarchy/${sportId}/${this.user_id}`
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
              RATE: rate,
              USER_ID: this.user_id
          }
  
            let resp = this.apiService.send2ServerRelative(
                `${this.requestEP}/sub_account`, true, body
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
        RATE: rate,
        USER_ID: this.user_id
    }

      let resp = this.apiService.send2ServerRelative(
          `${this.requestEP}/update/sub_account`, true, body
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
