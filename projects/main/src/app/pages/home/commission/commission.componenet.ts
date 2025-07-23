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
import {Sport} from '../risk/risk.componenet';
import {MatProgressSpinner} from "@angular/material/progress-spinner";
import {NgIf} from "@angular/common";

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
    MatButtonModule,
    MatProgressSpinner
  ],
  providers: [ApiService],
  templateUrl: './commission.component.html',
})
export class CommissionComponent implements OnInit {

  requestEP = 'commission'
  sportsEP = 'sports';
  activeSports: Sport[] = [];
  commissions: Commission[];
  displayedColumns: string[] = ['name', 'rate', 'action', 'add_row'];
  isLoadingResults = true;
  isRateLimitReached = false;
  commissionFG = new FormGroup({
    rate: new FormControl('', [Validators.required, Validators.min(0), this.maxValueValidator()])
  })
  commissionHierarchy: any;
  totalCommission: number;
  editingRowIndex = '';
  maxAllowedCommission: number;
  uData: any;
  userId: any;
  username: any;
  userRole: any;
  isSubAccount = false;

  constructor(private apiService: ApiService, private router: Router) {
  }

  maxValueValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (control.value > this.maxAllowedCommission) {
        return {maxValue: true};
      }
      return null;
    };
  }

  ngOnInit(): void {
    this.uData = this.apiService.getUserData();
    this.userId = localStorage.getItem('userId');
    this.username = localStorage.getItem('userName');
    this.userRole = localStorage.getItem('userRole') ? localStorage.getItem('userRole') : '';
    if (this.userId && this.userRole == 'sub_account' && this.uData.ROLE == 'master' ) {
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
        this.fetchCommissions(data.result)
      } else {
        this.isLoadingResults = false;
        this.isRateLimitReached = true;
      }
    })

  }

  fetchCommissions(sports: Sport[]) {
    let ep = this.isSubAccount ? `${this.requestEP}/sub_account/${this.userId}` : this.requestEP;
    let resp = this.apiService.send2ServerRelative(
      ep
    );

    resp.subscribe((data) => {
      if (data.status == 'ok') {

        let commissions = data.result;
        // Create a map for quick lookup of commissions by SPORT_ID
        const commissionMap = new Map<string, Commission>();
        commissions.forEach((commission: Commission) => {
          commissionMap.set(commission.SPORT_ID, commission);
        });

        this.activeSports = sports.map((currentItem1: Sport) => {
          const matchingItem = commissionMap.get(currentItem1.SPORT_ID);
          return {
            ...currentItem1,
            RATE: matchingItem ? matchingItem.RATE : null,
          };
        });
        this.isLoadingResults = false;
      } else {
        this.isRateLimitReached = true;
      }
    })

  }

  fetchCommissionHierarchy(sportId: string) {
    let resp = this.apiService.send2ServerRelative(
      `${this.requestEP}/hierarchy/${sportId}`
    );

    resp.subscribe((data) => {
      if (data.status == 'ok') {
        this.maxAllowedCommission = data.result[0]['GET_MAX_ALLOWED_COMMISSION'];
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
    this.commissionFG.setValue({
      rate: row.RATE
    })
  }

  cancelUpdate() {
    this.editingRowIndex = '';
  }

  setCommission() {
    if (this.commissionFG.valid) {
      let rate = this.commissionFG.value.rate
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

  updateCommission() {
    if (this.commissionFG.valid) {
      let rate = this.commissionFG.value.rate
      let uid = this.userId ? this.userId : this.uData.ID;
      let body = {
        SPORT_ID: this.editingRowIndex,
        RATE: rate,
        USER_ID: uid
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

export interface Commission {
  USER_ID: string,
  SPORT_ID: string,
  RATE: number
}
