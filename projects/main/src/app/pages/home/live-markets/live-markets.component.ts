import {AfterViewInit, Component, OnInit, ViewChild} from '@angular/core';
import {animate, state, style, transition, trigger,} from '@angular/animations';
import {MaterialModule} from '../../../material.module';
import {CommonModule} from '@angular/common';
import {MatPaginator} from '@angular/material/paginator';
import {MatSort, MatSortModule} from '@angular/material/sort';
import {BehaviorSubject, combineLatest, combineLatestWith, merge, Observable, of, of as observableOf, repeat, skip, takeWhile} from 'rxjs';
import {catchError, map, startWith, switchMap, tap} from 'rxjs/operators';
import {ApiResponse, ApiService,} from '../../../../../../shared/src/lib/services/api.service';
import {Router} from '@angular/router';
import {MatTableModule} from '@angular/material/table';
import {MatFormFieldModule} from '@angular/material/form-field';
import {FormControl, FormGroup, ReactiveFormsModule} from '@angular/forms';
import {MatInputModule} from '@angular/material/input';
import {MatDatepickerModule} from '@angular/material/datepicker';
import {provideNativeDateAdapter} from '@angular/material/core';
import {MDetailComponent} from './market-detail/m-detail.component';
import {pageSizeOptions} from '../../../../../../shared/src/lib/utils/common';

const REPEAT_INTERVAL = 3000 // In milliseconds

@Component({
  selector: 'live-markets',
  standalone: true,
  imports: [
    MaterialModule,
    CommonModule,
    MatFormFieldModule,
    ReactiveFormsModule,
    MatInputModule,
    MatTableModule,
    MatDatepickerModule,
    MDetailComponent,
    MatPaginator,
    MatSortModule
  ],
  providers: [provideNativeDateAdapter()],
  templateUrl: './live-markets.component.html',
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
export class LiveMarketsComponent implements AfterViewInit, OnInit{

  requestEP = 'reports';
  data: Market[] = [];
  columnsToDisplay = ['event_name'];
  columnsToDisplayWithExpand = [...this.columnsToDisplay, 'expand'];
  expandedElement = new BehaviorSubject<Market | null>(null)
  marketDetails: MarketDetail[] = [];
  maxLength = 100;
  resultsLength = 0;
  itemsPerPage = 10;
  protected readonly pageSizeOptions = pageSizeOptions;
  isLoadingResults = true;
  isRateLimitReached = false;
  isSuperAdmin = false;
  marketId:string;
  selectionId: any;
  uData:any;
  sports = [{SPORT:''}];
  eventNames = [{EVENT_NAME:''}];

  selectedSport = new FormControl('');
  selectedEvent = new FormControl('');
  filteredResult = false;
  selectedUserId: string;
  selectedUserName: string;

  readonly range = new FormGroup({
    start: new FormControl<Date | null>(null),
    end: new FormControl<Date | null>(null),
  });
  interval = new FormControl('');

  @ViewChild(MatPaginator) paginator: MatPaginator = Object.create(null);
  @ViewChild(MatSort) sort: MatSort = Object.create(null);
  constructor(
    private apiService: ApiService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    let user = this.apiService.getUserData();
    this.uData = user;
    this.isSuperAdmin = user.ROLE=='super_admin';
    this.selectedUserId = localStorage.getItem('userId') ? localStorage.getItem('userId') : this.uData.ID;
    this.selectedUserName = localStorage.getItem('userName') ? localStorage.getItem('userName') : this.uData.NAME;
    this.fetchSports();
    this.fetchEventNames();

  }

  ngAfterViewInit(): void {
    // If the user changes the sort order, reset back to the first page.
    this.sort.sortChange.subscribe(() => {
      this.paginator.pageIndex = 0;
    });
    this.paginator.page.subscribe(() => {
      this.itemsPerPage = this.paginator.pageSize;
    });
    this.refreshData();
    this.subscribeToConditionalCall()
  }

  subscribeToConditionalCall() {
    this.expandedElement
      .pipe(
        tap((expandedElement) => console.log({expandedElement})),
        switchMap((element) => {
          if (element) {
            return this.getMarketDetails(element.MARKET_ID, element.SELECTION_ID)
          } else {
            return this.fetchInitialData();
          }
        }),
      )
      .subscribe()
  }

  fetchCount() {
    this.maxLength = 100;
    this.apiService
      .send2ServerRelative(`${this.requestEP}/live_markets/count/${this.selectedUserId}`)
      .subscribe((data) => {
        if (data.status == 'ok') {
          this.maxLength = data.result[0]['COUNT'];
          this.resultsLength = this.maxLength;
        }
      });
  }

  async fetchSports() {
    let resp = this.apiService.send2ServerRelative(`${this.requestEP}/live_markets/sports/${this.selectedUserId}`);
    resp.subscribe((data) => {
      if (data.status == 'ok') {
         this.sports = data.result
      }
    });
  }

  async fetchEventNames() {
    let resp = this.apiService.send2ServerRelative(`${this.requestEP}/live_markets/events/${this.selectedUserId}`);
    resp.subscribe((data) => {
      if (data.status == 'ok') {
        this.eventNames = data.result
      }
    });
  }

  fetchInitialData() {
    return of<any[]>([])
      .pipe(
        switchMap(() => this.fetch(
          this.requestEP + '/',
          this.sort.active,
          this.sort.direction,
          this.paginator.pageIndex,
        )),
        repeat({delay: REPEAT_INTERVAL}),
        tap((response) => {
          this.data = response.result
          this.isLoadingResults = false;
        }),
        combineLatestWith(this.expandedElement),
        takeWhile(([_, element]) => !Boolean(element)),
      );
  }

  async refreshData() {
    this.selectedSport.setValue('');
    this.selectedEvent.setValue('');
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
    let ep = `${url}live_markets/${this.selectedUserId}/${page}/${this.itemsPerPage}`;
    return this.apiService.send2ServerRelative(ep);
  }

  getMarketDetails(marketId: string, selectionId: number) {
    this.marketId = marketId;
    this.selectionId = selectionId;
    let body = {
      MARKET_ID: marketId,
      SELECTION_ID: selectionId,
      USER_ID: this.selectedUserId
    }
    return this.apiService.send2ServerRelative(`${this.requestEP}/live_details`, true, body)
      .pipe(
        repeat({delay: REPEAT_INTERVAL}),
        tap((data) => {
          if (data.status == 'ok') {
            this.marketDetails = data.result;
          }
        }),
        combineLatestWith(this.expandedElement),
        takeWhile(([_, element]) => Boolean(element)),
      )

  }

  filterData() {
    let sport = this.selectedSport.value;
    let resp = this.apiService.send2ServerRelative(`${this.requestEP}/live_markets_filter/${sport}/${this.selectedUserId}`);
    resp.subscribe((data) => {
      if (data.status == 'ok') {
        this.data = data.result;
        this.filteredResult = true;
      }
    });

  }

  filterDataByEvent() {
    let event = this.selectedEvent.value;
    let resp = this.apiService.send2ServerRelative(`${this.requestEP}/filter_by_event/${event}/${this.selectedUserId}`);
    resp.subscribe((data) => {
      if (data.status == 'ok') {
        this.data = data.result;
        this.filteredResult = true;
      }
    });
  }

  toggleElementExpansion(event: Event, element: Market | null) {
    event.preventDefault()
    event.stopPropagation()

    const currentExpandedElement = this.expandedElement.value
    this.expandedElement.next(currentExpandedElement ? null : element);
  }
}

export interface Market {
    MARKET_ID: string,
    SELECTION_ID: number,
    EVENT_NAME: string,
    COMPETITION_NAME: string,
    MARKET_TYPE: string,
    MARKET_START_TIME: string,
    SETTLED_ON: string,
    SPORT: string,
    SELECTION_NAME: string,
  }

  export interface MarketDetail {
    SELECTION_NAME: string,
    CHILD_PNL: number,
    RISK: number,
  }
