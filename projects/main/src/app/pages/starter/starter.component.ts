import { Component, AfterViewInit, OnInit } from '@angular/core';
import {
  animate,
  state,
  style,
  transition,
  trigger,
} from '@angular/animations';
import { MaterialModule } from '../../material.module';
import { CommonModule } from '@angular/common';
import { merge, Observable, of as observableOf } from 'rxjs';
import { catchError, map, startWith, switchMap } from 'rxjs/operators';
import {
  ApiResponse,
  ApiService,
} from '../../../../../shared/src/lib/services/api.service';
import { Router } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { FormControl, FormGroup } from '@angular/forms';
import { ReactiveFormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatButton } from '@angular/material/button';
import {MatDatepickerModule} from '@angular/material/datepicker';
import {provideNativeDateAdapter} from '@angular/material/core';
import { MarketDetailComponent } from './market-detail/market-detail.component';
@Component({
  selector: 'app-starter',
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
    MatDatepickerModule
    
  ],
  providers: [provideNativeDateAdapter()],
  templateUrl: './starter.component.html',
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
export class StarterComponent implements AfterViewInit, OnInit{

  requestEP = 'reports';
  data: Market[] = [];
  columnsToDisplay = ['event_name', 'market_type', 'market_start_time','settled_on', 'sport']; 
  columnsToDisplayWithExpand = [...this.columnsToDisplay, 'expand'];
  expandedElement: MarketDetail | null = null;
  marketDetails: MarketDetail[] = [];
  
  isLoadingResults = true;
  isRateLimitReached = false;
  isSuperAdmin = false;

  readonly range = new FormGroup({
    start: new FormControl<Date | null>(null),
    end: new FormControl<Date | null>(null),
  });
  interval = new FormControl('');

  constructor(
    private apiService: ApiService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    let user = this.apiService.getUserData();
    this.isSuperAdmin = user.ROLE=='super_admin';
    this.fetchData();
  }

  ngAfterViewInit(): void {
  }

  async fetchData() {
    merge()
      .pipe(
        startWith({}),
        switchMap(() => {
          this.isLoadingResults = true;
          return this.fetch(this.requestEP);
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

  fetch(url: string): Observable<ApiResponse> {
    return this.apiService.send2ServerRelative(`${url}/markets`);
  }

  getMarketDetails(market_id: string) {
    let resp = this.apiService.send2ServerRelative(`${this.requestEP}/market_details/${market_id}`);
    resp.subscribe((data) => {
      if (data.status == 'ok') {
         this.marketDetails = data.result;
      }
    });

  }

  filterData() {
    let formValues = this.range.value;
    let body = {
      DATE_FROM: formValues.start,
      DATE_TO: formValues.end
    }

    let resp = this.apiService.send2ServerRelative(`${this.requestEP}/market_filter`, true, body);
    resp.subscribe((data) => {
      if (data.status == 'ok') {
        this.data = data.result;
      } 
    });

  }


}

export interface Market {
  MARKET_ID: string,
  EVENT_NAME: string,
  MARKET_TYPE: string,
  MARKET_START_TIME: string,
  SETTLED_ON: string,
  SPORT: string
}

export interface MarketDetail {
  NAME: string, //user name
  SELECTION_NAME: string,
  EVENT_NAME: string,
  SIDE: string,
  SIZE: number,
  STAKE: number,
  PRICE_MATCHED: number,
  RESULT: string,
  PL: number,
  MARKET_ID: string,
}
