import {AfterViewInit, Component, OnDestroy, OnInit, signal, ViewChild} from '@angular/core';
import {animate, state, style, transition, trigger,} from '@angular/animations';
import {MaterialModule} from '../../../material.module';
import {CommonModule} from '@angular/common';
import {MatPaginator} from '@angular/material/paginator';
import {MatSort, MatSortModule} from '@angular/material/sort';
import {BehaviorSubject, interval, merge, Observable, of as observableOf, Subscription} from 'rxjs';
import {catchError, map, startWith, switchMap} from 'rxjs/operators';
import {ApiResponse, ApiService,} from '../../../../../../shared/src/lib/services/api.service';
import {MatTableDataSource, MatTableModule} from '@angular/material/table';
import {MatFormFieldModule} from '@angular/material/form-field';
import {FormControl, FormGroup, ReactiveFormsModule} from '@angular/forms';
import {MatInputModule} from '@angular/material/input';
import {MatDatepickerModule} from '@angular/material/datepicker';
import {provideNativeDateAdapter} from '@angular/material/core';
import {MDetailComponent} from './market-detail/m-detail.component';
import {pageSizeOptions} from '../../../../../../shared/src/lib/utils/common';
import {REPEAT_INTERVAL} from "../../../../../../shared/src/lib/constants/live-pnl.constant";
import { ParentUser, User } from '../users/users.component';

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
  styleUrl: './live-markets.component.scss',
  animations: [
    trigger('detailExpand', [
      state('collapsed', style({height: '0px', minHeight: '0'})),
      state('expanded', style({height: '*'})),
      transition(
        'expanded <=> collapsed',
        animate('225ms cubic-bezier(0.4, 0.0, 0.2, 1)'),
      ),
    ]),
  ],

   styles: [`
.sport-select {
    display: flex;
    justify-content: flex-end;
    width: 12rem;
}
.sport-container {
    display: flex;
    justify-content: flex-end; /* Aligns content to the right */
    width: 100%; /* Ensures it takes full row space */
}
.row-style {
  background-color: #5AC2BC !important; /* Change color as needed */
  color: white !important;
  padding-bottom: 2rem;

}







    `]
})
export class LiveMarketsComponent implements AfterViewInit, OnInit, OnDestroy {
  subscriptions$ = new Subscription()
  requestEP = 'reports';
  data: MatTableDataSource<Market>;
  columnsToDisplay = ['event_name'];
  columnsToDisplayWithExpand = [...this.columnsToDisplay, 'expand'];
  expandedElement$ = new BehaviorSubject<Market | null>(null)
  marketDetails: MarketDetail[] = [];
  maxLength = 100;
  resultsLength = 0;
  itemsPerPage = 10;
  isLoadingResults = true;
  isRateLimitReached = false;
  isSuperAdmin = false;
  marketId: string;
  selectionId: any;
  uData: any;
  sports: SportFilter[] = [];
  eventNames: EventFilter[] = [];
  selectedSport = new FormControl('');
  selectedEvent = new FormControl('');
  filteredResult = false;
  selectedUserId: string;
  selectedUserName: string;
  parentUser: ParentUser = {ID: '', ROLE_NAME: '', CURRENCY_SYMBOL: '', BALANCE: 0, WALLET_ID: 0}
  parents: User[] = [];
  readonly range = new FormGroup({
    start: new FormControl<Date | null>(null),
    end: new FormControl<Date | null>(null),
  });
  interval = new FormControl('');
  @ViewChild(MatPaginator) paginator: MatPaginator = Object.create(null);
  @ViewChild(MatSort) sort: MatSort = Object.create(null);
  filter = signal<{ type: FILTER_TYPE, value: string } | null>(null)
  protected readonly pageSizeOptions = pageSizeOptions;

  constructor(
    private apiService: ApiService,
  ) {
  }

  ngOnInit(): void {
    let user = this.apiService.getUserData();
    this.uData = user;
    this.isSuperAdmin = user.ROLE == 'super_admin';
    this.selectedUserId = localStorage.getItem('userId') ? localStorage.getItem('userId') : this.uData.ID;
    this.selectedUserName = localStorage.getItem('userName') ? localStorage.getItem('userName') : this.uData.NAME;
    this.fetchSports();
    this.fetchEventNames();
    this.getParentUserDetail( this.selectedUserId)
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
    this.subscribeToInitialLogics()
  }

  ngOnDestroy() {
    this.subscriptions$.unsubscribe()
  }

  subscribeToInitialLogics() {
    this.subscribeToTableData()

    const sportValueChange = this.selectedSport.valueChanges.pipe(map((value) => ({type: FILTER_TYPE.SPORT, value})))
    const eventValueChange = this.selectedEvent.valueChanges.pipe(map((value) => ({type: FILTER_TYPE.EVENT, value})))
    this.subscriptions$.add(
      merge(sportValueChange, eventValueChange)
        .subscribe({
          next: (change) => {
            if (change.value) {
              this.filter.set({...change, value: change.value})
              this.regulateFilters(change)
            } else {
              this.filter.set(null)
            }
          }
        })
    )
  }

  subscribeToTableData() {
    this.subscriptions$.add(
      interval(REPEAT_INTERVAL)
        .subscribe({
          next: () => {
            if (this.filter()?.type === FILTER_TYPE.SPORT) {
              this.filterDataBySport()
            } else if (this.filter()?.type === FILTER_TYPE.EVENT) {
              this.filterDataByEvent()
            } else {
              this.fetchInitialData()
            }
          }
        }))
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
        this.sports =data.result
      }
    });
  }

  async fetchEventNames() {
    let resp = this.apiService.send2ServerRelative(`${this.requestEP}/live_markets/events/${this.selectedUserId}`);
    resp.subscribe((data) => {
      if (data.status == 'ok') {
        this.eventNames = data.result.map((event: any) => ({...event, VISIBLE: true}))
      }
    });
  }

  fetchInitialData() {
    return this.fetch(
      this.requestEP + '/',
      this.sort.active,
      this.sort.direction,
      this.paginator.pageIndex,
    )
      .subscribe({
        next: (response) => {
          this.data = new MatTableDataSource(response.result);
          this.isLoadingResults = false;
        }
      })
  }

  async refreshData() {
    this.selectedSport.setValue('');
    this.selectedEvent.setValue('');
    this.fetchCount();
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

          return data.result;
        }),
        catchError(() => {
          this.isLoadingResults = false;
          this.isRateLimitReached = true;
          return observableOf([]);
        }),
      )
      .subscribe((data) => {
        this.data = new MatTableDataSource(data as Market[]);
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

  filterDataBySport() {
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

    const currentExpandedElement = this.expandedElement$.value
    this.expandedElement$.next(currentExpandedElement ? null : element);
  }

  compareValues(first?: Market, second?: Market | null) {
    return `${first?.SPORT}-${first?.COMPETITION_NAME}-${first?.EVENT_NAME}-${first?.MARKET_TYPE}-${first?.SELECTION_NAME}-${first?.MARKET_ID}` === `${second?.SPORT}-${second?.COMPETITION_NAME}-${second?.EVENT_NAME}-${second?.MARKET_TYPE}-${second?.SELECTION_NAME}-${second?.MARKET_ID}`
  }

  trackBy(index: number, item: Market) {
    return `${item.SPORT}-${item.COMPETITION_NAME}-${item.EVENT_NAME}-${item.MARKET_TYPE}-${item.SELECTION_NAME}-${item.MARKET_ID}`
  }

  private regulateFilters(change: { type: FILTER_TYPE, value: string | null }) {
    if (change.type === FILTER_TYPE.SPORT) {
      const sport = this.sports.find((sport) => sport.SPORT === change.value)
      this.eventNames = this.eventNames.map((event) => ({...event, VISIBLE: event.SPORT_ID === sport?.SPORT_ID}))
      this.selectedEvent.setValue(null, {emitEvent: false})
    } else if (change.type === FILTER_TYPE.EVENT) {
      const event = this.eventNames.find((event) => event.EVENT_NAME === change.value)
      const sport = this.sports.find((sport) => sport.SPORT_ID === event?.SPORT_ID)
      this.selectedSport.setValue(sport?.SPORT ?? null, {emitEvent: false})
      this.eventNames = this.eventNames.map((event) => ({...event, VISIBLE: event.SPORT_ID === sport?.SPORT_ID}))
    }
  }

  getParentUserDetail(id: string) {
    let resp = this.apiService.send2ServerRelative(
      `${'users'}/get/${id}`
    );
    resp.subscribe((data) => {
      if (data.status == 'ok') {
        let user = data.result[0];
        this.parentUser = user;
        this.parents = [...this.parents, user];
        console.log(   this.parents,"=====")
      }
    });
  }

  isLastIndex(index: number): boolean {
    return index === this.parents.length - 1;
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

enum FILTER_TYPE {
  SPORT = 'SPORT',
  EVENT = 'EVENT',
}

interface EventFilter {
  EVENT_NAME: string
  SPORT_ID: number
  VISIBLE: boolean
}

interface SportFilter {
  SPORT: string
  SPORT_ID: number
}
