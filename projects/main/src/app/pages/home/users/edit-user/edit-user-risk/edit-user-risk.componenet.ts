import { Component, ViewChild, AfterViewInit, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { FormControl, FormGroup, Validators, AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { ReactiveFormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatButton } from '@angular/material/button';
import { TablerIconsModule } from 'angular-tabler-icons';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { ApiService } from '../../../../../../../../shared/src/lib/services/api.service';

@Component({
    selector: 'edit-user-risk',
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
    templateUrl: './edit-user-risk.component.html',
  })
export class EditUserRiskComponent implements OnInit {

    requestEP = 'risk';
    sportsEP = 'sports';
    activeSports: Sport[]=[];
    risks: Risk[];
    sportId: number;
    displayedColumns: string[] = ['name', 'rate', 'action', 'add_row'];
    editingRowIndex = '';
    riskHierarchy: any;
    totalRisk = 0;
    maxAllowedRisk: number;
    user_id:String;

    riskFG = new FormGroup({
      rate: new FormControl('', [Validators.required, this.maxValueValidator()])
    })
    
    constructor(private apiService: ApiService, private router: Router,private activatedRoute: ActivatedRoute) {}

    maxValueValidator(): ValidatorFn {
      return (control: AbstractControl): ValidationErrors | null => {
        if (control.value > this.maxAllowedRisk) {
          return { maxValue: true };
        }
        return null;
      };
    }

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
          this.fetchRisks(data.result)
        } else {
          //Show error
        }
      })

    }

   fetchRisks(sports: Sport[]) {
    let resp = this.apiService.send2ServerRelative(
        `${this.requestEP}/${this.user_id}`
      );

      resp.subscribe((data) => {
        if (data.status == 'ok') {

          let risks = data.result;
          // Create a map for quick lookup of risks by SPORT_ID
          const riskMap = new Map<string, Risk>();
          risks.forEach((risk: Risk) => {
            riskMap.set(risk.SPORT_ID, risk);
          });

          // Reduce sports to activeSports using the riskMap
          let activeSports = sports.map((currentItem1: Sport) => {
            const matchingItem = riskMap.get(currentItem1.SPORT_ID);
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

   fetchRiskHierarchy(sport: any) {
    let user = this.apiService.getUserData();
    if(user.ROLE == 'super_admin') {
      this.maxAllowedRisk = sport.MAX_INTERNAL_RISK ;
      return
    } else {

       let resp = this.apiService.send2ServerRelative(
        `${this.requestEP}/hierarchy/${sport.SPORT_ID}/${this.user_id}`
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
              RATE: rate,
              USER_ID:this.user_id,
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

        updateRisk() {
          if(this.riskFG.valid) {
              let rate = this.riskFG.value.rate
            
              let body = {
                  SPORT_ID: this.editingRowIndex,
                  RATE: rate,
                  USER_ID:this.user_id,
              }
      
              let resp = this.apiService.send2ServerRelative(
                    `${this.requestEP}/sub_account/update`, true, body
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