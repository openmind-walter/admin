import {AfterViewInit, Component, OnInit, ViewChild} from '@angular/core';
import {MaterialModule} from '../../../material.module';
import {CommonModule, DatePipe, DecimalPipe, Location} from '@angular/common';
import {ApiResponse, ApiService,} from '../../../../../../shared/src/lib/services/api.service';
import {ActivatedRoute, Router} from '@angular/router';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn, Validators
} from '@angular/forms';
import {MatInputModule} from '@angular/material/input';
import {MatPaginator} from "@angular/material/paginator";
import {MatSort} from "@angular/material/sort";
import {merge, Observable, of as observableOf} from "rxjs";
import {catchError, map, startWith, switchMap} from "rxjs/operators";
import {provideNativeDateAdapter} from "@angular/material/core";
import {CapitalizeFirstPipe} from "../../../../../../shared/src/lib/pipe/capitalize-first.pipe";
import {downloadJSONAsExcel, pageSizeOptions} from "../../../../../../shared/src/lib/utils/common";
import {TranslateModule} from "@ngx-translate/core";
import {FeatureFlagService} from "../../../../../../shared/src/lib/services/feature-flag.service";


@Component({
  selector: 'report',
  standalone: true,
  imports: [
    MaterialModule,
    CommonModule,
    ReactiveFormsModule,
    MatInputModule,
    TranslateModule
  ],
  providers: [provideNativeDateAdapter(), DatePipe, DecimalPipe, CapitalizeFirstPipe],
  templateUrl: './report.component.html',
})
export class ReportComponent implements OnInit, AfterViewInit{
  requestEP='reports/summary_report'
  data: Report[] = [];
  columnsToDisplay = ['name', 'type', 'no_bets','stake', 'net_winning', 'gross_pnl', 'commission','net_pnl', 'master_risk', 'master_commission', 'master_net_pnl'];
  uData: any;
  maxLength = 100;
  resultsLength = 0;
  itemsPerPage = 10;
  isLoadingResults = true;
  isRateLimitReached = false;
  selectedInterval = new FormControl('168');
  userId: any;
  parentUser = {ID: '', NAME: '', BALANCE: 0, CURRENCY_SYMBOL: '', WALLET_ID: 0};
  parentRole: any;

  maxDateRangeValidator: ValidatorFn = (
    control: AbstractControl
  ): { [key: string]: any } | null => {
    const from = control.get('dateFrom');
    const to = control.get('dateTo');

    const diff = Math.abs(to?.value?.getTime() - from?.value?.getTime());
    const diffDays = Math.ceil(diff / (1000 * 3600 * 24));

    console.log('ismaxdateranglimi', from && to && diffDays > 30 ? { maxDateRange: true} : null);
    return from && to && diffDays > 30 ? { maxDateRange: true} : null;
  };

   range = new FormGroup({
    dateFrom: new FormControl<Date | null>(null),
    dateTo: new FormControl<Date | null>(null),
  }, { validators: this.maxDateRangeValidator });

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
      this.parentRole = p.get('parent_role');
    });

  }

  ngOnInit() {
    this.setDateInterval();
    let user = this.apiService.getUserData();
    this.uData = user;

    if (user.ROLE == 'super_master' || user.ROLE == 'admin' || user.ROLE == 'super_admin') {
      this.columnsToDisplay.push('super_master_risk');
      this.columnsToDisplay.push('super_master_commission');
      this.columnsToDisplay.push('super_master_net_pnl');
    }

    if (user.ROLE == 'admin' || user.ROLE == 'super_admin') {
      this.columnsToDisplay.push('admin_risk');
      this.columnsToDisplay.push('admin_commission');
      this.columnsToDisplay.push('admin_net_pnl');
    }

    if (user.ROLE == 'super_admin') {
      this.columnsToDisplay.push('super_admin_risk');
      this.columnsToDisplay.push('super_admin_commission');
      this.columnsToDisplay.push('super_admin_net_pnl');

    }
  }



  setDateInterval() {
    const currentDate = new Date();
    let dateCopy = new Date(currentDate);
    // Subtract the hours (convert hours to milliseconds)
    dateCopy.setHours(dateCopy.getHours() - Number(this.selectedInterval.value));
    this.range.setValue({dateFrom: dateCopy, dateTo: currentDate});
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
    }
    this.apiService
      .send2ServerRelative(`${this.requestEP}/count`, true, body)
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
        if (data.length > 0) {
          this.data = data.map(item => {
            return {
              ...item,
              MASTER_RISK: this.risk(item, 'master'),
              SUPER_MASTER_RISK: this.risk(item, 'super_master'),
              ADMIN_RISK: this.risk(item, 'admin'),
              SUPER_ADMIN_RISK: this.risk(item, 'super_admin'),
              MASTER_COMMISSION: this.commission(item, 'master'),
              SUPER_MASTER_COMMISSION: this.commission(item, 'super_master'),
              ADMIN_COMMISSION: this.commission(item, 'admin'),
              SUPER_ADMIN_COMMISSION: this.commission(item, 'super_admin'),
            };
          });
        }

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
    let ep = `${url}${page}/${this.itemsPerPage}/${sort}/${order}`;
    let body = {
      FROM_DATE: this.range.value.dateFrom,
      TO_DATE: this.range.value.dateTo
    }
    return this.apiService.send2ServerRelative(ep, true, body);
  }

  risk(item: Report, role: string): number {
    return item.AGGREGATE_RISK_ROLES && item.AGGREGATE_RISK_ROLES[role] ? Number(item.AGGREGATE_RISK_ROLES[role]) : 0.00
  };

  commission  (item: Report, role: string):number {
    return item.AGGREGATE_COMMISSION_ROLES && item.AGGREGATE_COMMISSION_ROLES[role] ? Number(item.AGGREGATE_COMMISSION_ROLES[role]) : 0.00
  };

  protected readonly Math = Math;
  prepareDataForExcel(data: Report[]) {
    const cap = (text: string) => this.capFirst.transform(text || "");
    const num = (num: any) => this.decimalPipe.transform(num, "1.2-2");
    const amt = (amount: any, isCredit: boolean) =>
      +amount * (isCredit ? 1 : -1) > 0 ? num(Math.abs(amount)) : "-";

    return data.map((item) => ({
      Username: item.NAME,
      Account_Type: item.TYPE,
      Number_of_Bets: item.NO_BETS,
      Stake_Volume: item.STAKE,
      Net_Winning_Amount_For_Commission: num(item.NET_WINNING_OF),
      Gross_PNL: num(item.GROSS_PNL),
      Commission: num(item.COMMISSION),
      Net_PNL: num(this.getTotal(item.GROSS_PNL, item.COMMISSION)),
      Master_Risk_share: this.risk(item, 'master'),
      Master_Commission_share: this.commission(item, 'master'),
      Master_Net_PNL_share: this.getTotal(this.risk(item, 'master'), this.commission(item, 'master')),
      ...((this.uData.ROLE == 'super_master' || this.uData.ROLE  == 'admin' || this.uData.ROLE  == 'super_admin') ?
        { Super_Master_Risk_Share: this.risk(item, 'super_master'),
          Super_Master_Commission_Share: this.commission(item, 'super_master'),
          Super_Master_Net_PNL_share: this.getTotal(this.risk(item, 'super_master'), this.commission(item, 'super_master'))
        } : {}),
      ...((this.uData.ROLE  == 'admin' || this.uData.ROLE  == 'super_admin') ?
        { Admin_Risk_Share: this.risk(item, 'admin'),
          Admin_Commission_Share: this.commission(item, 'admin'),
          Admin_Net_PNL_share: this.getTotal(this.risk(item, 'admin'), this.commission(item, 'admin'))
        } : {}),
      ...((this.uData.ROLE  == 'super_admin') ?
        { Super_Admin_Risk_Share: this.risk(item, 'super_admin'),
          Super_Admin_Commission_Share: this.commission(item, 'super_admin'),
          Super_Admin_Net_PNL_share: this.getTotal(this.risk(item, 'super_admin'), this.commission(item, 'super_admin'))
        } : {})

    }));
  }

  getTotal(value1: any, value2: any) {
    return Number(parseFloat(value1).toFixed(2)) + Number(parseFloat(value2).toFixed(2));

  }
  handleDownload() {
    let body = {
      FROM_DATE: this.range.value.dateFrom,
      TO_DATE: this.range.value.dateTo,
    }

    let resp = this.apiService.send2ServerRelative(`${this.requestEP}/csv`, true, body);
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

export interface Report {
  NAME: string,
  TYPE: string,
  NO_BETS: number,
  STAKE: number,
  NET_WINNING_OF: number,
  GROSS_PNL: number,
  COMMISSION: number,
  AGGREGATE_RISK_ROLES: { [key: string] :number | null },
  AGGREGATE_COMMISSION_ROLES: { [key: string] :number | null },
  MASTER_RISK: number,
  SUPER_MASTER_RISK: number,
  ADMIN_RISK: number,
  SUPER_ADMIN_RISK: number,
  MASTER_COMMISSION: number,
  SUPER_MASTER_COMMISSION: number,
  ADMIN_COMMISSION: number,
  SUPER_ADMIN_COMMISSION: number,
}


