import {AfterViewInit, Component, OnInit, ViewChild} from '@angular/core';
import {MaterialModule} from '../../../material.module';
import {CommonModule} from '@angular/common';
import {ApiResponse, ApiService,} from '../../../../../../shared/src/lib/services/api.service';
import {ActivatedRoute, Router} from '@angular/router';
import {FormControl, FormGroup, ReactiveFormsModule} from '@angular/forms';
import {MatInputModule} from '@angular/material/input';
import {MatPaginator} from "@angular/material/paginator";
import {MatSort} from "@angular/material/sort";
import {merge, Observable, of as observableOf} from "rxjs";
import {catchError, map, startWith, switchMap} from "rxjs/operators";
import {MarketDetailComponent} from "../settled-markets/market-detail/market-detail.component";
import {provideNativeDateAdapter} from "@angular/material/core";
import {User} from "../users/users.component";


@Component({
  selector: 'account-statement',
  standalone: true,
  imports: [
    MaterialModule,
    CommonModule,
    ReactiveFormsModule,
    MatInputModule,
    MarketDetailComponent
  ],
  providers: [provideNativeDateAdapter()],
  templateUrl: './account-statement.component.html',
})
export class AccountStatementComponent implements OnInit, AfterViewInit{
  requestEP='reports/balance_statement/child'
  data: AccountStatement[];
  columnsToDisplay = ['settled_on', 'bet_id', 'placed_on','description', 'persistence','avg_odds','result','dr','cr','balance'];
  uData: any;
  maxLength = 100;
  resultsLength = 0;
  itemsPerPage = 20;
  isLoadingResults = true;
  isRateLimitReached = false;
  selectedInterval = new FormControl('24');
  walletId: any;
  username: any;
  userId: any;
  parentUser: User;
  readonly range = new FormGroup({
    dateFrom: new FormControl<Date | null>(null),
    dateTo: new FormControl<Date | null>(null),
  });

  @ViewChild(MatPaginator) paginator: MatPaginator = Object.create(null);
  @ViewChild(MatSort) sort: MatSort = Object.create(null);
  constructor(
    private apiService: ApiService,
    private router: Router,
    private activatedRoute: ActivatedRoute
  ) {}

  ngOnInit() {
    this.uData = this.apiService.getUserData();
    this.activatedRoute.queryParamMap.subscribe(p => {
      this.userId = p.get('id');
      this.walletId = p.get('walletId');
      this.username = p.get('name');
    });

    let resp = this.apiService.send2ServerRelative(
      `users/get/${this.uData.ID}`
    );
    resp.subscribe((data) => {
      if (data.status == 'ok') {
        this.parentUser = data.result[0];
        this.setDateInterval();
      }
    });
  }

  setDateInterval() {
    const currentDate = new Date();
    let dateCopy = new Date(currentDate);
    // Subtract the hours (convert hours to milliseconds)
    dateCopy.setHours(dateCopy.getHours() - Number(this.selectedInterval.value));
    this.range.setValue({dateFrom: dateCopy, dateTo: currentDate});

    this.refreshData();

  }

  getParentUserDetail(id:string) {
    let resp = this.apiService.send2ServerRelative(
      `users/get/${id}`
    );
    resp.subscribe((data) => {
      if (data.status == 'ok') {
        this.parentUser = data.result[0];
      }
    });
  }
  ngAfterViewInit() {
    this.sort.sortChange.subscribe(() => {
      this.paginator.pageIndex = 0;
    });
    this.refreshData();
  }

  fetchCount() {
    this.maxLength = 100;
    let body = {
      FROM_DATE: this.range.value.dateFrom,
      TO_DATE: this.range.value.dateTo,
      WALLET_ID: this.walletId? this.walletId : this.parentUser?.WALLET_ID
    }
    let user = this.userId? this.userId : this.parentUser?.ID;
    this.apiService
      .send2ServerRelative(`${this.requestEP}/count/${user}`, true, body)
      .subscribe((data) => {
        if (data.status == 'ok') {
          this.maxLength = data.result[0]['COUNT'];
          this.resultsLength = this.maxLength;
        }
      });
  }

  async refreshData() {
    this.fetchCount();
    merge(this.sort.sortChange,this.paginator.page)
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
          this.isRateLimitReached = data.status !== 'ok';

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
        // this.filteredResult = false;
      });
  }

  fetch(
    url: string,
    sort: string,
    order: string,
    page: number,
  ): Observable<ApiResponse> {
    let user = this.userId? this.userId : this.parentUser?.ID;
    let ep = `${url}${user}/${page}/${this.itemsPerPage}/${sort}/${order}`;
    let body = {
      FROM_DATE: this.range.value.dateFrom,
      TO_DATE: this.range.value.dateTo,
      WALLET_ID: this.walletId? this.walletId : this.parentUser?.WALLET_ID
    }
    return this.apiService.send2ServerRelative(ep, true, body);
  }

  formatNumber(value:number) {
    return Number(value).toFixed(2);
  }
  formatDate(dateString: string) {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      hour12: false
    });
  }

  protected readonly Math = Math;
}

export interface AccountStatement {
  AMOUNT: number,
  AVG_ODDS: number,
  BALANCE: number,
  BET_ID: number,
  COMMISSION: number,
  COMPETITION_NAME: string,
  DESCRIPTION: string,
  EVENT_NAME: string,
  MARKET_ID: string,
  MARKET_NAME: string,
  MARKET_TYPE: string,
  PERSISTENCE: string,
  PLACED_ON: string,
  PROFIT: number,
  RESULT: string,
  RUNNER_NAME: string,
  SETTLED_ON: string,
  SIDE: string,
  SIZE: number,
  SPORT: string,
  START_TIME: string,
  WALLET_ID: number
}


