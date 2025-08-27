import {
  ChangeDetectionStrategy,
  Component,
  viewChild,
  OnInit,
  ChangeDetectorRef,
  ViewChild,
  AfterViewInit, inject
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import {MatNativeDateModule, MatOption} from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatCardModule } from '@angular/material/card';
import {FormControl, FormGroup, Validators} from '@angular/forms';
import { ReactiveFormsModule } from '@angular/forms';
import { catchError, map, merge, Observable, of as observableOf, startWith, switchMap } from 'rxjs';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatButton } from '@angular/material/button';
import { CommonModule, DecimalPipe } from "@angular/common";
import { ApiResponse, ApiService } from '../../../../../../shared/src/lib/services/api.service';
import moment from 'moment';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { HttpClient } from '@angular/common/http';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { environment } from '../../../../../../shared/src/lib/environments/environment';
import { MatIcon } from "@angular/material/icon";
import { FeatureFlagService } from "../../../../../../shared/src/lib/services/feature-flag.service";
import { SnackbarService } from "../../../../../../shared/src/lib/services/snackbar.service";
import { pageSizeOptions } from '../../../../../../shared/src/lib/utils/common';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialog } from '@angular/material/dialog';
import { SbBetCheckComponent } from '../sb-bet-check/sb-bet-check.component';
import { BfBetCheckComponent } from '../bf-bet-check/bf-bet-check.component';
import {MatSelect} from "@angular/material/select";
@Component({
  selector: 'bet-info',
  standalone: true,
  providers: [ApiService],
  imports: [
    MatButtonModule,
    MatCheckboxModule,
    MatProgressSpinnerModule,
    MatFormFieldModule,
    MatInputModule,
    MatNativeDateModule,
    MatCardModule,
    MatButton,
    MatTableModule,
    ReactiveFormsModule,
    CommonModule,
    MatDatepickerModule,
    MatPaginatorModule,
    MatSortModule,
    MatIcon,
    MatTooltipModule,
    MatOption,
    MatSelect,

  ],
  templateUrl: './bet-info.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BetInfoComponent implements OnInit, AfterViewInit {
  requestCurrentBets = 'get_recent_bets';
  requestPastBets = 'get_past_bets';
  data: RecentBets[] = [];
  recentBetsColumns: string[] = ['name', 'parent', 'id', 'settled_on', 'event_name', 'market_name', 'runner_name', 'betting_type', 'odds', 'price', 'size', 'pl', 'result'];
  searchParam = new FormControl('', Validators.required);
  betStatus = new FormControl('current');
  betType = new FormControl('MATCHED');
  isSearchResult = false;
  resettlementEP = 'resettlement';
  showResettleBtn = false;

  maxLength = 100;
  resultsLength = 0;
  itemsPerPage = 10;
  isLoadingResults = false;
  isRateLimitReached = false;
  protected readonly pageSizeOptions = pageSizeOptions;
  @ViewChild(MatPaginator) paginator: MatPaginator = Object.create(null);
  @ViewChild(MatSort) sort: MatSort = Object.create(null);

  readonly range = new FormGroup({
    dateFrom: new FormControl<Date | null>(null),
    dateTo: new FormControl<Date | null>(null),
  });

  constructor(
    private cdr: ChangeDetectorRef,
    private apiService: ApiService,
    private http: HttpClient,
    private readonly featureFlagService: FeatureFlagService,
    private dialog: MatDialog
  ) {
  }

  ngOnInit(): void {
  }


  ngAfterViewInit() {
    this.showResettleBtn = this.featureFlagService.getFeature('enableResettlement');
    if (this.showResettleBtn) {
      this.recentBetsColumns.push('action')
    }

    this.sort.sortChange.subscribe(() => {
      this.paginator.pageIndex = 0;
    });
    this.paginator.page.subscribe(() => {
      this.itemsPerPage = this.paginator.pageSize;
    });

    // this.refreshData();
  }

  setDateHours() {
    this.range.controls.dateFrom.value?.setHours(0, 0, 0, 0);
    this.range.controls.dateTo.value?.setHours(23, 59, 59, 999);
  }

  async refreshData() {
    await this.fetchCount();
    merge(this.sort.sortChange, this.paginator.page)
      .pipe(
        startWith({}),
        switchMap(() => {
          this.isLoadingResults = true;
          // tslint:disable-next-line - Disables all
          return this.fetch(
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
        this.cdr.detectChanges();

      });
  }

  fetch(
    sort: string,
    order: string,
    page: number,
  ): Observable<ApiResponse> {
    let ep = this.betStatus.value == 'current' ? this.requestCurrentBets : this.requestPastBets
    let dateTo;
    let dateFrom;
    if (this.range.value.dateFrom == null || this.range.value.dateTo == null) {
      dateTo = new Date();
      dateFrom = new Date(dateTo);
      dateFrom.setMonth(dateTo.getMonth() - 6);
    }

    let body = {
      STATUS: this.betType.value,
      NAME: this.searchParam.value,
      DATE_FROM: this.range.value.dateFrom ? this.range.value.dateFrom : dateFrom,
      DATE_TO: this.range.value.dateTo ? this.range.value.dateTo : dateTo,


    }
    return this.apiService.send2ServerRelative(
      `${ep}/${page}/${this.itemsPerPage}/${sort}/${order}`, true, body
    );
  }


  async fetchCount() {
    this.maxLength = 100;
    let ep = this.betStatus.value == 'current' ? this.requestCurrentBets : this.requestPastBets
    let dateTo;
    let dateFrom;
    if (this.range.value.dateFrom == null || this.range.value.dateTo == null) {
      dateTo = new Date();
      dateFrom = new Date(dateTo);
      dateFrom.setMonth(dateTo.getMonth() - 6);
    }
    let body = {
      STATUS: this.betType.value,
      NAME: this.searchParam.value,
      DATE_FROM: this.range.value.dateFrom ? this.range.value.dateFrom : dateFrom,
      DATE_TO: this.range.value.dateTo ? this.range.value.dateTo : dateTo,
    }

    this.apiService
      .send2ServerRelative(`${ep}/count`, true, body)
      .subscribe((data) => {
        if (data.status == 'ok') {
          this.maxLength = data.result[0]['COUNT'];
          this.resultsLength = this.maxLength;
          this.cdr.detectChanges();
        }
      });
  }

  getRowColor(row: any): string {
    if (row.STATUS === 'PENDING') {
      return '';
    } else if (row.STATUS === 'SETTLED') {
      if (row.RESULT === 'WON') {
        return 'row-won';
      } else if (row.RESULT === 'LOST') {
        return 'row-lost';
      }
    }
    return '';
  }
  clear($event: MouseEvent) {
    $event.preventDefault();
    this.data=[];
    this.resultsLength = 0;
    this.searchParam.setValue('');
    this.range.setValue({dateFrom: null, dateTo: null});
    this.cdr.detectChanges();
  }

  onSubmit($event: MouseEvent) {
    $event.preventDefault();
    this.paginator.pageIndex = 0;
    this.searchParam.markAsTouched();

    if (this.searchParam.valid) {
      this.refreshData();
    }
  }

  fetchBetsByStatus() {
    if (this.betStatus.value == 'current') {
      this.betType.setValue('MATCHED');
    } else {
      this.betType.setValue('SETTLED');
    }
  }

  fetchBetsByType() {
  }

  resettle(row: RecentBets) {
    let body = {
      BET_ID: row.ID,
      RESULT: row.RESULT == 'WON'? 1 : 0,
      NEW_RESULT: row.RESULT == 'WON'? 0 : 1,
      PROCESSED: false,
      SELECTION_ID: row.SELECTION_ID,
      MARKET_ID: row.MARKET_ID
    }

    this.isLoadingResults = true;
    let resp = this.apiService.send2ServerRelative(
      this.resettlementEP,
      true,
      body
    );
    resp.subscribe((data) => {
      if (data.status == 'ok')
        this.refreshData();
        this.isLoadingResults = false;
    });
  }

}
export interface BetInfos {
  BET_ID: number,
  WALLET_ID: number,
  RISK: number,
  RISK_PAID: number,
  TOTAL_EARNINGS: number,
  PROFIT: number,
  POTENTIAL_PROFIT: any,
  COMMISSION: number,
  RISK_PERECENT: number,
  COMMISSION_PERCENT: number,
  EX_RATE: number,
  PL: any,
  STATUS: any,
  RESULT: string,
  TYPE: any,
  SIDE: 'BACK' | 'LAY',
  NAME: string,
  ROLE_NAME: string,
  PERCENT: number,
  CURRENCY_CODE: string,
  FINAL_AMOUNT: number,
  SELECTION_ID: number,
  MARKET_ID: string,
  PROVIDER_ID: string,
  BETTING_TYPE: string,
  ID: number,
  PRICE: number,
  SELECTION_NAME?: string,
  SETTLED_ON?: string,
  BF_BET_ID?:string
}

export interface RecentBets {
  ID: number,
  SIDE: string,
  NAME: string,
  PARENT: string,
  BF_SIZE: number,
  PRICE: number,
  PRICE_MATCHED: number,
  NORMALIZED_PRICE: number,
  SIZE: number,
  STATUS: any,
  RESULT: string,
  SELECTION_ID: number,
  MARKET_ID: string,
  BETTING_TYPE: string,
  BF_BET_ID: string,
  COMPETITION_NAME: string,
  DESCRIPTION_PREFIX: string,
  DF_ODDS: number,
  EVENT_ID: number,
  EVENT_NAME: string,
  F_ODDS: number,
  MARKET_NAME: string,
  MARKET_TYPE: string,
  ODDS: number,
  PL: number,
  PLACED_ON: string,
  RUNNER_NAME: string,
  SETTLED_ON: string,
  USER_ID: string,




}



