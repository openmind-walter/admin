import { Component, ViewChild, AfterViewInit } from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { merge, Observable, of as observableOf } from 'rxjs';
import { catchError, map, startWith, switchMap } from 'rxjs/operators';
import {
  ApiResponse,
  ApiService,
} from '../../../../../../shared/src/lib/services/api.service';
import { Router } from '@angular/router';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ReactiveFormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatButton } from '@angular/material/button';
import { TablerIconsModule } from 'angular-tabler-icons';
import {
  MatDialog,
  MatDialogRef,
  MAT_DIALOG_DATA,
} from '@angular/material/dialog';
import { ConfirmationDialogComponent } from '../../dialog/confirmation-dialog.component';
import { MaterialModule } from '../../../material.module';
import { Currency } from '../betfair-accounts/add-account/add-account.component';

@Component({
  selector: 'exchange-rate',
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
  ],
  providers: [ApiService],
  templateUrl: './exchange-rate.component.html',
})
export class ExchangeRateComponent implements AfterViewInit {
  requestEP = 'exchange_rate';
  currencyEP = 'currency';
  displayedColumns: string[] = ['code', 'rate', 'reference_code','source', 'action', 'add_row'];
  data: ExchangeRateList[] = [];
  currencies: Currency[];
  newRow: any = {
    CODE: '',
    RATE: '',
    REFERENCE_CODE:'',
    SOURCE: 'self',
  };
  addingRow = false;
  isSearchResult = false;
  editingRowIndex = '';

  searchParam = new FormControl('');
  rateFormGroup = new FormGroup({
    rate: new FormControl('', Validators.required),
    code: new FormControl('', Validators.required),
    reference_code: new FormControl('', Validators.required),
    source: new FormControl('self'),
  });

  //Get this from client side
  maxLength = 100;
  resultsLength = 20;
  itemsPerPage = 10;
  isLoadingResults = true;
  isRateLimitReached = false;

  @ViewChild(MatPaginator) paginator: MatPaginator = Object.create(null);
  @ViewChild(MatSort) sort: MatSort = Object.create(null);

  // tslint:disable-next-line - Disables all
  constructor(
    private apiService: ApiService,
    private dialog: MatDialog,
  ) {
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

  ngAfterViewInit(): void {
    this.fetchCurrencies();
    // If the user changes the sort order, reset back to the first page.
    this.sort.sortChange.subscribe(() => {
      this.paginator.pageIndex = 0;
    });
    this.refreshData();
  }
  async refreshData() {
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
          // this.resultsLength = data.result.length;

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
      });
  }

  fetch(
    url: string,
    sort: string,
    order: string,
    page: number,
  ): Observable<ApiResponse> {
    let ep = `${url}${page}/${this.itemsPerPage}`;
    console.log(ep);
    return this.apiService.send2ServerRelative(ep);
  }

  async search() {
    if (this.searchParam.value?.length == 0) {
      // Search Cleared
      this.isSearchResult = false;
      this.sort.sortChange.emit();
      this.resultsLength = this.maxLength;
      this.refreshData();
      return;
    }
    let resp = this.apiService.send2ServerRelative(
      `${this.requestEP}/search/${this.searchParam.value}`,
    );
    resp.subscribe((data) => {
      console.log(data);
      if (data.status == 'ok') {
        this.data = data.result;
        this.resultsLength = data.result.length;
        this.isSearchResult = true;
      }
    });
  }

  async fetchCurrencies() {
    let resp = this.apiService.send2ServerRelative(this.currencyEP);
    resp.subscribe((data) => {
      if (data.status == 'ok') {
        this.currencies = data.result;
      }
    });
  }

  addNewRow() {
    this.addingRow = true;
    this.rateFormGroup.reset();
    //add new empty row to the existing list
    let newData = [...this.data, this.newRow];
    this.data = newData;
    this.resultsLength = this.data.length;
  }

  saveRow() {
    let formValues = this.rateFormGroup.value;
    let body = {
      CODE: formValues.code,
      RATE: formValues.rate,
      REFERENCE_CODE: formValues.reference_code,
      SOURCE: 'self',
    };

    let resp = this.apiService.send2ServerRelative(
      `${this.requestEP}/add`,
      true,
      body,
    );
    resp.subscribe((data) => {
      if (data.status == 'ok') {
        this.refreshData();
        this.addingRow = false;
      }
    });
  }

  cancelRow() {
    this.addingRow = false;
    this.refreshData();
  }

  editRow(row: any) {
    this.editingRowIndex = row.CODE;
    this.rateFormGroup.setValue({
      code: row.CODE,
      rate: row.RATE,
      reference_code: row.REFERENCE_CODE,
      source: row.SOURCE,
    });
  }

  updateRow() {
    let body = {
      CODE: this.editingRowIndex,
      RATE: this.rateFormGroup.value.rate,
    };

    let resp = this.apiService.send2ServerRelative(
      `${this.requestEP}/update`,
      true,
      body,
    );
    resp.subscribe((data) => {
      if (data.status == 'ok') {
        this.refreshData();
        this.editingRowIndex = '';
      }
    });
  }

  cancelUpdate() {
    this.editingRowIndex = '';
  }

  confirmDeleteDialog(code: string) {}

  deleteRate(code: string) {
    let body = {
      CODE: code,
    };

    let resp = this.apiService.send2ServerRelative(
      `${this.requestEP}/delete`,
      true,
      body,
    );
    resp.subscribe((data) => {
      if (data.status == 'ok') {
        this.refreshData();
      }
    });
  }

  openDialog(
    code: string,
    enterAnimationDuration: string,
    exitAnimationDuration: string,
  ): void {
    const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
      width: '290px',
      enterAnimationDuration,
      exitAnimationDuration,
      data: {
        confirmation: true,
        onDelete: () => this.deleteRate(code),
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      console.log(result);
    });
  }
}

export interface ExchangeRateList {
  CODE: string;
  RATE: string;
  REFERENCE_CODE: string
}
