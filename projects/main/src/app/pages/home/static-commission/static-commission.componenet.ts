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
  selector: 'static-commission',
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
    NgIf
  ],
  providers: [ApiService],
  templateUrl: './static-commission.component.html',
})
export class StaticCommissionComponent implements OnInit {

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
  canConfigureCommission = false;
  parentId: any;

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
    this.parentId = this.uData.ROLE == 'operator' ? this.uData.PARENT_ID : this.uData.ID
    this.userId = localStorage.getItem('userId');
    this.username = localStorage.getItem('userName');
    this.userRole = localStorage.getItem('userRole') ? localStorage.getItem('userRole') : '';
    if (this.userId && this.userRole == 'sub_account' && (this.uData.ROLE == 'master' || (this.uData.ROLE == 'operator' && this.uData.PARENT_ROLE == 'master')) ) {
      this.isSubAccount = true;
    }
    this.fetchSports();
  }

  getCommissionConfigurationMessage(): string {
    const { userId, uData, userRole } = this;

    //Case 1: No user selected AND current user is Admin or Super Master
    if (!userId) {
      return 'Please select a user from Home page to configure static commission';
    }

    // Case 2: User selected, but role mismatch for Super Admin
    if (userId && userRole !== 'admin' && (uData.ROLE === 'super_admin' || (this.uData.ROLE == 'operator' && this.uData.PARENT_ROLE == 'super_admin')) ) {
      return 'You can only configure static commission for Admin.';
    }

    // Case 3: User selected, but role mismatch for Admin
    if (userId && userRole !== 'super_master' && (uData.ROLE === 'admin' || (this.uData.ROLE == 'operator' && this.uData.PARENT_ROLE == 'admin'))) {
      return 'You can only configure static commission for super master';
    }

    // Case 4: User selected, but role mismatch for Super Master
    if (userId && userRole !== 'master' && (uData.ROLE === 'super_master' || (this.uData.ROLE == 'operator' && this.uData.PARENT_ROLE == 'super_master'))) {
      return 'You can only configure static commission for master';
    }

    if (userId && userRole !== 'sub_account' && (uData.ROLE === 'master' || (this.uData.ROLE == 'operator' && this.uData.PARENT_ROLE == 'master'))) {
      return 'You can only configure static commission for sub account';
    }

    this.canConfigureCommission = true;
    return '';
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
    let uid = this.userId ? this.userId : this.uData.ID;

    let ep = this.isSubAccount ? `${this.requestEP}/sub_account/${this.userId}/${this.parentId}` : `${this.requestEP}/${uid}`;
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
        this.isLoadingResults = false;
        this.isRateLimitReached = true;
      }
    })

  }

  fetchCommissionHierarchy(sportId: string) {
    let uid = this.userId;
    let resp = this.apiService.send2ServerRelative(
      `${this.requestEP}/max_allowed/${sportId}/${uid}`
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
      let uid = this.userId ? this.userId : this.uData.ID;
      let body = {
        SPORT_ID: this.editingRowIndex,
        RATE: rate,
        USER_ID: uid,
        PARENT_ID : this.parentId
      }

      let ep = this.isSubAccount ? `${this.requestEP}/sub_account` : `${this.requestEP}/child`;
      let resp = this.apiService.send2ServerRelative(
        ep, true, body
      );

      resp.subscribe((data) => {
        if (data.status == 'ok') {
          window.location.reload();
        } else {
          //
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
        USER_ID: uid,
        PARENT_ID: this.parentId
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
      PARENT_ID: this.parentId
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
