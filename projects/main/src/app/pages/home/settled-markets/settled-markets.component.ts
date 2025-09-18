import {AfterViewInit, Component, OnInit, ViewChild} from '@angular/core';
import {animate, state, style, transition, trigger,} from '@angular/animations';
import {MaterialModule} from '../../../material.module';
import {CommonModule, DatePipe, DecimalPipe} from '@angular/common';
import {merge, Observable, of as observableOf} from 'rxjs';
import {catchError, map, startWith, switchMap} from 'rxjs/operators';
import {ApiResponse, ApiService,} from '../../../../../../shared/src/lib/services/api.service';
import {ActivatedRoute, Router} from '@angular/router';
import {MatTableModule} from '@angular/material/table';
import {MatFormFieldModule} from '@angular/material/form-field';
import {FormControl, FormGroup, ReactiveFormsModule} from '@angular/forms';
import {MatInputModule} from '@angular/material/input';
import {MatButton} from '@angular/material/button';
import {MatDatepickerModule} from '@angular/material/datepicker';
import {provideNativeDateAdapter} from '@angular/material/core';
import {MarketDetailComponent} from './market-detail/market-detail.component';
import {MatPaginator} from '@angular/material/paginator';
import {MatSort, MatSortModule} from '@angular/material/sort';
import {downloadJSONAsExcel, pageSizeOptions} from "../../../../../../shared/src/lib/utils/common";
import dayjs from "dayjs";

@Component({
  selector: 'settled-markets',
  standalone: true,
  imports: [
    MaterialModule,
    CommonModule,
    MatFormFieldModule,
    ReactiveFormsModule,
    MatInputModule,
    MarketDetailComponent,
    MatButton,
    MatTableModule,
    MatDatepickerModule,
    MatPaginator,
    MatSortModule
  ],
  providers: [provideNativeDateAdapter(), DatePipe, DecimalPipe],
  templateUrl: './settled-markets.component.html',
  animations: [
    trigger('detailExpand', [
      state('collapsed', style({ height: '0px', minHeight: '0' })),
      state('expanded', style({ height: '*' })),
      transition(
        'expanded <=> collapsed',
        animate('225ms cubic-bezier(0.4, 0.0, 0.2, 1)'),
      ),
    ]),
  ],
})
export class SettledMarketsComponent implements AfterViewInit, OnInit{

  requestEP = 'reports';
  data: MarketDetail[] = [];
  markets: Market[] = [];
  columnsToDisplay = ['event_name', 'market_start_time','settled_on', 'pnl'];
  columnsToDisplayWithExpand = [...this.columnsToDisplay, 'expand'];
  expandedElement: MarketDetail | null = null;
  marketDetails: MarketDetail[] = [];
  uData:any;
  maxLength = 500;
  resultsLength = 0;
  itemsPerPage = 100;
  protected readonly pageSizeOptions = pageSizeOptions;
  isLoadingResults = true;
  isRateLimitReached = false;
  selectedSport = new FormControl('test');
  selectedInterval = new FormControl('12');
  sports:Sport[] = [];
  filteredResult = false;
  userId: any;
  username: any;
  parentRole: any;

  readonly range = new FormGroup({
    dateFrom: new FormControl<Date | null>(null),
    dateTo: new FormControl<Date | null>(null),
  });
  interval = new FormControl('');


 @ViewChild(MatPaginator) paginator: MatPaginator = Object.create(null);
  @ViewChild(MatSort) sort: MatSort = Object.create(null);
  constructor(
    private apiService: ApiService,
    private router: Router,
    private datePipe: DatePipe,
    private decimalPipe: DecimalPipe,
    private activatedRoute: ActivatedRoute,
  ) {}

  ngOnInit(): void {
    this.uData = this.apiService.getUserData();
    let uid = localStorage.getItem('userId');
    let uname = this.username = localStorage.getItem('userName');

    this.userId = uid ? uid : this.uData.ID;
    this.username = uname ? uname : this.uData.NAME;
    this.setDateInterval();
  }

  async setDateInterval() {
    const currentDate = new Date();
    let dateCopy = new Date(currentDate);
    const intervalHours = Number(this.selectedInterval.value);

    if (intervalHours == 12) {
      dateCopy.setHours(0);
    } else {
      dateCopy.setHours(dateCopy.getHours() - intervalHours);
    }
    this.range.setValue({dateFrom: dateCopy, dateTo: currentDate});
  }

  setDateHours() {
    this.range.controls.dateFrom.value?.setHours(0, 0, 0, 0);
    this.range.controls.dateTo.value?.setHours(23, 59, 59, 999);

  }

  ngAfterViewInit(): void {
    this.sort.sortChange.subscribe(() => {
      this.paginator.pageIndex = 0;
    });
    this.paginator.page.subscribe(() => {
      this.itemsPerPage = this.paginator.pageSize;
    });
    this.fetchSports();
  }

  fetchCount() {
    this.maxLength = 100;
    let fromDate = dayjs(this.range.value.dateFrom).format('DD-MMM-YYYY');
    let toDate = dayjs(this.range.value.dateTo).format('DD-MMM-YYYY');

    let body = {
      DATE_FROM: fromDate,
      DATE_TO: toDate,
      USER_ID: this.userId,
    }
    this.apiService
      .send2ServerRelative(`${this.requestEP}/settled_market_details/count/${this.selectedSport.value}`, true, body)
      .subscribe((data) => {
        if (data.status == 'ok') {
          this.maxLength = data.result[0]['COUNT'];
          this.resultsLength = this.maxLength;
        }
      });
  }


  async fetchSports() {
    let fromDate = dayjs(this.range.value.dateFrom).format('DD-MMM-YYYY');
    let toDate = dayjs(this.range.value.dateTo).format('DD-MMM-YYYY');

    let body = {
      DATE_FROM: fromDate,
      DATE_TO: toDate,
      USER_ID: this.userId,
    }
    let resp = this.apiService.send2ServerRelative(`${this.requestEP}/settled_market_details/sports`, true, body);
    resp.subscribe(async (data) => {
      if (data.status == 'ok') {
        this.sports = data.result
        if (data.result && data.result.length > 0 && data.result[0].hasOwnProperty('SPORT')) {
          this.selectedSport.setValue(data.result[0]['SPORT']);
        } else {
          console.error("Error: SPORT property not found or result is empty.");
        }
        await this.refreshData();
      }
    });
  }

  async switchSport() {
    this.paginator.pageIndex = 0;
    await this.refreshData();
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
        this.filterMarkets(data as MarketDetail[]);
        this.isLoadingResults = false;
        this.filteredResult = false;
      });
  }

  fetch(
    url: string,
    sort: string,
    order: string,
    page: number,
  ): Observable<ApiResponse> {
    let ep = `${url}settled_market_details/${this.selectedSport.value}/${page}/${this.itemsPerPage}`;

    let fromDate = dayjs(this.range.value.dateFrom).format('DD-MMM-YYYY');
    let toDate = dayjs(this.range.value.dateTo).format('DD-MMM-YYYY');

    let body = {
      DATE_FROM: fromDate,
      DATE_TO: toDate,
      USER_ID: this.userId,
    }
    return this.apiService.send2ServerRelative(ep,true,body);
  }

  filterMarkets(data: MarketDetail[]) {
    const groupedData = data.reduce((mt:Market[], current) => {
      let found = mt.find(item => item.MARKET_ID === current.MARKET_ID);
      if (found) {
          found.PNL = (Number(found.PNL) || 0) + (Number(current.PNL) + Number(current.COMMISSION) || 0);
      } else {
        mt.push({
              MARKET_ID: current.MARKET_ID,
              EVENT_NAME: current.EVENT_NAME,
              MARKET_TYPE: current.MARKET_TYPE,
              MARKET_START_TIME: current.MARKET_START_TIME,
              SETTLED_ON: current.SETTLED_ON,
              SPORT: current.SPORT,
              PNL: Number(current.PNL) + Number(current.COMMISSION),
          });
      }

      return mt;
    }, []);

    this.markets = groupedData;
    // this.resultsLength = groupedData.length;

    }

  getMarketDetails(market_id: string) {
    let md : MarketDetail[] = [];
    md = this.data.filter(item => item.MARKET_ID === market_id && (item.REMARKS === 'settled' || item.REMARKS === 'commission'));

   md.forEach(item => {
     item.MASTER_RISK = item?.RISK_ROLE?.master? item.RISK_ROLE.master : 0.00
     item.SUPER_MASTER_RISK = item?.RISK_ROLE?.super_master? item.RISK_ROLE.super_master : 0.00
     item.ADMIN_RISK = item?.RISK_ROLE?.admin? item.RISK_ROLE.admin : 0.00
     item.SUPER_ADMIN_RISK = item?.RISK_ROLE?.super_admin? item.RISK_ROLE.super_admin : 0.00

     let totalRisk = item.RISK_ROLE? Object.values(item.RISK_ROLE).reduce((acc, cur) => acc + cur, 0) : 0.00;
     let netPnl = item.PNL - totalRisk;

     item.TOTAL_RISK = totalRisk;
     item.NET_PNL = netPnl;
   });

    this.marketDetails = md;
}

get totalPnl() {
    return Number(this.sports?.map(item =>  Number(item.TOTAL_PNL) + Number(item.TOTAL_COMMISSION)).reduce((a, b) => a + b, 0))
}


  getTotal(value1: any, value2: any) {
    return Number(parseFloat(value1).toFixed(2)) + Number(parseFloat(value2).toFixed(2));

  }

  filterData() {
    this.selectedInterval.setValue('');
    this.paginator.pageIndex = 0;
    this.fetchSports();
  }

  filterDataByInterval() {
    this.paginator.pageIndex = 0;
    this.setDateInterval().then(async r =>
      await this.fetchSports()
    );

  }

  prepareDataForExcel(data: any[]) {
    return data.map((each) => ({
      Market: `${each?.EVENT_NAME || "-"}:${each?.MARKET_NAME || "-"}`,
      "Start Time": this.datePipe.transform(each?.MARKET_START_TIME, "M/d/yyyy H:mm"),
      Settled: this.datePipe.transform(each?.SETTLED_ON, "M/d/yyyy H:mm"),
      "Profit/Loss": this.decimalPipe.transform(each?.PNL, "1.2-2"),
      "sport": this.selectedSport.value
    }));
  }

  handleDownload() {
    const excelData = this.prepareDataForExcel(this.markets);
    downloadJSONAsExcel(excelData, `Betting P&L For ${this.selectedSport.value}`);
  }

}

export interface Market {
  MARKET_ID: string,
  EVENT_NAME: string,
  MARKET_TYPE: string,
  MARKET_START_TIME: string,
  SETTLED_ON: string,
  SPORT: string,
  PNL: number

}

export interface MarketDetail {
  BET_ID:number,
  MARKET_ID:string,
  SPORT:string,
  USERNAME:string,
  SELECTION_NAME:string,
  SELECTION_ID:string,
  EVENT_NAME:string,
  MARKET_START_TIME:string,
  MARKET_TYPE:string,
  SETTLED_ON:string,
  SIDE:string,
  SIZE:number,
  STAKE:number,
  RESULT:string,
  PRICE:number,
  PRICE_MATCHED:number,
  PNL:number,
  COMMISSION:number,
  RISK_ROLE: { master:number, super_master: number, admin:number, super_admin: number };
  MASTER_RISK: number,
  SUPER_MASTER_RISK: number,
  ADMIN_RISK: number,
  SUPER_ADMIN_RISK: number,
  TOTAL_RISK: number,
  NET_PNL: number,
  REMARKS: string

}

export interface Sport {
  SPORT: string,
  TOTAL_PNL: number,
  TOTAL_COMMISSION: number,
}
