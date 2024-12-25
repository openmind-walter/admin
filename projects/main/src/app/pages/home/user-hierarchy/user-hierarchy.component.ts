import {AfterViewInit, Component, OnInit, ViewChild} from '@angular/core';
import {MatPaginator} from '@angular/material/paginator';
import {MatSort, MatSortModule} from '@angular/material/sort';
import {merge, Observable, of as observableOf} from 'rxjs';
import {catchError, map, startWith, switchMap} from 'rxjs/operators';
import {ApiResponse, ApiService} from '../../../../../../shared/src/lib/services/api.service';
import {ActivatedRoute, Router, RouterLink} from '@angular/router';
import {MatCheckboxModule} from '@angular/material/checkbox';
import {MatProgressSpinnerModule} from '@angular/material/progress-spinner';
import {MatCardModule} from '@angular/material/card';
import {MatTableModule} from '@angular/material/table';
import {MatFormFieldModule} from '@angular/material/form-field';
import {FormControl, ReactiveFormsModule} from '@angular/forms';
import {MatInputModule} from '@angular/material/input';
import {MatButton} from '@angular/material/button';
import {TablerIconsModule} from 'angular-tabler-icons';
import {MaterialModule} from '../../../material.module';

import {MatDialog,} from '@angular/material/dialog';
import {DecimalPipe} from "@angular/common";
import { pageSizeOptions } from '../../../../../../shared/src/lib/utils/common';

@Component({
  selector: 'user-hierarchy',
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
    DecimalPipe
  ],

  providers: [ApiService],
  templateUrl: './user-hierarchy.component.html',
})
export class UserHierarchyComponent implements OnInit, AfterViewInit {

  requestEP = 'users';
  walletEP = 'wallet';
  displayedColumns: string[] = ['id', 'parent_id','role_name', 'name', 'currency_code', 'balance','last_activity'];
  data: ChildUser[] = [];
  isSearchResult = false;
  searchParam = new FormControl('');

  //Get this from client side
  maxLength = 100;
  resultsLength = 20;
  itemsPerPage = 10;
  isLoadingResults = true;
  isRateLimitReached = false;
  protected readonly pageSizeOptions = pageSizeOptions;

  @ViewChild(MatPaginator) paginator: MatPaginator = Object.create(null);
  @ViewChild(MatSort) sort: MatSort = Object.create(null);

  // tslint:disable-next-line - Disables all
  constructor(private apiService: ApiService, private dialog: MatDialog, private router: Router, private activatedRoute: ActivatedRoute) {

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
  }
  ngAfterViewInit(): void {
    console.log('INIT');
    // If the user changes the sort order, reset back to the first page.
    this.sort.sortChange.subscribe(() => {
      this.paginator.pageIndex = 0;
    });
    this.paginator.page.subscribe(() => {
      this.itemsPerPage = this.paginator.pageSize;
    });
    this.refreshData();
  }

  fetchAccount() {
    //add is_hidden no to the query
    this.maxLength = 100;
    this.apiService
      .send2ServerRelative(`${this.requestEP}/get_children/count`)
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
          // this.resultsLength = data.result.length;

          return data.result;
        }),
        catchError(() => {
          this.isLoadingResults = false;
          this.isRateLimitReached = true;
          return observableOf([]);
        })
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
    page: number
  ): Observable<ApiResponse> {
    let ep = `${url}get_children/${page}/${this.itemsPerPage}/${sort}/${order}`;
    return this.apiService.send2ServerRelative(ep);
  }

  async search() {
    let resp = this.apiService.send2ServerRelative(
      `${this.requestEP}/get_children/search/${this.searchParam.value}`
    );
    resp.subscribe((data) => {
      if (data.status == 'ok') {
        this.data = data.result;
        this.resultsLength = data.result.length;
        this.isSearchResult = true;
      }
    });
  }

  handleCopy(name: string) {
    navigator.clipboard.writeText(name)
  }
}

export interface ChildUser {
  ID: string,
  PARENT_ID: string,
  NAME: string,
  EMAIL: string,
  IS_ACTIVE: boolean,
  IS_HIDDEN: boolean,
  ROLE_NAME: string,
  WALLET_ID: number,
  BALANCE: number,
  TOTAL_EXPOSURE: number,
  RISK_EXPOSURE: number,
  CURRENCY_CODE: string,

}
