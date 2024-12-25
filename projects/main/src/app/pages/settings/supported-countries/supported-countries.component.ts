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
import { pageSizeOptions } from '../../../../../../shared/src/lib/utils/common';

@Component({
  selector: 'app-supported-countries',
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
  ],
  providers: [ApiService],
  templateUrl: './supported-countries.component.html',
})
export class SupportedCountriesComponent implements AfterViewInit {
  requestEP = 'country';
  displayedColumns: string[] = ['name', 'code', 'is_enabled'];
  data: CountryList[] = [];
  searchParam = new FormControl('');
  isSearchResult = false;
  countryFg = new FormGroup({
    name: new FormControl('', Validators.required),
    code: new FormControl('', Validators.required),
  });

  maxLength = 100;
  resultsLength = 20;
  itemsPerPage = 10;
  isLoadingResults = true;
  isRateLimitReached = false;
  protected readonly pageSizeOptions = pageSizeOptions;

  @ViewChild(MatPaginator) paginator: MatPaginator = Object.create(null);
  @ViewChild(MatSort) sort: MatSort = Object.create(null);

  constructor(
    private apiService: ApiService,
    private router: Router,
  ) {

    this.searchParam.valueChanges.subscribe(value => {
      if(value?.length == 0) {
        this.sort.sortChange.emit();
        this.refreshData();
        this.isSearchResult = false;
      } else {
        this.search();
      }
    })
  }

  fetchAccount() {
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
    console.log('INIT');
    // If the user changes the sort order, reset back to the first page.
    this.sort.sortChange.subscribe(() => {
      this.paginator.pageIndex = 0;
    });
    this.paginator.page.subscribe(() => {
      this.itemsPerPage = this.paginator.pageSize;
    });
    this.refreshData();
  }
  async refreshData() {
    this.fetchAccount();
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

  onCheckBoxClick(countryCode: string, event: any) {
    let body = {
      IS_ENABLED: event.checked,
      COUNTRY_CODE: countryCode,
    };
    let resp = this.apiService.send2ServerRelative(
      this.requestEP + '/enable_disable',
      true,
      body,
    );
    resp.subscribe((data) => {
      if (data.status == 'ok')
        this.refreshData();
    });
  }

  async search() {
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

  create() {
    if (this.countryFg.valid) {
      let formValues = this.countryFg.value;
      let body = {
        NAME: formValues.name,
        COUNTRY_CODE: formValues.code,
      };

      let resp = this.apiService.send2ServerRelative(
        `${this.requestEP}`,
        true,
        body,
      );
      resp.subscribe((data) => {
        if (data.status == 'ok') {
          this.refreshData();
        } else {
          this.countryFg.get('code')?.setErrors({ invalidCountryCode: data.result[0]})
        }
      });
    }
  }
}

export interface CountryList {
  IS_ACTIVE: boolean;
  COUNTRY_CODE: string;
  NAME: string;
  WHITE_LIST: string;
}
