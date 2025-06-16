import {Component, OnInit} from '@angular/core';
import {ApiService} from '../../../../../../shared/src/lib/services/api.service';
import {Router, RouterLink} from '@angular/router';
import {MatCardModule} from '@angular/material/card';
import {MatFormFieldModule} from '@angular/material/form-field';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators
} from '@angular/forms';
import {MatInputModule} from '@angular/material/input';
import {MatButton, MatButtonModule} from '@angular/material/button';
import {TablerIconsModule} from 'angular-tabler-icons';
import {MatTableModule} from '@angular/material/table';
import {MatProgressSpinner} from "@angular/material/progress-spinner";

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
    MatButtonModule,
    MatProgressSpinner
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
    riskHierarchy: any;
    totalRisk = 0;
    maxAllowedRisk: number;
    isLoadingResults = true;
    isRateLimitReached = false;
    uData: any;
    userId: any;
    username: any;
    userRole: any;
    isSubAccount = false;

    riskFG = new FormGroup({
      rate: new FormControl('', [Validators.required, Validators.min(0), this.maxValueValidator()])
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
     this.uData = this.apiService.getUserData();
     this.userId = localStorage.getItem('userId');
     this.username = localStorage.getItem('userName');
     this.userRole = localStorage.getItem('userRole') ? localStorage.getItem('userRole') : '';
     if ( this.userId && this.userRole == 'sub_account' && (this.uData.ROLE == 'master' || this.uData.ROLE == 'super_admin') ) {
       this.isSubAccount = true;
     }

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
          this.isRateLimitReached = true;
        }
      })

    }

   fetchRisks(sports: Sport[]) {
      let ep = this.isSubAccount? `${this.requestEP}/sub_account/${this.userId}`: this.requestEP;
      let resp = this.apiService.send2ServerRelative(
          ep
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
          this.activeSports = sports.map((currentItem1: Sport) => {
            const matchingItem = riskMap.get(currentItem1.SPORT_ID);
            return {
              ...currentItem1,
              RATE: matchingItem ? matchingItem.RATE : null,
            };
          });
          this.isLoadingResults = false;
        } else {
          this.isRateLimitReached=true;
        }
      })

    }

   fetchRiskHierarchy(sport: any) {
    if(this.uData.ROLE == 'super_admin') {
      this.maxAllowedRisk = sport.MAX_INTERNAL_RISK ;
      return
    } else {
       let resp = this.apiService.send2ServerRelative(
        `${this.requestEP}/hierarchy/${sport.SPORT_ID}`
      );

      resp.subscribe((data) => {
        if (data.status == 'ok') {
          this.maxAllowedRisk = data.result[0]['GET_MAX_ALLOWED_RISK'];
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
              USER_ID: this.userId,
          }

          let ep = this.isSubAccount? `${this.requestEP}/sub_account`: this.requestEP;
          let resp = this.apiService.send2ServerRelative(
                ep, true, body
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
                  USER_ID: this.userId,
              }

              let ep = this.isSubAccount? `${this.requestEP}/sub_account`: `${this.requestEP}/update`;
              let resp = this.apiService.send2ServerRelative(
                    ep, true, body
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

  delete(sportId: number) {

    let body = {
      SPORT_ID: sportId,
      USER_ID: this.userId,
    }
    let resp = this.apiService.send2ServerRelative(
      `${this.requestEP}/delete`, true, body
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
