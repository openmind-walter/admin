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
import { ConfirmationDialogComponent } from '../../dialog/confirmation-dialog.component';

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
    'is_active',
    'action',
  ];
  data: BetfairAccount[] = [];
  uData: any;
  disabled = false;

  isSearchResult = false;
  searchParam = new FormControl('');
  //Get this from client side
  maxLength = 100;
  resultsLength = 20;
  itemsPerPage = 10;
  isLoadingResults = true;
  isRateLimitReached = false;

  @ViewChild(MatPaginator) paginator: MatPaginator = Object.create(null);
  @ViewChild(MatSort) sort: MatSort = Object.create(null);

  // tslint:disable-next-line - Disables all
  constructor(
    private apiService: ApiService,
    private dialog: MatDialog,
    private router: Router,
  ) {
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

  ngOnInit(): void {
    let uData = this.apiService.getUserData();
    this.uData = uData;
    this.disabled = uData.ROLE != 'super_master';
  }
  ngAfterViewInit(): void {
    // If the user changes the sort order, reset back to the first page.
    this.sort.sortChange.subscribe(() => {
      this.paginator.pageIndex = 0;
    });
    this.refreshData();
  }

  
  async refreshData() {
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
        let activeAccount = data.result.filter(item => item.IS_ACTIVE == true).length > 0;
        if(activeAccount) {
          this.disabled = true;
        } else {
          this.disabled = false
        }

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
      });
  }

  fetch(
    url: string,
    sort: string,
    order: string,
    page: number,
  ): Observable<ApiResponse> {
    let ep = `${url}${this.uData.ID}/${page}/${this.itemsPerPage}/${sort}/${order}`;
    return this.apiService.send2ServerRelative(ep);
  }

  async search() {
    if (this.searchParam.value?.length == 0) {
      // Search Cleared
      this.isSearchResult = false;
      this.sort.sortChange.emit();
      this.resultsLength = this.maxLength;
      this.refreshData();
      return;
    }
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

  openDialog(
    username: string,
    enterAnimationDuration: string,
    exitAnimationDuration: string,
  ): void {
    const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
      width: '290px',
      enterAnimationDuration,
      exitAnimationDuration,
      data: {
        onDelete: () => this.deleteAccount(username),
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      console.log(result);
    });
  }

  onCheckBoxClick(username: string, event: any) {
    let body = {
      IS_ACTIVE: event.checked,
      USERNAME: username,
    };

    if(event.checked) {
      let index = this.data.findIndex(bf => bf.IS_ACTIVE) == -1;
      if(index) {
        let resp = this.apiService.send2ServerRelative(
          this.requestEP + '/enable_disable',
          true,
          body,
        );
        resp.subscribe((data) => {
          if (data.status == 'ok') 
            this.refreshData();
        });
      } else {
        console.log('Active account already exists'); // show this to user as error
        this.refreshData();
      }

    } else {
    let resp = this.apiService.send2ServerRelative(
      this.requestEP + '/enable_disable',
      true,
      body,
    );
    resp.subscribe((data) => {
      if (data.status == 'ok') 
        this.refreshData();
    });
  }
}
}

export interface BetfairAccount {
  ID: number;
  USERNAME: string;
  CURRENCY_CODE: string;
  COUNTRY_CODE: string;
  ACCOUNT_TYPE: string;
  CREATED_ON: string;
  APP_KEY: string;
  IS_ACTIVE: boolean;
  IS_SELF_FUNDED: boolean;
  WHITE_LABEL_ID: number
}
