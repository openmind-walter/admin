import { AfterViewInit, Component, OnInit, signal, ViewChild, ViewEncapsulation } from '@angular/core';
import { MaterialModule } from '../../../material.module';
import { CommonModule, DatePipe, DecimalPipe, Location } from '@angular/common';
import { ApiResponse, ApiService, } from '../../../../../../shared/src/lib/services/api.service';
import { ActivatedRoute, Router } from '@angular/router';
import { AbstractControl, FormControl, FormGroup, ReactiveFormsModule, ValidatorFn } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatPaginator } from "@angular/material/paginator";
import { MatSort } from "@angular/material/sort";
import { merge, Observable, of as observableOf } from "rxjs";
import { catchError, map, startWith, switchMap } from "rxjs/operators";
import { DateAdapter, MAT_DATE_FORMATS, provideNativeDateAdapter } from "@angular/material/core";
import { CapitalizeFirstPipe } from "../../../../../../shared/src/lib/pipe/capitalize-first.pipe";
import { downloadJSONAsExcel, pageSizeOptions } from "../../../../../../shared/src/lib/utils/common";
import { TranslateModule } from "@ngx-translate/core";
import { FeatureFlagService } from "../../../../../../shared/src/lib/services/feature-flag.service";
import { PrimaryColumn, SecondaryColumn } from "./types/report-table-column.type";
import { APP_DATE_FORMATS, AppDateAdapter } from "../../../../../../shared/src/lib/providers/format-datepicker";

import dayjs, { Dayjs } from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import { addDays } from 'date-fns';

// Extend dayjs with the plugins
dayjs.extend(utc);
dayjs.extend(timezone);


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
  providers: [provideNativeDateAdapter(), DatePipe, DecimalPipe, CapitalizeFirstPipe,
  { provide: DateAdapter, useClass: AppDateAdapter },
  { provide: MAT_DATE_FORMATS, useValue: APP_DATE_FORMATS }],
  templateUrl: './report.component.html',
  styleUrl: './report.component.scss',
  encapsulation: ViewEncapsulation.None
})
export class ReportComponent implements OnInit, AfterViewInit {
  requestEP = 'reports/summary_report'
  data: Report[] = [];
  columnsToDisplay = ['name', 'type', 'no_bets', 'stake', 'net_winning', 'gross_pnl', 'commission', 'net_pnl', 'master_risk', 'master_commission', 'master_net_pnl'];
  uData: any;
  maxLength = 100;
  resultsLength = 0;
  itemsPerPage = 10;
  isLoadingResults = false;
  isRateLimitReached = false;
  selectedInterval = new FormControl('144'); //Default for last 7 days, calculated in hrs
  timeZones: string[];
  selectedTimeZone = new FormControl<string | undefined>('Europe/London', { nonNullable: true });
  userId: any;
  parentUser = { ID: '', NAME: '', BALANCE: 0, CURRENCY_SYMBOL: '', WALLET_ID: 0 };
  parentRole: any;
  parents: Parent[];
  generatedAt: Dayjs | null
  onReportGenerate = false;
  isApiReportVersioningEnabled: boolean = false;
  activeReportVersion = 'child';




  primaryColumns: PrimaryColumn[] = [
    { id: 'SUB-ACCOUNT', colSpan: 8, name: 'SUB ACCOUNT', roles: ['master', 'super_master', 'admin', 'super_admin'] },
    { id: 'MASTER', colSpan: 3, name: 'MASTER', roles: ['master', 'super_master', 'admin', 'super_admin'] },
    { id: 'SUPER-MASTER', colSpan: 3, name: 'SUPER MASTER', roles: ['super_master', 'admin', 'super_admin'] },
    { id: 'UPLINE', colSpan: 1, name: 'UPLINE', roles: ['master', 'super_master'] },
    { id: 'ADMIN', colSpan: 3, name: 'ADMIN', roles: ['admin', 'super_admin'] },
    { id: 'SUPER-ADMIN', colSpan: 3, name: 'SUPER ADMIN', roles: ['super_admin'] },
  ]
  secondaryColumns: SecondaryColumn[] = [
    { id: 'name', parentId: 'SUB-ACCOUNT', name: 'Username', roles: ['master', 'super_master', 'admin', 'super_admin'], sortable: true },
    // TODO Dear Fre, when you add this attribute in the API response, please set the sortable attribute to true
    { id: 'parent', parentId: 'SUB-ACCOUNT', name: 'Parent', roles: ['master', 'super_master', 'admin', 'super_admin'], sortable: false },
    { id: 'no_bets', parentId: 'SUB-ACCOUNT', name: 'No. of Bets', roles: ['master', 'super_master', 'admin', 'super_admin'], sortable: true },
    { id: 'stake', parentId: 'SUB-ACCOUNT', name: 'Stake', roles: ['master', 'super_master', 'admin', 'super_admin'], sortable: true },
    { id: 'net_winning', parentId: 'SUB-ACCOUNT', name: 'Net Winning Amount', roles: ['master', 'super_master', 'admin', 'super_admin'], sortable: false },
    { id: 'gross_pnl', parentId: 'SUB-ACCOUNT', name: 'Gross P/L', roles: ['master', 'super_master', 'admin', 'super_admin'], sortable: true },
    { id: 'commission', parentId: 'SUB-ACCOUNT', name: 'Comm.', roles: ['master', 'super_master', 'admin', 'super_admin'], sortable: true },
    { id: 'net_pnl', parentId: 'SUB-ACCOUNT', name: 'Net P/L', roles: ['master', 'super_master', 'admin', 'super_admin'], sortable: false },

    { id: 'master_risk', parentId: 'MASTER', name: 'Risk Share', roles: ['master', 'super_master', 'admin', 'super_admin'], sortable: false },
    { id: 'master_commission', parentId: 'MASTER', name: 'Comm. Share', roles: ['master', 'super_master', 'admin', 'super_admin'], sortable: false },
    { id: 'master_net_pnl', parentId: 'MASTER', name: 'Net P/L', roles: ['master', 'super_master', 'admin', 'super_admin'], sortable: false },

    { id: 'super_master_risk', parentId: 'SUPER-MASTER', name: 'Risk Share', roles: ['super_master', 'admin', 'super_admin'], sortable: false },
    { id: 'super_master_commission', parentId: 'SUPER-MASTER', name: 'Comm. Share', roles: ['super_master', 'admin', 'super_admin'], sortable: false },
    { id: 'super_master_net_pnl', parentId: 'SUPER-MASTER', name: 'Net P/L', roles: ['super_master', 'admin', 'super_admin'], sortable: false },

    { id: 'upline_net_pnl', parentId: 'UPLINE', name: 'Net P/L', roles: ['master', 'super_master'], sortable: false },

    { id: 'admin_risk', parentId: 'ADMIN', name: 'Risk Share', roles: ['admin', 'super_admin'], sortable: false },
    { id: 'admin_commission', parentId: 'ADMIN', name: 'Comm. Share', roles: ['admin', 'super_admin'], sortable: false },
    { id: 'admin_net_pnl', parentId: 'ADMIN', name: 'Net P/L', roles: ['admin', 'super_admin'], sortable: false },

    { id: 'super_admin_risk', parentId: 'SUPER-ADMIN', name: 'Risk Share', roles: ['super_admin'], sortable: false },
    { id: 'super_admin_commission', parentId: 'SUPER-ADMIN', name: 'Comm. Share', roles: ['super_admin'], sortable: false },
    { id: 'super_admin_net_pnl', parentId: 'SUPER-ADMIN', name: 'Net P/L', roles: ['super_admin'], sortable: false },
  ]

  previewDateRangeFrom = signal<Date | null>(null)

  previewDateRangeTo = signal<Date | null>(null)


  @ViewChild(MatPaginator) paginator: MatPaginator = Object.create(null);
  @ViewChild(MatSort) sort: MatSort = Object.create(null);
  protected readonly pageSizeOptions = pageSizeOptions;
  protected readonly Math = Math;

  constructor(
    private apiService: ApiService,
    private datePipe: DatePipe,
    private decimalPipe: DecimalPipe,
    private capFirst: CapitalizeFirstPipe,
    private readonly featureFlagService: FeatureFlagService
  ) {
    this.uData = this.apiService.getUserData();
    this.userId = localStorage.getItem('userId') ? localStorage.getItem('userId') : this.uData.ID;
    this.parentRole = localStorage.getItem('userRole') ? localStorage.getItem('userRole') : this.uData.ROLE;

  }

  selectedVersion = new FormControl('v1');

  onAPIChange(value: string) {
   this.activeReportVersion= value=='v1'?'child':'child_v2';
  }

  maxDateRangeValidator: ValidatorFn = (
    control: AbstractControl
  ): { [key: string]: any } | null => {
    const from = control.get('dateFrom');
    const to = control.get('dateTo');

    const diff = Math.abs(to?.value?.getTime() - from?.value?.getTime());
    const diffDays = Math.ceil(diff / (1000 * 3600 * 24));

    return from && to && diffDays > 30 ? { maxDateRange: true } : null;
  };

  range = new FormGroup({
    dateFrom: new FormControl<Date | null>(null),
    dateTo: new FormControl<Date | null>(null),
  }, { validators: this.maxDateRangeValidator });

  ngOnInit() {

    this.timeZones = Intl.supportedValuesOf('timeZone');
    this.isApiReportVersioningEnabled = this.featureFlagService.getFeature('isApiReportVersioningEnabled')
    //  this.setDateInterval();
    // this.fetchParent();
    let user = this.apiService.getUserData();
    this.uData = user;
    //  this.previewDateRangeFrom.set(this.range.controls.dateFrom.value)
    //  this.previewDateRangeTo.set(this.range.controls.dateTo.value)
    this.onSelectionChange('144')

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

  async setDateInterval() {
    const currentDate = new Date();

    let dateCopy = new Date(currentDate);
    const intervalHours = Number(this.selectedInterval.value);

    if (intervalHours == 12) {
      dateCopy.setHours(0);
    } else {
      dateCopy.setHours(dateCopy.getHours() - intervalHours);
    }
    this.range.setValue({ dateFrom: dateCopy, dateTo: currentDate });
  }

  setDateHours() {
    this.range.controls.dateFrom.value?.setHours(0, 0, 0, 0);
    this.range.controls.dateTo.value?.setHours(23, 59, 59, 999);

  }

  onSelectionChange(paramValue?: string) {
    // this.setDateInterval().then(async r =>
    //   await this.refreshData()
    // );

    const value = paramValue ? paramValue : this.selectedInterval.value;
    const today = new Date();

    if (value === '144') { // Last 7 days
      this.range.patchValue({
        dateFrom: addDays(today, -6),
        dateTo: today,
      });
    } else if (value === '336') { // Last 15 days
      this.range.patchValue({
        dateFrom: addDays(today, -14),
        dateTo: today,
      });
    } else if (value === '696') { // Last 30 days
      this.range.patchValue({
        dateFrom: addDays(today, -29),
        dateTo: today,
      });
    }
  }

  ngAfterViewInit() {
    // this.refreshData();
  }

  fetchChildren(id: string, role: string) {
    this.userId = id;
    this.parentRole = role;
    this.fetchParent(id);
    this.refreshData();
  }

  async fetchParent(userId: string | null = null) {
    let id = userId ? userId : this.userId;
    let resp = this.apiService.send2ServerRelative(`get_parents/${id}`);
    resp.subscribe((data) => {
      if (data.status == 'ok') {
        let result = data.result.reverse() as Parent[];
        let index = result.findIndex((item) => item.USER_ID == this.uData.ID);
        this.parents = result.slice(index);
      }
    });
  }

  async onSelectParent(id: string, role: string) {
    this.userId = id;
    this.parentRole = role;
    await this.fetchParent(id);
    await this.refreshData();
  }
  isLastIndex(index: number): boolean {
    return index === this.parents.length - 1;
  }

  async applyfilter() {
    this.onReportGenerate = true;
    await this.refreshData();
  }

  async refreshData() {
    this.previewDateRangeFrom.set(this.range.controls.dateFrom.value)
    this.previewDateRangeTo.set(this.range.controls.dateTo.value)
    merge()
      .pipe(
        startWith({}),
        switchMap(() => {
          this.isLoadingResults = true;
          // tslint:disable-next-line - Disables all
          return this.fetch(
            this.requestEP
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
        this.generatedAt = this.getFormattedCurrentDateInTimeZone();
        this.isLoadingResults = false;
        // this.filteredResult = false;
      });
  }

  fetch(
    url: string,
  ): Observable<ApiResponse> {
    let ep = this.parentRole == 'master' ? `${url}` : !this.isApiReportVersioningEnabled?
     `${url}/child`:`${url}/${this.activeReportVersion}`;

    let fromDate = dayjs(this.range.value.dateFrom).format('DD-MMM-YYYY');
    let toDate = dayjs(this.range.value.dateTo).format('DD-MMM-YYYY');

    let body = {
      FROM_DATE: fromDate,
      TO_DATE: toDate,
      USER_ID: this.userId,
    }
    return this.apiService.send2ServerRelative(ep, true, body);
  }

  risk(item: Report, role: string): number {
    return item.AGGREGATE_RISK_ROLES && item.AGGREGATE_RISK_ROLES[role] ? Number(item.AGGREGATE_RISK_ROLES[role]) : 0.00
  };

  commission(item: Report, role: string): number {
    return item.AGGREGATE_COMMISSION_ROLES && item.AGGREGATE_COMMISSION_ROLES[role] ? Number(item.AGGREGATE_COMMISSION_ROLES[role]) : 0.00
  };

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
      ...((this.uData.ROLE == 'super_master' || this.uData.ROLE == 'admin' || this.uData.ROLE == 'super_admin') ?
        {
          Super_Master_Risk_Share: this.risk(item, 'super_master'),
          Super_Master_Commission_Share: this.commission(item, 'super_master'),
          Super_Master_Net_PNL_share: this.getTotal(this.risk(item, 'super_master'), this.commission(item, 'super_master'))
        } : {}),
      ...((this.uData.ROLE == 'admin' || this.uData.ROLE == 'super_admin') ?
        {
          Admin_Risk_Share: this.risk(item, 'admin'),
          Admin_Commission_Share: this.commission(item, 'admin'),
          Admin_Net_PNL_share: this.getTotal(this.risk(item, 'admin'), this.commission(item, 'admin'))
        } : {}),
      ...((this.uData.ROLE == 'super_admin') ?
        {
          Super_Admin_Risk_Share: this.risk(item, 'super_admin'),
          Super_Admin_Commission_Share: this.commission(item, 'super_admin'),
          Super_Admin_Net_PNL_share: this.getTotal(this.risk(item, 'super_admin'), this.commission(item, 'super_admin'))
        } : {})

    }));
  }

  getTotal(value1: any, value2: any) {
    return Number(parseFloat(value1).toFixed(2)) + Number(parseFloat(value2).toFixed(2));

  }

  handleDownload() {
    let fromDate = dayjs(this.range.value.dateFrom).format('DD-MMM-YYYY');
    let toDate = dayjs(this.range.value.dateTo).format('DD-MMM-YYYY');
    let body = {
      FROM_DATE: fromDate,
      TO_DATE: toDate,
      USER_ID: this.userId
    }

    let ep = this.parentRole == 'master' ? `${this.requestEP}/csv` : `${this.requestEP}/csv/child`;
    let resp = this.apiService.send2ServerRelative(ep, true, body);
    resp.subscribe((data) => {
      if (data.status == 'ok') {
        const excelData = this.prepareDataForExcel(data.result);
        let dateFrom = this.datePipe.transform(this.range.value.dateFrom, "dd-MM-yyyy");
        let dateTo = this.datePipe.transform(this.range.value.dateTo, "dd-MM-yyyy");

        downloadJSONAsExcel(excelData, `${dateFrom}_${dateTo}`);
      }

    });

  }

  getTotalSum(field: keyof Report) {
    return this.data.reduce((previousValue, currentValue) => previousValue + Number(currentValue[field]), 0)
  }

  getTotalSumWithGetTotalFunction(fieldOne: keyof Report, fieldTwo: keyof Report) {
    return this.data.reduce((previousValue, currentValue) => previousValue + this.getTotal(currentValue[fieldOne], currentValue[fieldTwo]), 0)
  }

  getMasterUpline(row: Report) {
    return this.getTotal(row.GROSS_PNL, row.COMMISSION) + this.getTotal(row.MASTER_RISK, row.MASTER_COMMISSION)
  }

  getSuperMasterUpline(row: Report) {
    return this.getMasterUpline(row) + this.getTotal(row.SUPER_MASTER_RISK, row.SUPER_MASTER_COMMISSION)
  }

  getMasterUplineTotal() {
    return this.data.reduce((previousValue, currentValue) => previousValue + this.getTotal(currentValue.GROSS_PNL, currentValue.COMMISSION) + this.getTotal(currentValue.MASTER_RISK, currentValue.MASTER_COMMISSION), 0)
  }

  getSuperMasterUplineTotal() {
    return this.data.reduce((previousValue, currentValue) => previousValue + this.getMasterUpline(currentValue) + this.getTotal(currentValue.SUPER_MASTER_RISK, currentValue.SUPER_MASTER_COMMISSION), 0)
  }

  getPrimaryColumnClasses(currentColumn: PrimaryColumn, previousColumn?: PrimaryColumn) {
    const classes = { [currentColumn.id.toLowerCase()]: true }
    if (previousColumn && previousColumn.id !== currentColumn.id) {
      classes['first-cell'] = true
    }

    return classes;
  }

  getSecondaryColumnClasses(currentColumn: SecondaryColumn, previousColumn?: SecondaryColumn) {
    const classes = { [currentColumn.parentId.toLowerCase()]: true }
    if (previousColumn && previousColumn.parentId !== currentColumn.parentId) {
      classes['first-cell'] = true
    }

    return classes;
  }

  getFormattedCurrentDateInTimeZone() {
    const now = new Date();
    return dayjs(now).tz(this.selectedTimeZone.value, false);
  }

  setQuickRange(days: number) {
    const today = new Date();
    const from = new Date();
    from.setDate(today.getDate() - days);

    this.range.patchValue({
      dateFrom: from,
      dateTo: today,
    });

    this.setDateHours();
  }

  isNotdateRangeSelected() {
    return this.range.get('dateFrom')?.value == null || this.range.get('dateTo')?.value == null || this.range.hasError('maxDateRange')
  }
}

export interface Report {
  ID: string;
  NAME: string,
  PARENT: string,
  TYPE: string,
  NO_BETS: number,
  STAKE: number,
  NET_WINNING_OF: number,
  GROSS_PNL: number,
  COMMISSION: number,
  AGGREGATE_RISK_ROLES: { [key: string]: number | null },
  AGGREGATE_COMMISSION_ROLES: { [key: string]: number | null },
  MASTER_RISK: number,
  SUPER_MASTER_RISK: number,
  ADMIN_RISK: number,
  SUPER_ADMIN_RISK: number,
  MASTER_COMMISSION: number,
  SUPER_MASTER_COMMISSION: number,
  ADMIN_COMMISSION: number,
  SUPER_ADMIN_COMMISSION: number,
}

export interface Parent {
  USER_ID: string,
  NAME: string,
  ROLE: string,
}


