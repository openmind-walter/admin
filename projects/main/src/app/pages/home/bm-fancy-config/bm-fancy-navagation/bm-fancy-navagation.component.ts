import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardHeader, MatCardContent, MatCardTitle, MatCard } from '@angular/material/card';
import { ReactiveFormsModule, FormGroup, FormControl } from '@angular/forms';
import { MatTab } from '@angular/material/tabs';
import { ApiService } from '../../../../../../../shared/src/lib/services/api.service';
import { MaterialModule } from '../../../../material.module';
import { environment } from '../../../../../../../shared/src/lib/environments/environment';
import { MatIcon } from '@angular/material/icon';
import { MatTreeModule } from '@angular/material/tree';


@Component({
  selector: 'bm-fancy-navagation',
  templateUrl: './bm-fancy-navagation.component.html',
  standalone: true,
  imports: [
    MatTab,
    MatCardHeader,
    MatCardContent,
    MatCardTitle,
    MaterialModule,
    CommonModule,
    ReactiveFormsModule,
    MatTreeModule,
    MatIcon
  ],
  styles: [`
    .form-container {
      width: 50%; 
      max-width:37.5rem;
      margin: 3rem auto;
    
    }

    .custom-row {
  color: white;
  font-weight:bold;
  padding: 0;
}

.custom-row-border td {
  border-bottom: 0.8rem solid white;
  border-radius: 0.8rem;
}

.custom-row td {
  border-radius: 0.8rem;
}
.custom-row :hover{
    cursor: pointer;
  }

  .select-toggle {
  background-color: #5ac2bc !important;
  color: white;
}

.no-market-message {
  text-align: center;
  color: gray;
  font-style: italic;
}

.fullscreen-content {
  min-height: 100vh;
}

  
  `],
})

export class BmFancyNavigationComponent implements OnInit {
  isLoadingResults = false;
  dataSource: any[] = [];
  expandedElement: any = null;
  selectedToggle = new FormControl('bookmaker');
  columnsToDisplay = ['name'];
  columnsToDisplayWithExpand = [...this.columnsToDisplay];
  whiteLabelIds!: number[];
  navWlConfigs: NavWlConfig[] = [];
  userHiddenMarketIds: string[] = [];

  constructor(private apiService: ApiService) { }

  ngOnInit() {

    this.fetchInitialData();

    this.selectedToggle.setValue('Bookmaker');
    this.selectedToggle.valueChanges.subscribe(value => {
      if (this.expandedElement) {
        this.expandedElement.children =
          value == 'Bookmaker'
            ? this.expandedElement.bookmakerChildren || []
            : this.expandedElement.fancyChildren || [];
      }
    });
  }



  fetchInitialData() {
    this.isLoadingResults = true;
    let user = this.apiService.getUserData();
    this.apiService.send2ServerRelative(`white_label_user/${user.ID}`, false)
      .subscribe({
        next: data => {
          if (data.status == 'ok') {
            if (data.result?.length > 0) {
              const wls = data?.result as { ID: number, IS_ACTVE: boolean }[]
              this.whiteLabelIds = wls.filter(wl => wl?.IS_ACTVE)?.map((wl: { ID: number, IS_ACTVE: boolean }) => wl?.ID);
            }
            else
              this.whiteLabelIds = [0]
            this.fetchActiveFancyEvents();


          }
        },
        error: (error) => { }
      });


  }

  fetchActiveFancyEvents() {
    this.apiService.send2Server(`${environment.mURL}/sb/active-events/fancy`, false).subscribe({
      next: (response) => {
        if (response?.message == 'Success') {
          this.dataSource = (response.data || []).map((event: MarketEvent[]) => ({
            ...event,
            children: null,
            fancyChildren: [],
            bookmakerChildren: []
          }));
          this.getWhiteLabelNav(this.whiteLabelIds);
          this.isLoadingResults = false;
        }

      },
      error: () => {

      }
    });
  }

  toggleRow(element: any, event: MouseEvent) {
    event.stopPropagation();
    this.selectedToggle.setValue('Bookmaker');
    if (this.expandedElement == element) {
      this.expandedElement = null;
    } else {
      this.expandedElement = element;

      // Load children if not already loaded
      if (!element.children) {
        this.fetchEventChildren(element);
      } else {
        element.children =
          this.selectedToggle.value == 'Bookmaker'
            ? element.bookmakerChildren || []
            : element.fancyChildren || [];
      }
    }
  }

  fetchEventChildren(element: Partial<MarketEvent>) {
    this.apiService.send2Server(`${environment.mURL}/sb/bm-fancy/event/${element.id}?wl=0&skipAutoBF=true`, false).subscribe({
      next: (data) => {
        if (data?.message === 'Success' && data.data) {
          const fancy = data.data?.fancy[0] as FancyMarket;
          const bookmakers = data.data?.bookmaker || [] as BookmakerMarket[];

          element.fancyChildren = fancy?.runners.map((runner: FancyMarketRunner) => ({
            id: `${element.id}-${runner.selectionId}`,
            name: runner.runnerName,
            marketType: runner.type,
            type: 'Fancy',
            eventId: fancy.eventId,
            eventName: element.name,
          })) || [];



          element.bookmakerChildren = bookmakers.map((bm: BookmakerMarket) => ({
            id: `${element.id}-${bm.providerId}`,
            name: bm.name,
            marketType: bm.type,
            type: 'Bookmaker',
            eventId: fancy.eventId,
            eventName: element.name,
          })) || [];


          if (this.userHiddenMarketIds.length > 0) {
            element.bookmakerChildren = element.bookmakerChildren.filter((n: any) =>
              !this.userHiddenMarketIds.includes(n.id)
            );
            element.fancyChildren = element.fancyChildren.filter((n: any) =>
              !this.userHiddenMarketIds.includes(n.id)
            );
          }

          element.children =
            this.selectedToggle.value == 'Bookmaker'
              ? element.bookmakerChildren
              : element.fancyChildren;
        } else {
          element.fancyChildren = [];
          element.bookmakerChildren = [];
          element.children = [];
        }


      },
      error: () => {
        element.fancyChildren = [];
        element.bookmakerChildren = [];
        element.children = [];
      }
    });
  }

  openChildEvent(id: string, event: MouseEvent) {
    event.stopPropagation();

  }

  async getWhiteLabelNav(wl_id: number[]) {
    this.isLoadingResults = true; // Start loading
    let configs: NavWlConfig[] = []
    try {
      const requests = wl_id.map(async (wl: number) => {
        const url = wl > 0 ? `nav_wl_config/wl/${wl}` : 'nav_wl_config/x_wl';
        const data = await this.apiService.send2ServerRelative(url, false).toPromise();

        if (data.status === 'ok') {
          const navConfigs = data.result as NavWlConfig[];

          if (wl > 0 && navConfigs.length > 0) {
            this.userHiddenMarketIds = Array.from(new Set([
              ...this.userHiddenMarketIds,
              ...navConfigs
                .filter((n) =>
                  n.WHITE_LABEL_ID == null ||
                  n.WHITE_LABEL_ID == 0
                )
                .map((m: NavWlConfig) => m.NAV_ID),
            ]));
          }

          // Set navWlConfigs and stop loading once all operations are done
          configs = [
            ...configs,
            ...navConfigs.filter(
              (config) => !configs.some((existing) => existing.ID === config.ID)
            ),
          ];
        }
      });

      // Wait for all requests to finish before proceeding
      await Promise.all(requests).then(() => { this.navWlConfigs = configs; });

    } catch (error) {
      console.error('Error fetching white label config:', error);
      this.isLoadingResults = false; // Ensure loading is turned off after all tasks are complete

    } finally {
      this.isLoadingResults = false; // Ensure loading is turned off after all tasks are complete
    }
  }




  async hideMarket(market: Market) {
    this.isLoadingResults = true;

    try {

      const requests = this.whiteLabelIds.map(async (wl: number) => {
        const body = {
          NAME: `${market.eventName}/${market.name}`,
          NAV_ID: market.id,
          MARKET_TYPE: market.marketType,
          WHITE_LABEL_ID: wl,
          TYPE: market.type,
        };

        const data = await this.apiService.send2ServerRelative('nav_wl_config', true, body).toPromise();
        if (data.status === 'ok')
          await this.getWhiteLabelNav(this.whiteLabelIds);

      });
      Promise.all(requests).then(async () => {

        await this.getWhiteLabelNav(this.whiteLabelIds);

        this.isLoadingResults = false;

      });
    } catch (error) {
      console.error('Error hiding market:', error);
      this.isLoadingResults = false;
    } finally {
    }
  }


  isHiddenNav(id: string): boolean {
    //  return  true; 

    return this.navWlConfigs.some(
      n => n.NAV_ID == id && (n.WHITE_LABEL_ID != null && this.whiteLabelIds.includes(n.WHITE_LABEL_ID)));
  }

  isUserHiddenNav(id: string): boolean {


    return this.userHiddenMarketIds.includes(id);
  }


  openNav(id: string) {
    this.isLoadingResults = true;

    let update = false;

    // Loop through each whiteLabelId
    for (const wl of this.whiteLabelIds) {
      const config = this.navWlConfigs.find(
        (n) => n.NAV_ID == id && n.WHITE_LABEL_ID == wl
      );

      if (!config) continue;

      const body = { ID: config.ID };
      this.apiService.send2ServerRelative(`nav_wl_config/delete`, true, body)
        .subscribe({
          next: (data: any) => {
            if (data.status === 'ok') {
              update = true;
            }
          },
          error: () => {
            // Handle error if needed
            this.isLoadingResults = false;
          },
          complete: () => {
            if (update)
              this.getWhiteLabelNav(this.whiteLabelIds);
            this.isLoadingResults = false;
          }
        });
    }

  }


}


interface MarketEvent {
  id: string;
  name: string;
  competitionName?: string;
  countryCode: string
  timezone: string
  venue?: string
  openDate: string,
  fancyChildren?: any;
  children?: any;
  bookmakerChildren?: any;
}



export interface Market {
  id: string;
  name: string;
  marketType: string;
  type: string;
  eventId: string | number;
  eventName: string;
}




export interface NavWlConfig {
  ID: number;
  NAME: string;
  MARKET_TYPE?: string | null;
  NAV_ID: string;
  TYPE: string;
  WHITE_LABEL_ID?: number | null;
  IS_VISIBLE?: boolean;
  CREATED_ON?: string;
}



export interface FancyMarket {
  providerId: string;
  serviceId: string;
  marketId: string;
  eventId: string;
  eventName?: string;
  bettingType: string;
  eventType?: any
  competition?: any;
  topic?: string;
  runners: FancyMarketRunner[];
  updatedAt?: string;
}

export interface FancyMarketRunner {
  selectionId: number;
  runnerName: string;
  priority: number;
  minBetSize: number;
  maxBetSize: number;
  maxMarketVolume: number;
  priceYes: number;
  priceNo: number;
  spreadYes: number;
  spreadNo: number;
  priceResult?: number;
  status: FancyRunnerStaus;
  inPlay: number;
  isActive: number;
  betAllow: number;
  autoSuspendTime: string;
  handicap: number;
  providerId: string;
  type: string;
}





export enum FancyRunnerStaus {
  ACTIVE = "ACTIVE",
  BALL_RUNNING = "BALL_RUNNING",
  CLOSED = "CLOSED",
  SUSPENDED = "SUSPENDED",
  REMOVED = "REMOVED"
}







interface BookmakerMarket {
  providerId: string;
  serviceId: string;
  marketId: string;
  name: string;
  eventId: string;
  eventName?: string;
  minBet: number;
  isActive: number;
  bettingType: string;
  descriptionPrefix: string;
  betAllow: number;
  type: BookmakerType;
  status: BookmakerStaus;
  maxProfit: number;
  betDelay: number;
  oddType: BookmakerOddType;
  offPlayMaxBet: number;
  isOtherRateActive: number;
  eventType?: any;
  competition?: any
  runners: any;
  topic?: string;
}


export enum BookmakerType {
  MATCH_ODDS = 'MATCH_ODDS',
  TO_WIN_THE_TOSS = 'TO_WIN_THE_TOSS',
  EXTRA_BOOKMAKER = 'EXTRA_BOOKMAKER'
}

export enum BookmakerOddType {
  DIGIT = 'DIGIT',
  ODDS = 'ODDS'
}


export enum BookmakerStaus {
  OPEN = "OPEN",
  BALL_RUNNING = "BALL_RUNNING",
  CLOSED = "CLOSED",
  SUSPENDED = "SUSPENDED",
  REMOVED = "REMOVED"
}




