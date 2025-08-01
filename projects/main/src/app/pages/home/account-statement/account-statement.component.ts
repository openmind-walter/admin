import {AfterViewInit, Component, OnInit, ViewChild} from '@angular/core';
import {MaterialModule} from '../../../material.module';
import {CommonModule, DatePipe, DecimalPipe, Location} from '@angular/common';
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
import {CapitalizeFirstPipe} from "../../../../../../shared/src/lib/pipe/capitalize-first.pipe";
import {downloadJSONAsExcel, pageSizeOptions} from "../../../../../../shared/src/lib/utils/common";
import {TranslateModule} from "@ngx-translate/core";
import {FeatureFlagService} from "../../../../../../shared/src/lib/services/feature-flag.service";
import { TruncateDecimalPipe } from "../../../../../../shared/src/lib/pipe/truncate-decimal.pipe";


@Component({
  selector: 'account-statement',
  standalone: true,
  imports: [
    MaterialModule,
    CommonModule,
    ReactiveFormsModule,
    MatInputModule,
    MarketDetailComponent,
    TranslateModule,
    TruncateDecimalPipe
  ],
  providers: [provideNativeDateAdapter(), DatePipe, DecimalPipe, CapitalizeFirstPipe],
  templateUrl: './account-statement.component.html',
})
export class AccountStatementComponent implements OnInit, AfterViewInit{
  requestEP='reports/balance_statement/child'
  data: AccountStatement[] = [];
  columnsToDisplay = ['settled_on', 'bet_id', 'placed_on','description', 'size', 'f_odds', 'avg_odds','result','dr','cr','balance'];
  uData: any;
  maxLength = 100;
  resultsLength = 0;
  itemsPerPage = 10;
  isLoadingResults = true;
  isRateLimitReached = false;
  selectedInterval = new FormControl('12');
  selectedType = new FormControl('');
  userId: any;
  username: any;
  parentUser = {ID: '', NAME: '', BALANCE: 0, CURRENCY_SYMBOL: '', WALLET_ID: 0};
  parentRole: any;
  readonly range = new FormGroup({
    dateFrom: new FormControl<Date | null>(null),
    dateTo: new FormControl<Date | null>(null),
  });
  protected readonly pageSizeOptions = pageSizeOptions;

  @ViewChild(MatPaginator) paginator: MatPaginator = Object.create(null);
  @ViewChild(MatSort) sort: MatSort = Object.create(null);
  constructor(
    private apiService: ApiService,
    private location: Location,
    private activatedRoute: ActivatedRoute,
    private router: Router,
    private datePipe: DatePipe,
    private decimalPipe: DecimalPipe,
    private capFirst: CapitalizeFirstPipe,
    private readonly featureFlagService: FeatureFlagService
  ) {
    this.uData = this.apiService.getUserData();
    this.activatedRoute.queryParamMap.subscribe(p => {
      this.userId = p.get('id');
      this.username = p.get('name');
      this.parentRole = p.get('parent_role');
    });

  }

  ngOnInit() {
    let id = this.userId? this.userId : this.uData.ID;
    let resp = this.apiService.send2ServerRelative(
      `users/get/${id}`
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

    this.setDateHours();

    this.refreshData();

  }

  setDateHours() {
    this.range.controls.dateFrom.value?.setHours(0, 0, 0, 0);
    this.range.controls.dateTo.value?.setHours(23, 59, 59, 999);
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

    this.paginator.page.subscribe(() => {
      this.itemsPerPage = this.paginator.pageSize;
    });
    this.refreshData();
  }

  fetchCount() {
    this.maxLength = 100;
    let body = {
      FROM_DATE: this.range.value.dateFrom,
      TO_DATE: this.range.value.dateTo,
      WALLET_ID: this.parentUser?.WALLET_ID,
      TYPE: this.selectedType.value,
    }
    let user = this.userId? this.userId : this.parentUser?.ID;
    let ep = this.selectedType.value?  `${this.requestEP}/count/filter/${user}` : `${this.requestEP}/count/${user}`;
    this.apiService
      .send2ServerRelative(ep, true, body)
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
    let ep = this.selectedType.value?  `${url}filter/${user}/${page}/${this.itemsPerPage}/${sort}/${order}` : `${url}${user}/${page}/${this.itemsPerPage}/${sort}/${order}`;
    let body = {
      FROM_DATE: this.range.value.dateFrom,
      TO_DATE: this.range.value.dateTo,
      WALLET_ID: this.parentUser?.WALLET_ID,
      TYPE: this.selectedType.value,
    }
    return this.apiService.send2ServerRelative(ep, true, body);
  }

  protected readonly Math = Math;

  goBack(): void {
    // this.router.navigate(['/home/users'],  { queryParams: { parentId: this.parentUser.PARENT_ID, parentRole: this.parentRole }})
   this.location.back();
  }

  clearFilter() {
    this.selectedType.setValue('');

    this.refreshData();

  }
  prepareDataForExcel(data: any[]) {
    const cap = (text: string) => this.capFirst.transform(text || "");
    const num = (num: any) => this.decimalPipe.transform(num, "1.2-2");

    const description = (item: any) => {
      const side = cap(item?.SIDE);
      if (item?.TRANSFER_DESCRIPTION) {
        return `${item.TRANSFER_DESCRIPTION} ${side}`;
      }
      if (item?.BET_ID === 0) {
        return cap(item.DESCRIPTION);
      }
      return [
        item?.COMPETITION_NAME,
        item?.EVENT_NAME,
        item?.MARKET_NAME,
        item?.RUNNER_NAME,
        side,
      ]
        .filter(Boolean)
        .join(" / ");
    };

    const status = (item: any) =>
      ["commission", "transfer"].includes(item?.DESCRIPTION)
        ? cap(item.DESCRIPTION)
        : cap(item.RESULT);

    const amt = (amount: any, isCredit: boolean) =>
      +amount * (isCredit ? 1 : -1) > 0 ? num(Math.abs(amount)) : "-";

    return data.map((item) => ({
      Settled: this.datePipe.transform(item?.SETTLED_ON, "dd-MM-yyyy HH:mm"),
      "Ref ID": item?.BET_ID,
      "Transaction Date": this.datePipe.transform(
        item?.PLACED_ON,
        "dd-MM-yyyy HH:mm",
      ),
      Description: description(item),
      "Avg. Odds/Runs": num(item?.AVG_ODDS),
      Stake: num(item?.SIZE),
      Status: status(item),
      DR: amt(item?.AMOUNT, false),
      CR: amt(item?.AMOUNT, true),
      Balance: num(item?.BALANCE),
    }));
  }

  handleDownload() {
    let user = this.userId? this.userId : this.parentUser?.ID;
    let ep = `${this.requestEP}/${user}/0/10000/bet_id/desc`; //Create separate end point for download of all the data
    let body = {
      FROM_DATE: this.range.value.dateFrom,
      TO_DATE: this.range.value.dateTo,
      WALLET_ID: this.parentUser?.WALLET_ID
    }

    let resp = this.apiService.send2ServerRelative(
      ep,
      true,
      body
    );
    resp.subscribe((data) => {
      if (data.status == 'ok') {
        const excelData = this.prepareDataForExcel(data.result);
        let dateFrom = this.datePipe.transform(this.range.value.dateFrom, "dd-MM-yyyy");
        let dateTo = this.datePipe.transform(this.range.value.dateTo, "dd-MM-yyyy");

        downloadJSONAsExcel(excelData, `${dateFrom}_${dateTo}`);
      }

    });

  }

}

export interface AccountStatement {
  AMOUNT: number,
  AVG_ODDS: number,
  BALANCE: number,
  BET_ID: number,
  COMMISSION: number,
  COMPETITION_NAME: string,
  DESCRIPTION: string,
  TRANSFER_DESCRIPTION: string,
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
  WALLET_ID: number,
  PROVIDER: string,
  F_ODDS: number,
}


