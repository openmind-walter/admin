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
  data: MarketDetail[] = [];
  markets: Market[] = [];
  columnsToDisplay = ['event_name', 'market_type', 'market_start_time','settled_on', 'sport','pnl']; 
  columnsToDisplayWithExpand = [...this.columnsToDisplay, 'expand'];
  expandedElement: MarketDetail | null = null;
  marketDetails: MarketDetail[] = [];
  uData:any;
  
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
    this.uData = user,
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
         this.filterMarkets(data as MarketDetail[]);
      });
  }

  fetch(url: string): Observable<ApiResponse> {
    return this.apiService.send2ServerRelative(`${url}/settled_market_details`);
  }

  filterMarkets(data: MarketDetail[]) {

    const groupedData = data.reduce((mt:Market[], current) => {

      let found = mt.find(item => item.MARKET_ID === current.MARKET_ID);
      
      if (found) {
          found.PNL += current.PNL;
      } else {
        mt.push({
              MARKET_ID: current.MARKET_ID,
              EVENT_NAME: current.EVENT_NAME,
              MARKET_TYPE: current.MARKET_TYPE,
              MARKET_START_TIME: current.MARKET_START_TIME,
              SETTLED_ON: current.SELECTION_ID,
              SPORT: current.SPORT,
              PNL: current.PNL
          });
      }
      
      return mt;
    }, []);
    
    this.markets = groupedData;
    
    }

  getMarketDetails(market_id: string) {
    let details = this.data.filter(mt => mt.MARKET_ID = market_id)
    this.marketDetails = details;
  }

  filterData() {
    let formValues = this.range.value;
    let body = {
      DATE_FROM: formValues.start,
      DATE_TO: formValues.end
    }

    let resp = this.apiService.send2ServerRelative(`${this.requestEP}/settled_market_filter`, true, body);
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
  RISK:number
}
