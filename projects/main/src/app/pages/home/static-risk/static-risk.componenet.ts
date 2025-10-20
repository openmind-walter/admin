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
import {firstValueFrom, of} from "rxjs";
import {catchError, map} from "rxjs/operators";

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
  childRiskLimit: number;
  isLoadingResults = true;
  isRateLimitReached = false;
  uData: any;
  userId: any;
  parentId: any;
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
    this.parentId = this.uData.ROLE == 'operator' ? this.uData.PARENT_ID : this.uData.ID ;
    this.userId = localStorage.getItem('userId');
    this.username = localStorage.getItem('userName');
    this.userRole = localStorage.getItem('userRole') ? localStorage.getItem('userRole') : '';
    if (this.userId && this.userRole == 'sub_account' && (this.uData.ROLE == 'master' || this.uData.ROLE == 'super_admin')) {
      this.isSubAccount = true;
    }

    if (!this.isSubAccount) {
      this.displayedColumns.splice(2,0, 'child_limit');
    }

    this.fetchSports();

  }

  async fetchSports() {
    let resp = this.apiService.send2ServerRelative(
      `${this.riskLimitEP}/${this.userId}/${this.parentId}`,
    );

    resp.subscribe(async (data) => {
      if (data.status == 'ok') {

        let result = data.result as RiskLimit[];
        for (const row of result) {
          // Fetch the limit for each row asynchronously
          row.OWN_LIMIT = await this.getOwnLimit(row);
        }

        this.riskLimit = result;
        this.isLoadingResults = false;
      } else {
        this.isRateLimitReached = true;
        this.isLoadingResults = false;

      }
    })

  }

  getRiskConfigurationMessage(): string {
    const { userId, uData, userRole } = this;

    // Case 1: No user selected AND current user is Admin or Super Master
    if (!userId ) {
      return 'Please select a user from Home page to configure static risk';
    }

    // Case 2: User selected, but role mismatch for Super Admin
    if (userId && !(userRole === 'admin' || userRole === 'sub_account') && (uData.ROLE === 'super_admin' || (this.uData.ROLE == 'operator' && this.uData.PARENT_ROLE == 'super_admin'))) {
      return 'You can only configure static risk for Admin and Sub account role';
    }

    // Case 3: User selected, but role mismatch for Admin
    if (userId && userRole !== 'super_master' && (uData.ROLE === 'admin' || (this.uData.ROLE == 'operator' && this.uData.PARENT_ROLE == 'admin'))) {
      return 'You can only configure static risk for super master';
    }

    // Case 4: User selected, but role mismatch for Super Master
    if (userId && userRole !== 'master' && (uData.ROLE === 'super_master' || (this.uData.ROLE == 'operator' && this.uData.PARENT_ROLE == 'super_master'))) {
      return 'You can only configure static risk for master';
    }

    this.canConfigureRisk = true;
    return '';
  }

  getMaxChildRiskLimit(sportId: any ): Promise<number> {
    let body = {
      USER_ID: this.userId,
      SPORT_ID: sportId,
      PARENT_ID: this.parentId,
    };
    return firstValueFrom(
      this.apiService.send2ServerRelative(
        `${this.requestEP}/child_limit`, true, body
      ).pipe(
        map((data) => {
          if (data.status === 'ok' && data.result && data.result[0]) {
            return data.result[0]['CHILD_LIMIT']
          }
          return 0.0;
        }),
        catchError((error) => {
          console.error('Failed to fetch :', error);
          return of(0.0);
        })
      )
    );
  }

  setRisk() {
    if (this.riskFG.valid) {
      let rate = this.riskFG.value.rate

      let body = {
        SPORT_ID: this.editingRowIndex,
        RATE: rate,
        USER_ID: this.userId,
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
        USER_ID: this.userId,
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
        PARENT_ID: this.parentId,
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

  async getOwnLimit(risk: RiskLimit): Promise<number> {
    if (this.uData.ROLE === 'super_admin') {
      if (this.userRole === 'admin') {
        return this.fixedRiskLimit - risk.CHILD_LIMIT
      } else {
        let childLimit = await this.getMaxChildRiskLimit(risk.SPORT_ID);
        return this.fixedRiskLimit - childLimit;
      }
    }

    return risk.OWN_LIMIT;
  }

  editRow(row: any) {
    this.editingRowIndex = row.SPORT_ID;
    this.maxAllowedRisk = this.isSubAccount ? safeParseFloat(row.OWN_LIMIT) : this.uData.ROLE == 'super_admin' ? (this.fixedRiskLimit - safeParseFloat(row.CHILD_LIMIT)):
      safeParseFloat(row.OWN_LIMIT) - safeParseFloat(row.CHILD_LIMIT);
  }

  async setLimit(row: any) {
    this.editLimit = row.SPORT_ID;
    this.riskFG.setValue({
      rate: row.RATE,
      childRate: row.CHILD_LIMIT
    })

    let childLimit = await this.getMaxChildRiskLimit(row.SPORT_ID);
    this.maxAllowedRiskLimit = this.uData.ROLE == 'super_admin' ? this.fixedRiskLimit - safeParseFloat(row.RATE): safeParseFloat(row.OWN_LIMIT) - safeParseFloat(row.RATE);
  }

  updateRow(row: any) {
    this.editingRowIndex = row.SPORT_ID;
    this.maxAllowedRisk = this.isSubAccount ? safeParseFloat(row.OWN_LIMIT) : this.uData.ROLE == 'super_admin' ? (this.fixedRiskLimit - safeParseFloat(row.CHILD_LIMIT)):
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
