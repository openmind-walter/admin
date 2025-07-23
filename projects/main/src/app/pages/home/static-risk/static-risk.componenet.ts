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
import {DecimalPipe, NgIf} from "@angular/common";
import {safeParseFloat} from "../../../../../../shared/src/lib/utils/common";

@Component({
  selector: 'static-risk',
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
    MatProgressSpinner,
    DecimalPipe,
    NgIf
  ],
  providers: [ApiService],
  templateUrl: './static-risk.component.html',
})
export class StaticRiskComponent implements OnInit {

  requestEP = 'risk';
  riskLimitEP = 'risk_limit';
  sportsEP = 'sports';
  activeSports: Sport[] = [];
  riskLimit: RiskLimit[] = [];
  risks: Risk[];
  sportId: number;
  displayedColumns: string[] = ['name', 'own_limit', 'rate', 'action', 'add_row'];
  editingRowIndex = '';
  editLimit = '';
  riskHierarchy: any;
  totalRisk = 0;
  maxAllowedRisk: number;
  maxAllowedRiskLimit: number;
  isLoadingResults = true;
  isRateLimitReached = false;
  uData: any;
  userId: any;
  username: any;
  userRole: any;
  isSubAccount = false;
  canConfigureRisk = false;

  riskFG = new FormGroup({
    rate: new FormControl(0, [Validators.required, Validators.min(0), this.maxValueValidator()]),
    childRate: new FormControl(0, [Validators.min(0), this.maxChildLimitValidator()])
  })

  fixedRiskLimit = 100;
  constructor(private apiService: ApiService, private router: Router) {
  }

  maxValueValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const inputValue = parseFloat(control.value);
      const multiplier = Math.pow(10, 2);
      const roundedInputValue = Math.round(inputValue * multiplier) / multiplier;
      const roundedMaxValue = Math.round(this.maxAllowedRisk * multiplier) / multiplier;

      if (roundedInputValue > roundedMaxValue) {
        return {maxValue: true};
      }
      return null;
    };
  }

  maxChildLimitValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const inputValue = parseFloat(control.value);
      const multiplier = Math.pow(10, 2);
      const roundedInputValue = Math.round(inputValue * multiplier) / multiplier;
      const roundedMaxValue = Math.round(this.maxAllowedRiskLimit * multiplier) / multiplier;

      if (roundedInputValue > roundedMaxValue) {
        return { maxLimit: true};
      }
      return null;
    };
  }

  ngOnInit(): void {
    this.uData = this.apiService.getUserData();
    this.userId = localStorage.getItem('userId');
    this.username = localStorage.getItem('userName');
    this.userRole = localStorage.getItem('userRole') ? localStorage.getItem('userRole') : '';
    if (this.userId && this.userRole == 'sub_account' && (this.uData.ROLE == 'master' || this.uData.ROLE == 'super_admin')) {
      this.isSubAccount = true;
    }

    if (!this.isSubAccount && this.uData.ROLE !== 'master' && this.userId) {
      this.displayedColumns.splice(2,0, 'child_limit');
    }

    this.fetchSports();
  }

  async fetchSports() {
    let resp = this.apiService.send2ServerRelative(
      `${this.riskLimitEP}/${this.userId}`,
    );

    resp.subscribe((data) => {
      if (data.status == 'ok') {
        this.riskLimit = data.result;
        this.isLoadingResults = false;
      } else {
        this.isRateLimitReached = true;

      }
    })

  }

  getRiskConfigurationMessage(): string {
    const { userId, uData, userRole } = this;

    // Case 1: No user selected AND current user is Admin or Super Master
    if (!userId && (uData.ROLE === 'admin' || uData.ROLE === 'super_master')) {
      return 'Please select a user from Home page to configure static risk';
    }

    // Case 2: User selected, but role mismatch for Super Admin
    if (userId && (userRole == 'super_master' || userRole == 'master') && uData.ROLE === 'super_admin') {
      return 'You can only configure static risk for Admin and Sub Account roles';
    }

    // Case 3: User selected, but role mismatch for Admin
    if (userId && userRole !== 'super_master' && uData.ROLE === 'admin') {
      return 'You can only configure static risk for super master';
    }

    // Case 4: User selected, but role mismatch for Super Master
    if (userId && userRole !== 'master' && uData.ROLE === 'super_master') {
      return 'You can only configure static risk for master';
    }

    this.canConfigureRisk = true;
    return '';
  }

  // fetchRiskHierarchy(sport: any) {
  //   if (this.uData.ROLE == 'super_admin') {
  //     this.maxAllowedRisk = sport.MAX_INTERNAL_RISK;
  //     return
  //   } else {
  //     let resp = this.apiService.send2ServerRelative(
  //       `${this.requestEP}/hierarchy/${sport.SPORT_ID}`
  //     );
  //
  //     resp.subscribe((data) => {
  //       if (data.status == 'ok') {
  //         this.maxAllowedRisk = data.result[0]['GET_MAX_ALLOWED_RISK'];
  //       }
  //     })
  //   }
  // }

  setRisk() {
    if (this.riskFG.valid) {
      let rate = this.riskFG.value.rate

      let body = {
        SPORT_ID: this.editingRowIndex,
        RATE: rate,
        USER_ID: this.isSubAccount? this.userId: this.uData.ID,
      }

      let ep = this.isSubAccount ? `${this.requestEP}/sub_account` : this.requestEP;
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
    if (this.riskFG.valid) {
      let rate = this.riskFG.value.rate

      let body = {
        SPORT_ID: this.editingRowIndex,
        RATE: rate,
        USER_ID: this.isSubAccount? this.userId: this.uData.ID,
      }

      let ep = this.isSubAccount ? `${this.requestEP}/sub_account` : `${this.requestEP}/update`;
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

  setChildLimit() {
    if (this.riskFG.get('childRate')?.valid) {
      let rate = this.riskFG.value.childRate

      let body = {
        SPORT_ID: this.editLimit,
        RATE: rate,
        USER_ID: this.userId,
      }

      let resp = this.apiService.send2ServerRelative(
        `${this.riskLimitEP}`, true, body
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
    this.maxAllowedRisk = this.isSubAccount || this.uData.ROLE == 'super_admin' || this.uData.ROLE == 'master'? safeParseFloat(row.OWN_LIMIT) :
      safeParseFloat(row.OWN_LIMIT) - safeParseFloat(row.CHILD_LIMIT);
  }

  setLimit(row: any) {
    this.editLimit = row.SPORT_ID;
    this.riskFG.setValue({
      rate: row.RATE,
      childRate: row.CHILD_LIMIT
    })

    this.maxAllowedRiskLimit = this.uData.ROLE == 'super_admin' ? this.fixedRiskLimit: safeParseFloat(row.OWN_LIMIT) - safeParseFloat(row.RATE);
  }

  updateRow(row: any) {
    this.editingRowIndex = row.SPORT_ID;
    this.maxAllowedRisk = this.isSubAccount || this.uData.ROLE == 'super_admin' || this.uData.ROLE == 'master'? safeParseFloat(row.OWN_LIMIT) :
      safeParseFloat(row.OWN_LIMIT) - safeParseFloat(row.CHILD_LIMIT)
    this.riskFG.setValue({
      rate: row.RATE, childRate: row.CHILD_LIMIT
    })
  }

  cancelUpdate() {
    this.editingRowIndex = '';
  }

  cancelSetLimit() {
    this.editLimit = ''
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


  protected readonly Number = Number;
}

export interface RiskLimit {
  NAME: string,
  SPORT_ID: string,
  RATE: number  | null,
  OWN_LIMIT: number,
  CHILD_LIMIT: number
}

export interface Risk {
  USER_ID: string,
  CHILD_USER_ID: string,
  SPORT_ID: string,
  RATE: number | null
  OWN_LIMIT: number,
  CHILD_LIMIT: number
}

export interface Sport {
  NAME: string
  SPORT_ID: string,
  RATE: number | null,
  MAX_INTERNAL_RISK: number,
  MAX_EXTERNAL_RISK: number
}
