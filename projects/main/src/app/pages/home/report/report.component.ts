import { Component, ViewChild, AfterViewInit, OnInit, DEFAULT_CURRENCY_CODE } from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { merge, Observable, of as observableOf } from 'rxjs';
import { catchError, map, startWith, switchMap } from 'rxjs/operators';
import { ApiService, ApiResponse } from '../../../../../../shared/src/lib/services/api.service';
import { Router, RouterLink } from '@angular/router';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { FormControl } from '@angular/forms';
import { ReactiveFormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatButton } from '@angular/material/button';
import { TablerIconsModule } from 'angular-tabler-icons';
import {MatSelectModule} from '@angular/material/select';
import {MatRadioModule} from '@angular/material/radio';


@Component({
  selector: 'report',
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
    TablerIconsModule,
    RouterLink,
    MatSelectModule,
    MatRadioModule

  ],
  providers: [ApiService],
  templateUrl: './report.component.html',
})
export class ReportComponent implements AfterViewInit{

    requestEP = 'reports/account_statement';

    username = new FormControl('');
    betId = new FormControl('');
    data: AccountStatement[] = [];
    displayedColumns: string[] = ['name','bet_id','transaction_date', 'amount', 'previous_balance', 'current_balance', 'currency_code', 'debit_credit', 'remarks'];

    error: boolean=false;
    errorMsg: string;
    maxLength = 100;
    resultsLength = 0;
    itemsPerPage = 10;
    isLoadingResults = true;
    isRateLimitReached = false;
    selectedType = new FormControl('');

    @ViewChild(MatPaginator) paginator: MatPaginator = Object.create(null);
    @ViewChild(MatSort) sort: MatSort = Object.create(null);

    constructor(private apiService: ApiService, private router: Router) {
    }

   fetchCount(body: any) {
    this.apiService
    .send2ServerRelative(`${this.requestEP}/count`, true,body)
    .subscribe((data) => {
      if (data.status == 'ok') {
        this.maxLength = data.result[0]['COUNT'];
        this.resultsLength = this.maxLength;
      }
    });
   }

    ngAfterViewInit(): void {
      console.log('INIT');
      let body = { USERNAME: this.username.value, BET_ID: this.betId.value, REMARK: this.selectedType.value};
      // If the user changes the sort order, reset back to the first page.
      this.sort.sortChange.subscribe(() => {
        this.paginator.pageIndex = 0;
      });
      this.refreshData(body);
    }
    async refreshData(body:any) {
      this.fetchCount(body);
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
              body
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
      page: number,
      body: any
    ): Observable<ApiResponse> {
      let ep = `${url}${page}/${this.itemsPerPage}/${sort}/${order}`;
      return this.apiService.send2ServerRelative(ep, true, body);
    }

    search() {
      let action = !!(this.username.value || this.betId.value || this.selectedType.value);
      if(action) {
        let name = this.username.value ? this.username.value : null;
        let betId = this.betId.value ? this.betId.value : null;
        let type = this.selectedType.value ? this.selectedType.value : null;
        let body = { USERNAME: name, BET_ID: betId, REMARK: type};

        this.paginator.pageIndex = 0;
        this.refreshData(body);
      }
    }

    clearSearch() {
      this.username.reset();
      this.betId.reset();
      this.selectedType.reset();
      let body = { USERNAME: '', BET_ID: '', REMARK: ''};
      this.paginator.pageIndex = 0;
      this.refreshData(body);
    }

    formatNumber(value:number) {
      return value != null ? Number(value).toFixed(2): value;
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
}

export interface AccountStatement {
    WALLET_ID: number,
    TRANSACTION_DATE: string,
    AMOUNT: number,
    PREVIOUS_BALANCE: number,
    CURRENT_BALANCE: number,
    DEBIT_CREDIT: string,
    REMARKS: string,
    BET_ID: number,
    DESCRIPTION: string
}
