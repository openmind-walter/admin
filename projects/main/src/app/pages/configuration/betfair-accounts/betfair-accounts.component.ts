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
  linkedRequestEP = 'bf_account_link'
  displayedColumns: string[] = [
    'username',
    'currency_code',
    'country_code',
    'type',
    'is_active',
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
  isLoadingResults = true;
  isRateLimitReached = false;
  isSuperAdmin = false;
  canCreateAccount = false;
  viewLinkedAccount = false;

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
    this.isSuperAdmin = user.ROLE == 'super_admin';
    this.canCreateAccount = user.PERMISSIONS.includes('canCreateBetFairAccount') 
    || user.PERMISSIONS.includes('canCreateQuoteAccount');
    this.fetchLinkedAccount();

  }
  ngAfterViewInit(): void {
    // If the user changes the sort order, reset back to the first page.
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
    this.viewLinkedAccount=false;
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
        this.data = data;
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

  fetchLinkedAccount() {
    let resp = this.apiService.send2ServerRelative(
      `${this.linkedRequestEP}`,
    );
    resp.subscribe((data) => {
      if (data.status == 'ok') {
        this.linkedAccounts = data.result;
      }
    });
  }

  showLinkedAccounts() {
    this.viewLinkedAccount = true;
    this.resultsLength = this.linkedAccounts.length;
    this.isSearchResult = true;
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


  onCheckBoxClick(username: string, id:number, accountType: string, event: any) {
    let body = {
      IS_ACTIVE: event.checked,
      USERNAME: username,
      BF_ACCOUNT_ID: id
    };
    let url = this.viewLinkedAccount ? this.linkedRequestEP: this.requestEP;

    if(event.checked) {
      let index = this.data.findIndex(bf => bf.IS_ACTIVE) == -1 && this.linkedAccounts.findIndex(bl => bl.IS_ACTIVE) == -1;
      if(index) {
        let resp = this.apiService.send2ServerRelative(
          `${url}/enable_disable`,
          true,
          body,
        );
        resp.subscribe((data) => {
          if (data.status == 'ok') 
            this.viewLinkedAccount ?this.fetchLinkedAccount() : this.refreshData();
            console.log('success')
        });
      } else {
        console.log('Active account already exists'); // show this to user as error
        this.viewLinkedAccount?this.fetchLinkedAccount() : this.refreshData();

      }

    } else {
    let resp = this.apiService.send2ServerRelative(
      `${url}/enable_disable`,
      true,
      body,
    );
    resp.subscribe((data) => {
      if (data.status == 'ok') 
        this.viewLinkedAccount?this.fetchLinkedAccount() : this.refreshData();
        console.log('success')
    });
  }
}
}

export interface BetfairAccount {
  ID: number;
  USERNAME: string;
  USER_ID: string;
  CURRENCY_CODE: string;
  COUNTRY_CODE: string;
  ACCOUNT_TYPE: string;
  CREATED_ON: string;
  APP_KEY: string;
  IS_ACTIVE: boolean;
  IS_SELF_FUNDED: boolean;
  WHITE_LABEL_ID: number,
  BF_ACCOUNT_ID: number
}
