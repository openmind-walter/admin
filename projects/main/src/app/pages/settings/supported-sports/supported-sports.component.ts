
import { HttpClient } from '@angular/common/http';
import { Component, ViewChild, AfterViewInit } from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { merge, Observable, of as observableOf } from 'rxjs';
import { catchError, map, startWith, switchMap } from 'rxjs/operators';
import { MaterialModule } from '../../../material.module';
import { CommonModule } from '@angular/common';
import { TablerIconsModule } from 'angular-tabler-icons';
import {
  ApiResponse,
  ApiService,
} from '../../../../../../shared/src/lib/services/api.service';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import {AbstractControl, FormControl, FormGroup, ValidationErrors, ValidatorFn, Validators} from '@angular/forms';
import { ReactiveFormsModule } from '@angular/forms';
import { pageSizeOptions } from '../../../../../../shared/src/lib/utils/common';
@Component({
    selector: 'app-supported-sports',
    standalone: true,
    imports:[
      MaterialModule,
      CommonModule,
      TablerIconsModule,
      MatSlideToggleModule,
      ReactiveFormsModule],
    templateUrl: './supported-sports.component.html',
  })
export class SupportedSportsComponent implements AfterViewInit {
  requestEP = 'sports';
  displayedColumns: string[] = ['sport_id','name', 'is_active', 'internal_risk', 'external_risk', 'max_allowed_commission', 'action'];
  data: Sport[] = [];
  searchParam = new FormControl('');

  //Get this from client side
  maxLength = 100;
  resultsLength = 20;
  itemsPerPage = 10;
  isLoadingResults = true;
  isRateLimitReached = false;
  editingRowIndex: Sport;
  protected readonly pageSizeOptions = pageSizeOptions;
  maxRiskLimit = 99.99;
  commissionLimit = 20.00;

  maxRiskValidator: ValidatorFn = (
    control: AbstractControl
  ): { [key: string]: any } | null => {
    const internalRisk = control.get('internalRisk');
    const externalRisk = control.get('externalRisk');
    return internalRisk && externalRisk && (internalRisk.value + externalRisk.value) > this.maxRiskLimit ? {maxValueLimit: true} : null;
  };

  sportFormGroup = new FormGroup({
    internalRisk: new FormControl(0, Validators.required),
    externalRisk: new FormControl(0, Validators.required),
    commission: new FormControl(0, [Validators.required, this.maxCommissionValidator()]),
  }, { validators: this.maxRiskValidator });


  @ViewChild(MatPaginator) paginator: MatPaginator = Object.create(null);
  @ViewChild(MatSort) sort: MatSort = Object.create(null);
  // tslint:disable-next-line - Disables all
  constructor(private apiService: ApiService) {

    this.searchParam.valueChanges.subscribe(value => {
      if(value?.length == 0) {
        this.sort.sortChange.emit();
        this.refreshData();
      } else {
        this.search();
      }
    })
  }

  maxCommissionValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (control.value > this.commissionLimit) {
        return { maxCommissionLimit: true };
      }
      return null;
    };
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

  fetchAccount() {
    this.maxLength = 100;
    console.log(`${this.requestEP}/count`);
    this.apiService
      .send2ServerRelative(`${this.requestEP}/count`)
      .subscribe((data) => {
        if (data.status == 'ok') {
          this.maxLength = data.result[0]['COUNT'];
          this.resultsLength = this.maxLength;
        }
      });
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

  async search() {
    let resp = this.apiService.send2ServerRelative(
      `${this.requestEP}/search/${this.searchParam.value}`,
    );
    resp.subscribe((data) => {
      console.log(data);
      if (data.status == 'ok') {
        this.data = data.result;
        this.resultsLength = data.result.length;
      }
    });
  }

  onCheckBoxClick(name: string, event: any) {
    let body = {
      IS_ACTIVE: event.checked,
      NAME: name,
    };
    let resp = this.apiService.send2ServerRelative(
      this.requestEP + '/enable_disable',
      true,
      body,
    );
    resp.subscribe((data) => {
      if (data.status == 'ok') this.refreshData();
    });
  }

  editRow(row: any) {
    this.editingRowIndex = row;
    this.sportFormGroup.setValue({
      internalRisk: Number(row.MAX_INTERNAL_RISK),
      externalRisk: Number(row.MAX_EXTERNAL_RISK),
      commission: Number(row.MAX_ALLOWED_COMMISSION),
    });
  }

  updateRow() {
    if (this.sportFormGroup.valid) {
      let body = {
        SPORT_ID: this.editingRowIndex.SPORT_ID,
        MAX_INTERNAL_RISK: this.sportFormGroup.value.internalRisk,
        MAX_EXTERNAL_RISK: this.sportFormGroup.value.externalRisk,
        MAX_ALLOWED_COMMISSION: this.sportFormGroup.value.commission,

      };

      let resp = this.apiService.send2ServerRelative(
        `${this.requestEP}/update`,
        true,
        body,
      );
      resp.subscribe((data) => {
        if (data.status == 'ok') {
          this.refreshData();
          this.editingRowIndex = {SPORT_ID: '', NAME: '', IS_ACTIVE: true,  MAX_INTERNAL_RISK: 0, MAX_EXTERNAL_RISK: 0, MAX_ALLOWED_COMMISSION: 0};
        }
      });
    }
  }

  cancelUpdate() {
    this.editingRowIndex = {SPORT_ID: '', NAME: '', IS_ACTIVE: true,  MAX_INTERNAL_RISK: 0, MAX_EXTERNAL_RISK: 0, MAX_ALLOWED_COMMISSION: 0}
  }

  onPageChange() {
    this.editingRowIndex = {SPORT_ID: '', NAME: '', IS_ACTIVE: true,  MAX_INTERNAL_RISK: 0, MAX_EXTERNAL_RISK: 0, MAX_ALLOWED_COMMISSION: 0}
  }
}

export interface Sport {
  SPORT_ID: string;
  NAME: string;
  IS_ACTIVE: boolean;
  MAX_INTERNAL_RISK: number;
  MAX_EXTERNAL_RISK: number;
  MAX_ALLOWED_COMMISSION: number;

}
