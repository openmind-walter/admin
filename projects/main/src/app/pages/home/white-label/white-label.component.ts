import { Component, ViewChild, AfterViewInit, OnInit } from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MaterialModule } from '../../../material.module';
import { CommonModule } from '@angular/common';
import { merge, Observable, of as observableOf } from 'rxjs';
import { catchError, map, startWith, switchMap } from 'rxjs/operators';
import { Router, RouterLink } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { FormControl, FormGroup, FormBuilder, Validators, AbstractControl, ValidatorFn } from '@angular/forms';
import { ReactiveFormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatButton } from '@angular/material/button';
import { User } from '../users/users.component';
import { ApiService, ApiResponse } from '../../../../../../shared/src/lib/services/api.service';
import { pageSizeOptions } from "../../../../../../shared/src/lib/utils/common";
import { FeatureFlag } from '../../../../../../shared/src/lib/types/feature-flag.type';
import {ConfirmationDialogComponent} from "../../dialog/confirmation-dialog.component";
import {BetfairAccount} from "../../configuration/betfair-accounts/betfair-accounts.component";
import {MatDialog, MatDialogRef} from "@angular/material/dialog";

@Component({
  selector: 'white-label',
  standalone: true,
  imports: [MaterialModule, CommonModule, MatFormFieldModule, ReactiveFormsModule, MatInputModule, RouterLink, MatPaginator, MatSortModule],
  templateUrl: './white-label.component.html',
})
export class WhiteLabelComponent implements AfterViewInit, OnInit {
  requestEP = 'white_label';
  requestFG = 'feature-flag';
  userEP = 'users';
  data: WhiteLabel[] = [];
  disabledWl: WhiteLabel[] = [];
  users: User[] = [];
  user: any;
  displayedColumns: string[] = ['domain_name', 'name', 'bf_account', 'balance', 'exposure', 'available_balance', 'is_active', 'is_disabled', 'is_2fa_enabled', 'sports', 'countries', 'bitslip', 'bm', 'accounts'];

  isSearchResult = false;
  searchParam = new FormControl('');
  //Get this from client side
  maxLength = 100;
  resultsLength = 0;
  itemsPerPage = 10;
  protected readonly pageSizeOptions = pageSizeOptions;
  isLoadingResults = true;
  isRateLimitReached = false;
  fetchFlagList: FeatureFlag[] = [];
  showBM = false;
  isDialogOpen = false;
  isActive = true;
  dialogRef: MatDialogRef<ConfirmationDialogComponent> | null;

  @ViewChild(MatPaginator) paginator: MatPaginator = Object.create(null);
  @ViewChild(MatSort) sort: MatSort = Object.create(null);

  // tslint:disable-next-line - Disables all
  constructor(private apiService: ApiService, private dialog: MatDialog) {

    this.searchParam.valueChanges.subscribe(value => {
      if (value?.length == 0) {
        this.refreshData();
        this.isSearchResult = false;
      } else {
        this.search();
      }
    })
  }

  ngOnInit(): void {
    let user = this.apiService.getUserData();
    this.user = user;
  }
  ngAfterViewInit(): void {
    console.log('INIT');
    // If the user changes the sort order, reset back to the first page.
    this.sort.sortChange.subscribe(() => {
      this.paginator.pageIndex = 0;
    });
    this.sort.sortChange.subscribe(() => {
      this.paginator.pageIndex = 0;
    });
    this.refreshData();
    this.fetchUsers();
    this.fetchFlags()

  }

  fetchFlags() {
    this.apiService.send2ServerRelative(`${this.requestFG}`)
      .subscribe({
        next: async (data) => {
          this.isLoadingResults = false;
          if (data.status == 'ok') {
            this.fetchFlagList = data.result;
          }
        }
      });
  }

  checkFlag(name: string) {
    if (this.fetchFlagList.length == 0) return false;
    let flag = this.fetchFlagList.find(f => f.NAME == name);
    if (!flag) return false;
    return flag?.IS_ENABLED;
  }

  switchTab(value: string) {
    if (value == 'disabled') {
      this.isActive = false;
      this.data = this.disabledWl;
      this.resultsLength = this.disabledWl.length;
    } else {
      this.isActive = true;
      this.refreshData();
    }
  }

  fetchAccount() {
    this.maxLength = 100;
    let URL = this.user.ROLE == 'admin' ? `${this.requestEP}/user/count` : `${this.requestEP}/count` //Admin should only see the white label assigned to it.
    this.apiService
      .send2ServerRelative(URL)
      .subscribe((data) => {
        if (data.status == 'ok') {
          this.maxLength = data.result[0]['COUNT'];
          this.resultsLength = this.maxLength;
        }
      });
  }
  async refreshData() {
    this.fetchAccount();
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
            this.paginator.pageIndex
          );
        }),
        map((data) => {
          // Flip flag to show that loading has finished.
          this.isLoadingResults = false;
          this.isRateLimitReached = false;
          this.isSearchResult = false;

          return data.result;
        }),
        catchError(() => {
          this.isLoadingResults = false;
          this.isRateLimitReached = true;
          return observableOf([]);
        })
      )
      .subscribe((data) => {
        this.data = data.filter(d => !d.IS_DISABLED);
        this.disabledWl = data.filter(d => d.IS_DISABLED);
        this.isLoadingResults = false;
        this.isSearchResult = false;
      });
  }

  fetch(
    url: string,
    sort: string,
    order: string,
    page: number
  ): Observable<ApiResponse> {
    let URL = this.user.ROLE == 'admin' ? `${url}user/` : url //Admin should only see the white label assigned to it.
    let ep = `${URL}${page}/${this.itemsPerPage}/${sort}/${order}`;
    return this.apiService.send2ServerRelative(ep);
  }

  fetchUsers() {
    let resp = this.apiService.send2ServerRelative(this.userEP);
    resp.subscribe((data) => {
      if (data.status == 'ok') {
        this.users = data.result;
      }
    });
  }

  async search() {
    let resp = this.apiService.send2ServerRelative(
      `${this.requestEP}/search/${this.searchParam.value}`
    );
    resp.subscribe((data) => {
      console.log(data);
      if (data.status == 'ok') {
        this.data = data.result;
        this.isSearchResult = true;
      }
    });
  }

  onCheckBoxClick(name: string, adminUser: string, event: any) {
    let body = {
      IS_ACTIVE: event.checked,
      DOMAIN_NAME: name,
    };

    if (event.checked) {
      let index = this.data.findIndex(wl => wl.NAME == adminUser && wl.IS_ACTIVE) == -1;
      if (index) {
        let resp = this.apiService.send2ServerRelative(
          this.requestEP + '/enable_disable',
          true,
          body
        );
        resp.subscribe((data) => {
          if (data.status == 'ok')
            this.refreshData();
        });
      } else {
        console.log('There is acitve admin user')
        this.refreshData();
      }
    } else {
      let resp = this.apiService.send2ServerRelative(
        this.requestEP + '/enable_disable',
        true,
        body
      );
      resp.subscribe((data) => {
        if (data.status == 'ok')
          this.refreshData();
      });
    }

  }

  onDisableWl(name: string, event: any) {
    let body = {
      IS_DISABLED: event.checked,
      DOMAIN_NAME: name,
    };

    if (event.checked) {
        let resp = this.apiService.send2ServerRelative(
          this.requestEP + '/disable',
          true,
          body
        );
        resp.subscribe((data) => {
          if (data.status == 'ok')
            this.refreshData();
        });
      } else {
        console.log('You can not enable wl')
        this.refreshData();
      }
    }

  onEnable2FA(name: string, event: any) {
    let body = {
      ENABLE_2FA: event.checked,
      DOMAIN_NAME: name,
    };
    let resp = this.apiService.send2ServerRelative(
      this.requestEP + '/enable_2fa',
      true,
      body
    );
    resp.subscribe((data) => {
      if (data.status == 'ok')
        this.refreshData();
    });
  }


  openDialog(
    name: string,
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
        title: 'Disable White Label',
        description: 'You can not revert this action. Are you sure you want to proceed?',
        isDialogOpen: this.isDialogOpen,
        onAction: () => this.onDisableWl(name, event),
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
    geBalance(row: WhiteLabel) {
    let exposure = Number(row.EXPOSURE)
    return Number(row.AVAILABLE_TO_BET_BALANCE) + Math.abs(exposure);
  }

}

export interface WhiteLabel {
  ID: string,
  DOMAIN_NAME: string,
  NAME: string,
  USER_ID: string,
  CREATED_ON: string,
  IS_ACTIVE: boolean,
  IS_DISABLED: boolean,
  AVAILABLE_TO_BET_BALANCE: number,
  EXPOSURE: number,
  CURRENCY_CODE: string,
  COUNTRY_CODE: string,
  BF_ACCOUNT_NAME: string,
  IS_2FA_ENABLED: boolean,

}
