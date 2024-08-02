import { Component, ViewChild, AfterViewInit, OnInit } from '@angular/core';
import { ApiService } from '../../../../../../shared/src/lib/services/api.service';
import { Router, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { FormControl, FormGroup, Validators, AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { ReactiveFormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatButton } from '@angular/material/button';
import { TablerIconsModule } from 'angular-tabler-icons';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';

@Component({
    selector: 'risk',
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
    templateUrl: './risk.component.html',
  })
export class RiskComponent implements OnInit {

    requestEP = 'risk';
    sportsEP = 'sports';
    activeSports: Sport[]=[];
    risks: Risk[];
    sportId: number;
    displayedColumns: string[] = ['name', 'rate', 'action', 'add_row'];
    editingRowIndex = '';
    uData: any;
    riskHierarchy: any;
    totalRisk = 0;
    maxAllowedRisk: number;

    riskFG = new FormGroup({
      rate: new FormControl('', [Validators.required, this.maxValueValidator()])
    })
    
    constructor(private apiService: ApiService, private router: Router) {}

    maxValueValidator(): ValidatorFn {
      return (control: AbstractControl): ValidationErrors | null => {
        if (control.value > this.maxAllowedRisk) {
          return { maxValue: true };
        }
        return null;
      };
    }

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
          this.fetchRisks(data.result)
        } else {
          //Show error
        }
      })

    }

   fetchRisks(sports: Sport[]) {
    let sportsWithRisk: Sport[]=[];
    let resp = this.apiService.send2ServerRelative(
        `${this.requestEP}/${this.uData.access_token}`
      );

      resp.subscribe((data) => {
        if (data.status == 'ok') {
            let risks = data.result;
            
            let activeSports = sports.reduce(
              (sps: Sport[], currentItem1) => {
                let matchingItem = risks.find(
                  (item: Risk) => item.SPORT_ID === currentItem1.SPORT_ID,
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

   fetchRiskHierarchy(sport: any) {
    let user = this.apiService.getUserData();
    if(user.ROLE == 'super_admin') {
      this.maxAllowedRisk = sport.MAX_INTERNAL_RISK ;
      return
    } else {

       let resp = this.apiService.send2ServerRelative(
        `${this.requestEP}/hierarchy/${this.uData.access_token}/${sport.SPORT_ID}`
      );

      resp.subscribe((data) => {
        if (data.status == 'ok' && data.result.length > 0) {
            this.riskHierarchy = data.result;
            data.result.shift(); // The first hierarchy is super admin which will not be added under max external risk.
            if(data.result.length) {
              let total = data.result.reduce((sum:number, risk:any) => sum + Number(risk.RATE), 0);
              this.totalRisk = total;
            }
            this.maxAllowedRisk = sport.MAX_EXTERNAL_RISK - this.totalRisk;
            
        } else {
           this.maxAllowedRisk = sport.MAX_EXTERNAL_RISK;
        }
      })
    }
  }
  setRisk() {
      if(this.riskFG.valid) {
          let rate = this.riskFG.value.rate
        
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

        updateRisk() {
          if(this.riskFG.valid) {
              let rate = this.riskFG.value.rate
            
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

editRow(row: any) {
  this.editingRowIndex = row.SPORT_ID;
  this.fetchRiskHierarchy(row);
}

updateRow(row: any) {
  this.editingRowIndex = row.SPORT_ID;
  this.fetchRiskHierarchy(row);
  this.riskFG.setValue ({
    rate: row.RATE
  })
}

cancelUpdate() {
  this.editingRowIndex = '';
}


}

export interface Risk {
  USER_ID: string,
  SPORT_ID: string,
  RATE: number
}

export interface Sport {
  NAME: string
  SPORT_ID: string,
  RATE: number | null,
  MAX_INTERNAL_RISK: number,
  MAX_EXTERNAL_RISK: number
}