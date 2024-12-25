import { Component, ViewChild, AfterViewInit, OnInit } from '@angular/core';
import { ApiService, ApiResponse } from '../../../../../../shared/src/lib/services/api.service';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import {FormControl, ReactiveFormsModule} from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatButton } from '@angular/material/button';
import { TablerIconsModule } from 'angular-tabler-icons';
import { MaterialModule } from '../../../material.module';
import {DatePipe, DecimalPipe} from "@angular/common";
import {MarketDetailComponent} from "../settled-markets/market-detail/market-detail.component";
import {ResettlementDetailComponent} from "./resettlement-detail/resettlement-detail.component";
import {MarketDetail} from "../settled-markets/settled-markets.component";
import {animate, state, style, transition, trigger} from "@angular/animations";

@Component({
  selector: 'resettlement',
  standalone: true,
  imports: [
    MatCardModule,
    MatProgressSpinnerModule,
    MatCheckboxModule,
    MatFormFieldModule,
    ReactiveFormsModule,
    MatInputModule,
    MatButton,
    MaterialModule,
    TablerIconsModule,
    RouterLink,
    DatePipe,
    ResettlementDetailComponent,
    DecimalPipe,
    MarketDetailComponent
  ],
  providers: [ApiService],
  templateUrl: './resettlement.component.html',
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
export class ResettlementComponent implements AfterViewInit{

  requestEP = 'resettlement';
  data: Resettlement[] = [];
  columnsToDisplay = ['market_id', 'selection_id','result', 'new_result', 'market_name','event_name', 'runner_name', 'updated_on'];
  columnsToDisplayWithExpand = [...this.columnsToDisplay, 'expand'];
  expandedElement: ResettlementDetail | null = null;
  resettlementDetails: ResettlementDetail[] = [];
  isLoadingResults = true;
  isRateLimitReached = false;
  username = new FormControl('');
  marketId = new FormControl('');
  selectionId = new FormControl();


  constructor(private apiService: ApiService, private router: Router,  private activatedRoute: ActivatedRoute) {}

  ngAfterViewInit(): void {
    this.fetchResettlements();
  }

  fetchResettlements() {
    this.isLoadingResults = true;
    this.isRateLimitReached = false;
    this.apiService.send2ServerRelative(`${this.requestEP}`)
      .subscribe({ next: async (data) => {
          this.isLoadingResults = false;
          if (data.status == 'ok') {
            this.data = data.result;
          }else{
            this.isRateLimitReached = true;
            this.isLoadingResults = false;
          }
        },
        error: (error) => {
          this.isRateLimitReached = true;
          this.isLoadingResults = false;
        }
      });
  }


  getResettlementDetails(market_id: string) {
    let body = {
      MARKET_ID: market_id,
      USERNAME: this.username.value ? this.username.value : null
    }
    this.apiService.send2ServerRelative(`${this.requestEP}/details`, true, body)
      .subscribe({ next: async (data) => {
          if (data.status == 'ok') {
            this.resettlementDetails = data.result;
          }
        },
        error: (error) => {
        }
      });
  }

  search() {
    let action = !!(this.username.value || this.marketId.value || this.selectionId.value);
    if(action) {
      this.isLoadingResults = true
      let name = this.username.value ? this.username.value : null;
      let marketId = this.marketId.value ? this.marketId.value : null;
      let selectionId = this.selectionId.value ? this.selectionId.value : null;
      let body = { USERNAME: name, MARKET_ID: marketId, SELECTION_ID: selectionId};

      this.apiService.send2ServerRelative(`${this.requestEP}/search`, true, body)
        .subscribe({ next: async (data) => {
            if (data.status == 'ok') {
              this.data = data.result;
            } else {
              this.data = [];
            }
            this.isLoadingResults = false;
          },
          error: (error) => {
          this.isLoadingResults = false;
          this.isRateLimitReached = true;
          }
        });

    }
  }

  clearSearch() {
    this.username.reset();
    this.marketId.reset();
    this.selectionId.reset();

    this.fetchResettlements();
  }

}

export interface Resettlement {
  ID: number,
  EVENT_NAME: string,
  MARKET_NAME: string,
  RUNNER_NAME:string,
  PROVIDER:string,
  RESULT: string,
  NEW_RESULT:string,
  SELECTION_ID: string,
  MARKET_ID: string,
  UPDATED_ON: string,
}

export interface ResettlementDetail {
  BET_ID: number,
  BF_BET_ID: string,
  ODDS:string,
  STAKE: string,
  SIDE: string,
  RESULT: string,
  USERNAME: string,
  USER_ID:string
}
