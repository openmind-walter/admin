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
import { MatNativeDateModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatCardModule } from '@angular/material/card';
import { FormControl } from '@angular/forms';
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

  ],
  templateUrl: './bet-info.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BetInfoComponent implements OnInit, AfterViewInit {
  [x: string]: any;
  selectedBetIds: number[] = [];
  exposureValue: number = 0;
  // accordion = viewChild.required(MatAccordion);
  searchParam = new FormControl();
  requestEP = 'get_bet_risk_info';
  requestBetByDateUrl = 'get_bets';
  requestBetByUserNameUrl = 'get_bets_by_username';
  requestRecentBets = 'get_recent_bets';
  resettlementEP = 'resettlement';
  dataSource1: BetInfos[] = [];
  dataSource2: BetInfos[] = [];
  recentBets: MatTableDataSource<RecentBets> = new MatTableDataSource();
  recentBetsColumns: string[] = ['select', 'id', 'bf_bet_id', 'market_id', 'selection_id', 'selection_name', 'betting_type', 'side', 'name', 'size', 'odds', 'odds_matched', 'potential_profit', 'potential_loss', 'bf_size', 'size_cancelled', 'size_matched', 'status', 'result', 'settled_on', 'action'];
  selectedRowIndex: number | null = null;
  dateControl = new FormControl<Date | null>(null);
  selectedDate = new FormControl();
  isSearchResult = false;
  maxLength = 100;
  resultsLength = 0;
  itemsPerPage = 50;
  protected readonly pageSizeOptions = pageSizeOptions;
  isLoadingResults = true;
  isRateLimitReached = false;
  resettleBets = true;
  showProvider = false;
  @ViewChild(MatPaginator) paginator: MatPaginator = Object.create(null);
  @ViewChild(MatSort) sort: MatSort = Object.create(null);
  data: any;
  snackbar = inject(SnackbarService);

  constructor(
    private cdr: ChangeDetectorRef,
    private apiService: ApiService,
    private http: HttpClient,
    private readonly featureFlagService: FeatureFlagService,
    private dialog: MatDialog

  ) {
  }

  ngOnInit(): void {
    this.getRecentBets();
    this.resettleBets = this.featureFlagService.getFeature('resettleBets');
    this.showProvider = this.featureFlagService.getFeature('showProvider');

    if (this.showProvider) {
      this.recentBetsColumns.push('provider');
    }
  }


  ngAfterViewInit() {
    this.recentBets.paginator = this.paginator;
    this.sort.sortChange.subscribe(() => {
      this.paginator.pageIndex = 0;
    });
    this.paginator.page.subscribe(() => {
      this.itemsPerPage = this.paginator.pageSize;
    });
    // this.refreshData();
  }
  async refreshData() {
    merge(this.sort.sortChange, this.paginator.page)
      .pipe(
        startWith({}),
        switchMap(() => {
          // this.isLoadingResults = true;
          // tslint:disable-next-line - Disables all
          return this.fetch(
            this.requestBetByDateUrl + '/',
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
        this.data = data;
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

  clear() {
    window.location.reload();
  }
  onFetch() {
    const betId = this.searchParam.value?.trim();
    if (!betId) {
      console.error('Please enter a valid Bet ID.');
      return;
    }
    if (betId) {
      this.search();
    }
  }

  searchByUserName() {
    const searchValue = this.searchParam.value;
    console.log('Search value:', searchValue);
    // Add your logic here to handle the search or fetch action
    if (searchValue) {
      this.exposureValue = 0;
      this.searchByName();
    }
  }
  async search() {
    const betId = this.searchParam.value.split(',').map((i: string) => parseInt(i));
    const searchUrl = `${this.requestEP}`;
    let body = {
      BET_ID: betId
    }
    this.isLoadingResults = true;
    this.recentBets.data = [];
    this.cdr.detectChanges();
    let resp = this.apiService.send2ServerRelative(searchUrl, true, body);
    resp.subscribe({
      next: (data: any) => {
        this.isLoadingResults = false;

        if (data.status === 'ok' && data.result?.length) {
          this.recentBets = data.result;
          this.isSearchResult = true;
          this.resultsLength = data.result.length;
          this.selectedBetIds = [];
          data.result.forEach((item: { ID: number; }) => {
            this.selectedBetIds.push(item.ID);
          });
          this.updateExposure();
        } else {
          this.recentBets.data = [];
          this.isSearchResult = false;
          console.warn('No results found.');
        }

        this.cdr.detectChanges();
      },
      error: (err) => {
        this.isLoadingResults = false;
        console.error('Error fetching data:', err);
        this.recentBets.data = [];
        this.isSearchResult = false;
        this.cdr.detectChanges();
      },
    });

  }
  async searchByName() {
    var userName = this.searchParam.value;
    const searchUrl = `${this.requestBetByUserNameUrl}/${userName}`;
    let resp = this.apiService.send2ServerRelative(searchUrl, true);
    resp.subscribe((data: any) => {
      if (data.status == 'ok') {
        this.recentBets.data = data.result;
        this.recentBets.paginator = this.paginator;
        this.paginator.pageIndex = 0;
        // this.processApiResponse(data.result);
        this.cdr.detectChanges();
      }
    });
  }
  async getRecentBets() {
    const searchUrl = `${this.requestRecentBets}`;
    let resp = this.apiService.send2ServerRelative(searchUrl, true);

    resp.subscribe((data: any) => {
      if (data.status === 'ok' && data.result) {
        this.recentBets.data = data.result;
      } else {
        console.error('Failed to fetch bets or no data available');
      }
      this.isLoadingResults = false;
    }, error => {
      console.error('Error fetching bets:', error);
    });
  }
  onDateChange(): void {
    const selectedDate = this.dateControl.value;
    const formattedDate = moment(selectedDate).format('YYYY-MMM-DD');

    const betRequestByDate = {
      FROM_DATE: selectedDate
    }

    let resp = this.apiService.send2ServerRelative(this.requestBetByDateUrl, true, betRequestByDate);
    resp.subscribe((data: any) => {
      if (data.status === 'ok' && data.result) {
        this.recentBets.data = data.result;
      } else {
        console.error('Failed to fetch bets or no data available');
      }
    }, error => {
      console.error('Error fetching bets:', error);
    });
  }
  get_item(betData: any, bet_type: any) {
    return betData.filter((item: any) =>
      item.TYPE === bet_type
    );
  }
  get_items(betData: any, bet_types: any) {
    return betData.filter((item: any) =>
      bet_types.includes(item.TYPE)
    );
  }
  get_wallet_item(betData: any, bet_type: any, wallet_id: any) {
    return betData.filter((item: any) =>
      item.TYPE === bet_type && item.WALLET_ID == wallet_id
    );
  }
  getRowClass(row: any): string {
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

  stake_profit: any = 'Profit';
  wallet_id = "";
  currency_code = "UNSET";
  processApiResponse(betData: any) {
    var BET_STATUS = "unknown";
    this.dataSource1 = this.get_item(betData, 'bet').map((item: any) => {
      console.log(item);
      console.log(item);
      var stake = -item.AMOUNT;
      var profit = +item.AMOUNT;
      this.wallet_id = item.WALLET_ID;
      this.currency_code = item.CURRENCY_CODE;
      var was_settled = item.SETTLED_ON && item.SETTLED_ON.length > 2;
      profit = -stake;
      var status = item.STATUS || 'PENDING';
      this.stake_profit = 'Profit';
      var netProfit: any = 0;
      var commission: any = 0;
      // Handle different statuses
      if (status === "SETTLED") {
        this.stake_profit = "PL";
        profit = +item.AMOUNT;
      } else if (status === "PENDING") {
        this.stake_profit = "Potential Profit";
      }
      // Process commission data
      const commission_item = this.get_item(betData, 'commission');
      for (var i = 0; i < commission_item.length; i++) {
        if (commission_item[i].AMOUNT < 0) {
          commission = +commission_item[i].AMOUNT;
        }
        netProfit = parseFloat(profit + commission).toFixed(2);
      }
      BET_STATUS = status;
      return {
        BET_ID: item.BET_ID,
        WALLET_ID: item.WALLET_ID,
        PROFIT: profit,
        POTENTIAL_PROFIT: item.POTENTIAL_PROFIT,
        COMMISSION: commission,
        RISK: 0,
        PL: netProfit, // Display PL for settled bets
        STATUS: status,
        TYPE: item.TYPE,
        SIDE: item.SIDE,
        TOTAL_EARNINGS: netProfit,
        STAKE: stake,
        PRICE: item.PRICE,
        RISK_PAID: 0,
        CURRENCY_CODE: item.CURRENCY_CODE,
        NAME: item.NAME,
        ROLE_NAME: item.ROLE_NAME,
        PERCENT: item.PERCENT,
      };

    });
    const consolidated = betData.reduce((acc: any, item: any) => {
      const walletId = item.WALLET_ID;
      const amount = +item.AMOUNT;
      if (!acc[walletId]) {
        acc[walletId] = { WALLET_ID: walletId, RISK: 0, RISK_PAID: 0, COMMISSION: 0, EX_RATE: 1 };
      }
      if (item.TYPE === 'risk') {
        acc[walletId].RISK_PERCENT = item.RISK_PERCENT;
        if (BET_STATUS === "pending") {
          console.log(+item.STAKE, +item.RISK_PERCENT)
          acc[walletId].RISK = +item.STAKE * +item.RISK_PERCENT / 100;
        }
        else {
          acc[walletId].RISK_PAID = +amount;
        }
        acc[walletId].EX_RATE = item.RISK_EX_RATE;
      }
      if (item.TYPE === 'commission') {
        acc[walletId].COMMISSION += +amount;
        acc[walletId].COMMISSION_PERCENT = item.COMMISSION_PERCENT;
        acc[walletId].EX_RATE = item.COMMISSION_EX_RATE;
      }

      acc[walletId].CURRENCY_CODE = item.CURRENCY_CODE;
      acc[walletId].ROLE_NAME = item.ROLE_NAME;
      acc[walletId].NAME = item.NAME;
      acc[walletId].PERCENT = item.PERCENT;
      acc[walletId].TYPE = item.TYPE;

      acc[walletId].TOTAL_EARNINGS = parseFloat(acc[walletId].RISK_PAID + acc[walletId].COMMISSION).toFixed(2);
      if (acc[walletId].EX_RATE == 0) {
        acc[walletId].EX_RATE = 1.0;
      }
      acc[walletId].FINAL_AMOUNT = parseFloat("" + (acc[walletId].TOTAL_EARNINGS * acc[walletId].EX_RATE)).toFixed(2);

      return acc;
    }, {});
    this.dataSource2 = Object.values(consolidated).filter((item: any) => {
      return !(item.RISK === '0' && item.RISK_PAID === '0' && item.COMMISSION === '0');
    }) as BetInfos[];

    console.log(this.dataSource2);
    this.resultsLength = this.dataSource1.length;
    this.isSearchResult = true;
  }
  onRowClick(row: any, index: number, currentPage: number): void {
    const betId = row.ID;
    this.selectedRowIndex = index;
    //  this.cdr.detectChanges();
    this.fetchBetDetails(betId, currentPage);
  }
  fetchBetDetails(betId: string, currentPage: number): void {
    const searchUrl = `${this.requestEP}?BET_ID=${betId}`;
    let resp = this.apiService.send2ServerRelative(searchUrl, true);
    resp.subscribe((data: any) => {
      if (data.status == 'ok') {
        this.processApiResponse(data.result);
        this.recentBets.paginator = this.paginator;
        this.paginator.pageIndex = currentPage;
        this.cdr.detectChanges();
        this.isSearchResult = false;
      }
    });
  }

  onBetSelectionChange(betId: number, isSelected: boolean): void {

    if (isSelected) {
      if (!this.selectedBetIds.includes(betId)) {
        this.selectedBetIds.push(betId);  // Add betId to selectedBetIds if not already present
      }
    } else {
      this.selectedBetIds = this.selectedBetIds.filter(id => id !== betId);  // Remove betId from selectedBetIds
    }
    this.updateExposure();
  }
  isSelected(betId: number): boolean {
    return this.selectedBetIds.includes(betId);
  }
  // updateExposure(): void {
  //   this.isLoadingResults = true;
  //   const betIdsParam = this.selectedBetIds.join(',');
  //   const url = `${environment.riskCalculatorURL}?BET_IDS=0,${betIdsParam}`;
  //   this.http.get<any>(url).subscribe(response => {
  //     this.isLoadingResults = false
  //     this.exposureValue = response.EXPOSURE;
  //     if (this.exposureValue == null) {
  //       this.exposureValue = 0
  //     }
  //   },
  //     error => {
  //       this.isLoadingResults = false
  //       console.error('Error fetching exposure data:', error);
  //       this.exposureValue = 0;
  //     }
  //   );
  // }

  updateExposure(): void {
    // If no bet IDs are selected, skip the API call and set exposure to 0
    const betIdsParam = this.selectedBetIds.join(',');
    const url = `${environment.riskCalculatorURL}?BET_IDS=0,${betIdsParam}`;
    this.isLoadingResults = true;
    this.http.get(url).subscribe({
      next: (response: any) => {
        this.isLoadingResults = false;
        this.exposureValue = response.EXPOSURE ?? 0;
        this.cdr.detectChanges();
      },
      error: (error: any) => {
        this.isLoadingResults = false;
        this.exposureValue = 0;
        this.cdr.detectChanges();
      }
    }
    );
  }

  resettle(row: RecentBets) {
    let body = {
      BET_ID: row.ID,
      RESULT: row.RESULT,
      NEW_RESULT: row.RESULT == 'WON' ? 'LOST' : 'WON',
      PROCESSED: false,
      SELECTION_ID: row.SELECTION_ID,
      MARKET_ID: row.MARKET_ID,
    }

    let resp = this.apiService.send2ServerRelative(
      this.resettlementEP,
      true,
      body
    );
    resp.subscribe((data) => {
      if (data.status == 'ok') {
        this.snackbar.openSnackbar({
          message: `Bet with ID ${row.ID} resettled successfully.!`,
        });
        this.getRecentBets();
      } else {
        this.snackbar.openSnackbar({
          message: JSON.stringify(data?.result),
        });
      }
    });
  }



  openBetCheckSbModal(bet: BetInfos): void {
    this.dialog.open(SbBetCheckComponent, {
      data: bet,
      width: '55rem'
    });
  }
  openBetCheckBfModal(bet: BetInfos): void {
    this.dialog.open(BfBetCheckComponent, {
      data: bet,
      width: '55rem'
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
  SIDE: 'BACK' | 'LAY',
  NAME: string,
  BF_SIZE: number,
  PRICE: number,
  PRICE_MATCHED: number,
  SIZE: number,
  STATUS: any,
  RESULT: string,
  SELECTION_ID: number,
  MARKET_ID: string
}



