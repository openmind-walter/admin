import {AfterViewInit, Component, Input, OnChanges, SimpleChanges, ViewChild} from '@angular/core';
import {MatPaginator} from '@angular/material/paginator';
import {MatSort, MatSortModule} from '@angular/material/sort';
import {merge, Observable, of as observableOf} from 'rxjs';
import {catchError, map, startWith, switchMap} from 'rxjs/operators';
import {ApiResponse, ApiService,} from '../../../../../../../shared/src/lib/services/api.service';
import {Router} from '@angular/router';
import {MatCheckboxModule} from '@angular/material/checkbox';
import {MatProgressSpinnerModule} from '@angular/material/progress-spinner';
import {MatCardModule} from '@angular/material/card';
import {MatTableModule} from '@angular/material/table';
import {MatFormFieldModule} from '@angular/material/form-field';
import {ReactiveFormsModule} from '@angular/forms';
import {MatInputModule} from '@angular/material/input';
import {MatButton} from '@angular/material/button';
import {DecimalPipe} from "@angular/common";

@Component({
  selector: 'bet-placement',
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
    DecimalPipe,
  ],
  providers: [ApiService],
  templateUrl: './bet-placement.component.html',
})
export class BetPlacementComponent implements AfterViewInit, OnChanges {

  @Input() searchParam:any;
  requestEP = 'bf_placement';
  displayedColumns: string[] = ['id','bf_bet_id', 'market_id', 'user_name', 'price','placed_on','settled_on', 'ex_rate', 'result', 'status'];
  data: BetPlacement[] = [];
  // searchParam = new FormControl('');
  isSearchResult = false;

  //Get this from client side
  maxLength = 100;
  resultsLength = 0;
  itemsPerPage = 10;
  isLoadingResults = true;
  isRateLimitReached = false;

  @ViewChild(MatPaginator) paginator: MatPaginator = Object.create(null);
  @ViewChild(MatSort) sort: MatSort = Object.create(null);

  // tslint:disable-next-line - Disables all
  constructor(
    private apiService: ApiService,
    private router: Router,
  ) {

  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['searchParam']) {

      if(changes['searchParam'].currentValue.length == 0) {
        this.refreshData();
        this.isSearchResult = false;
      } else {
        this.search();
      }
     }

    }



  ngAfterViewInit(): void {
    console.log('INIT');
    // If the user changes the sort order, reset back to the first page.
    this.sort.sortChange.subscribe(() => {
      this.paginator.pageIndex = 0;
    });
    this.refreshData();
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
          this.isSearchResult = false;

          return data.result;
        }),
        catchError(() => {
          this.isLoadingResults = false;
          this.isRateLimitReached = true;
          return observableOf([]);
        }),
      )
      .subscribe((data) => {
        this.data = data.filter(item => item.STATUS !== 'ERROR');
        this.isLoadingResults = false;
        this.isSearchResult = false;

      });
  }

  fetch(
    url: string,
    sort: string,
    order: string,
    page: number,
  ): Observable<ApiResponse> {
    let ep = `${url}${page}/${this.itemsPerPage}/${sort}/${order}`;
    console.log(ep);
    return this.apiService.send2ServerRelative(ep);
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

  async search() {
    let resp = this.apiService.send2ServerRelative(
      `${this.requestEP}/search/${this.searchParam}`,
    );
    resp.subscribe((data) => {
      console.log(data);
      if (data.status == 'ok') {
        this.data = data.result.filter((item: { STATUS: string; }) => item.STATUS !== 'ERROR');
        this.resultsLength = data.result.length;
        this.isSearchResult = true;
      }
    });
  }

  formatDate(dateString: string) {
    if(dateString.length == 0) {
      return '';
    } else {
       const date = new Date(dateString);
      return date.toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: 'numeric',
        hour12: false
      });
    }

  }
}

export interface BetPlacement {
  ID: number,
  USER_ID: string,
  SELECTION_ID: number,
  MARKET_ID: string,
  SPORT_ID: string,
  EVENT_ID: string,
  SIDE: any,
  SIZE: any,
  STAKE: any,
  DEST_SIZE: any,
  PRICE: any,
  HANDICAP: any,
  PERSISTENCE_TYPE: any,
  CREATED_ON: string,
  MATCHED_ON: string,
  PLACED_ON: string
  SETTLED_ON: string,
  EX_RATE: number,
  CANCELLED_ON: string,
  FULLY_PROCESSED: boolean,
  UPDATED_ON: string,
  WALLET_ID: number,
  BF_SIZE: any,
  BF_ACCOUNT_ID: number,
  BF_BET_ID: string,
  BF_MESSAGE: string,
  STATUS: string,
  COMPETITION_NAME: string,
  EVENT_NAME: string,
  USER_NAME: string
}
