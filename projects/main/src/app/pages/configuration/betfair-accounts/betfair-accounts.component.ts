import { Component, ViewChild, AfterViewInit, OnInit } from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { merge, Observable, of as observableOf } from 'rxjs';
import { catchError, map, startWith, switchMap } from 'rxjs/operators';
import {
  ApiResponse,
  ApiService,
} from '../../../../../../shared/src/lib/services/api.service';
import { Router, RouterLink } from '@angular/router';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { FormControl, FormGroup } from '@angular/forms';
import { ReactiveFormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatButton } from '@angular/material/button';
import { TablerIconsModule } from 'angular-tabler-icons';
import { MaterialModule } from '../../../material.module';
import {
  MatDialog,
  MatDialogRef,
  MAT_DIALOG_DATA,
} from '@angular/material/dialog';
import { pageSizeOptions } from '../../../../../../shared/src/lib/utils/common';
import {ConfirmationDialogComponent} from "../../dialog/confirmation-dialog.component";
import {User} from "../../home/users/users.component";
import {Bet} from "../../home/live-markets/market-detail/m-detail.component";

@Component({
  selector: 'betfair-accounts',
  standalone: true,
  imports: [
    MatCardModule,
    MatProgressSpinnerModule,
    MatCheckboxModule,
    MatPaginator,
    MatSortModule,
    MatTableModule,
    MatFormFieldModule,
    ReactiveFormsModule,
    MatInputModule,
    MatButton,
    MaterialModule,
    TablerIconsModule,
    RouterLink,
  ],
  providers: [ApiService],
  templateUrl: './betfair-accounts.component.html',
})
export class BetfairAccountsComponent implements AfterViewInit, OnInit {
  requestEP = 'bf_account';
  displayedColumns: string[] = [
    'username',
    'currency_code',
    'country_code',
    'type',
    'is_active',
    'login_failed',
    'action',
  ];
  data: BetfairAccount[] = [];
  linkedAccounts: BetfairAccount[] = [];
  uData: any;
  isSearchResult = false;
  searchParam = new FormControl('');
  //Get this from client side
  maxLength = 100;
  resultsLength = 0;
  itemsPerPage = 10;
  protected readonly pageSizeOptions = pageSizeOptions;
  isLoadingResults = true;
  isRateLimitReached = false;
  isSuperAdmin = false;
  canCreateAccount = false;
  isDialogOpen = false;
  dialogRef: MatDialogRef<ConfirmationDialogComponent> | null;

  @ViewChild(MatPaginator) paginator: MatPaginator = Object.create(null);
  @ViewChild(MatSort) sort: MatSort = Object.create(null);

  // tslint:disable-next-line - Disables all
  constructor(
    private apiService: ApiService,
    private dialog: MatDialog,
    private router: Router,
  ) {

    this.searchParam.valueChanges.subscribe(value => {
      if(value?.length == 0) {
       this.sort.sortChange.emit();
       this.refreshData();
       this.isSearchResult = false;
     } else {
       this.search();
     }
    })
  }

  ngOnInit(): void {
    let user = this.apiService.getUserData();
    this.uData = user;
    if(user.ROLE == 'super_master') {
      this.displayedColumns.push('ref_id')
    }

    this.isSuperAdmin = user.ROLE == 'super_admin';
    this.canCreateAccount = user.PERMISSIONS.includes('canCreateBetFairAccount')
    || user.PERMISSIONS.includes('canCreateQuoteAccount');

  }
  ngAfterViewInit(): void {
    // If the user changes the sort order, reset back to the first page.
    this.sort.sortChange.subscribe(() => {
      this.paginator.pageIndex = 0;
    });
    this.sort.sortChange.subscribe(() => {
      this.paginator.pageIndex = 0;
    });
    this.refreshData();
  }

  fetchCount() {
    this.maxLength = 100;
    this.apiService
      .send2ServerRelative(`${this.requestEP}/count`)
      .subscribe((data) => {
        if (data.status == 'ok') {
          this.maxLength = data.result[0]['COUNT'];
          this.resultsLength = this.maxLength;
        }
      });
  }

  async refreshData() {
    this.fetchCount();
    merge(this.sort.sortChange, this.paginator.page)
      .pipe(
        startWith({}),
        switchMap(() => {
          this.isLoadingResults = true;
          // tslint:disable-next-line - Disables all
          return this.fetch(
            this.requestEP + '/',
            this.sort.active,
            this.sort.direction,
            this.paginator.pageIndex,
          );
        }),
        map((data) => {
          // Flip flag to show that loading has finished.
          this.isLoadingResults = false;
          this.isRateLimitReached = false;

          return data.result;
        }),
        catchError(() => {
          this.isLoadingResults = false;
          this.isRateLimitReached = true;
          return observableOf([]);
        }),
      )
      .subscribe((data) => {
        let filteredData= data.filter(item => item.REF_ID == 0 || item.IS_LINKED)
        this.data = filteredData;
        this.isLoadingResults = false;
      });
  }

  fetch(
    url: string,
    sort: string,
    order: string,
    page: number,
  ): Observable<ApiResponse> {
    let ep = `${url}${page}/${this.itemsPerPage}/${sort}/${order}`;
    return this.apiService.send2ServerRelative(ep);
  }

  async search() {
    let resp = this.apiService.send2ServerRelative(
      `${this.requestEP}/search/${this.searchParam.value}`,
    );
    resp.subscribe((data) => {
      console.log(data);
      if (data.status == 'ok') {
        this.data = data.result;
        this.resultsLength = data.result.length;
        this.isSearchResult = true;
      }
    });
  }

  confirmDeleteDialog(username: string) {}

  deleteAccount(username: string) {
    let body = {
      USERNAME: username,
    };

    let resp = this.apiService.send2ServerRelative(
      `${this.requestEP}/delete`,
      true,
      body,
    );
    resp.subscribe((data) => {
      if (data.status == 'ok') {
        this.refreshData();
      }
    });
  }


  onCheckBoxClick(row:BetfairAccount, event: any) {
    let body = {
      IS_ACTIVE: event.checked,
      ID: row.ID,
    };

    let resp = this.apiService.send2ServerRelative(
      `${this.requestEP}/enable_disable`,
      true,
      body,
    );
    resp.subscribe((data) => {
      if (data.status == 'ok')
        this.refreshData();
        console.log('success')
    });
  }


  openDialog(
    row: BetfairAccount,
    event: any,
    enterAnimationDuration: string,
    exitAnimationDuration: string
  ): void {
    this.isDialogOpen = true;
    const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
      autoFocus: true,
      width: '450px',
      enterAnimationDuration,
      exitAnimationDuration,
      data: {
        confirmation: true,
        title: 'Deactivate Account',
        description: 'All linked accounts will be unlinked when you deactivate. Are you sure you want to proceed?',
        isDialogOpen: this.isDialogOpen,
        onAction: () => this.onCheckBoxClick(row, event),
        onCancel: () => this.refreshData(),
      },
      disableClose: true,
    });
    this.dialogRef = dialogRef;


    dialogRef.afterClosed().subscribe((result) => {
      this.isDialogOpen = false;
      this.dialogRef = null;
    });
  }

  updateLoginFailed(row:BetfairAccount, event: any) {
    if (row.BF_LOGIN_FAILED && !row.IS_LINKED) {
      let body = {
        BF_LOGIN_FAILED: event.checked,
        ID: row.ID,
      };

      let resp = this.apiService.send2ServerRelative(
        `${this.requestEP}/update_login_failed`,
        true,
        body,
      );
      resp.subscribe((data) => {
        if (data.status == 'ok')
          this.refreshData();
        console.log('success')
      });
    }
    this.refreshData();
  }
}


export interface BetfairAccount {
  ID: number;
  HASHED_USERNAME: string;
  USER_ID: string;
  CURRENCY_CODE: string;
  COUNTRY_CODE: string;
  ACCOUNT_TYPE: string;
  CREATED_ON: string;
  APP_KEY: string;
  IS_ACTIVE: boolean;
  IS_SELF_FUNDED: boolean;
  WHITE_LABEL_ID: number,
  BF_ACCOUNT_ID: number,
  REF_ID: number,
  IS_LINKED: boolean,
  BF_LOGIN_FAILED: boolean,
}
