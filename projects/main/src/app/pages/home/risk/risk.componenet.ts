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

    riskFG = new FormGroup({
      rate: new FormControl('', [Validators.required, this.maxValueValidator(20)])
    })
    user: any;
    riskHierarchy: any;
    totalRisk: number;

    constructor(private apiService: ApiService, private router: Router) {}

    maxValueValidator(maxValue: number): ValidatorFn {
      return (control: AbstractControl): ValidationErrors | null => {
        if (control.value > maxValue) {
          return { maxValue: true };
        }
        return null;
      };
    }

   ngOnInit(): void {
    this.fetchUser();
    this.fetchSports();
    this.fetchRiskHierarchy();
   } 

   fetchUser() {
    let user = this.apiService.getUserData();
    this.user = user;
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
        `${this.requestEP}/${this.user.ID}`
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

   fetchRiskHierarchy() {
    debugger
    let resp = this.apiService.send2ServerRelative(
        `${this.requestEP}/hierarchy/${this.user.PARERNT_ID}`
      );

      resp.subscribe((data) => {
        debugger
        if (data.status == 'ok' && data.result.length > 0) {
            this.riskHierarchy = data.result;
            let total = data.result.reduce((sum:number, risk:any) => sum + Number(risk.RATE), 0);
            this.totalRisk = total;
        } else {
          //Show error
        }
      })

    }
    setRisk() {
        if(this.riskFG.valid) {
            let rate = this.riskFG.value.rate
        
            let body = {
              SPORT_ID: this.editingRowIndex,
              USER_ID: this.user.ID,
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


editRow(row: any) {
  this.editingRowIndex = row.SPORT_ID;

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
  RATE: number | null
}