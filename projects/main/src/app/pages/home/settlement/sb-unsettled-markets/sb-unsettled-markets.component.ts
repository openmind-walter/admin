import { AfterViewInit, Component, Inject, Input, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { TablerIconsModule } from 'angular-tabler-icons';
import { DatePipe, NgIf } from "@angular/common";
import { animate, state, style, transition, trigger } from "@angular/animations";
import { ApiService } from '../../../../../../../shared/src/lib/services/api.service';
import { MaterialModule } from '../../../../material.module';
import { CommonModule } from '@angular/common';
import { SettleModalComponent } from '../sb-settle-modal/sb-settle-modal.component';
import { MAT_DIALOG_DATA, MatDialog, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { catchError, map, Observable, of } from 'rxjs';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatButtonModule } from '@angular/material/button';
@Component({
  selector: 'app-sb-unsettled-markets',
  standalone: true,

  imports: [
    MatProgressSpinnerModule,
    MatFormFieldModule,
    ReactiveFormsModule,
    MatInputModule,
    MaterialModule,
    TablerIconsModule,
    CommonModule,
    DatePipe
  ],
  templateUrl: './sb-unsettled-markets.component.html',
  styleUrl: './sb-unsettled-markets.component.scss',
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
export class SbUnsettledMarketsComponent implements OnInit, AfterViewInit {


  events: string[] = [];
  marketTypes: string[] = [];
  markets: string[] = [];
  eventControl = new FormControl('');
  marketTypeControl = new FormControl('');
  marketControl = new FormControl('');
  activeMarket: string | null
  ngOnInit() {
    // Populate unique events
    this.getUnSettledBets()
    this.eventControl.valueChanges.subscribe(selectedEvent => {
      // Filter market types by selected event
      const filteredMarketTypes = this.data
        .filter(d => d.EVENT_NAME === selectedEvent)
        .map(d => d.BETTING_TYPE);
      this.marketTypes = [...new Set(filteredMarketTypes)];

      // Reset dependent controls
      this.marketTypeControl.setValue('');
      this.marketControl.setValue('');
    });

    this.marketTypeControl.valueChanges.subscribe(selectedMarketType => {
      const selectedEvent = this.eventControl.value;

      const filteredMarkets = this.data
        .filter(d =>
          d.EVENT_NAME === selectedEvent &&
          d.BETTING_TYPE === selectedMarketType
        )
        .map(d => d.BETTING_TYPE == "LINE" ? d.RUNNER_NAME : d.MARKET_NAME);

      this.markets = [...new Set(filteredMarkets)];

      // Reset market selection
      this.marketControl.setValue('');

      this.activeMarket = null
    });

    this.marketControl.valueChanges.subscribe(selectedMarket => {

      this.activeMarket = selectedMarket
      // If you want to filter data based on final selection, do it here
      this.finalFilteredData = this.data.filter(d =>
        d.EVENT_NAME === this.eventControl.value &&
        d.BETTING_TYPE === this.marketTypeControl.value &&
        (d.BETTING_TYPE == "LINE" ? d.RUNNER_NAME === selectedMarket : d.MARKET_NAME === selectedMarket)
      );



    });
  }

  data: UnSettledBet[] = [];
  finalFilteredData: UnSettledBet[] = [];
  columnsToDisplay = [
    'USER_NAME',
    'PARENT_NAME',
    'ID',
    'EVENT_NAME',
    'MARKET_NAME',
    'RUNNER_NAME',
    'MACHED_ON',
    'BETTING_TYPE',
    'PRICE',
    'SIZE',
    'PROFIT_LOSS',
    // 'STATUS',
    'action'
  ];

  columnsToDisplayWithExpand = [...this.columnsToDisplay, 'expand'];

  isLoadingResults = true;
  isRateLimitReached = false;
  eventName = new FormControl('');
  marketName = new FormControl('');
  selectionId = new FormControl();


  constructor(private apiService: ApiService, private router: Router,
    private snackBar: MatSnackBar,
    private settleDialog: MatDialog) { }

  ngAfterViewInit(): void {

  }



  getUnSettledBets() {
    this.isLoadingResults = true;
    this.isRateLimitReached = false;
    this.apiService.send2ServerRelative(`unsettled_bet/SB/false`)
      .subscribe({
        next: async (data) => {
          this.isLoadingResults = false;
          if (data.status == 'ok') {
            {
              if (this.data.length != data.result.length) {
                this.data = data.result;
                this.finalFilteredData = this.data
                this.isLoadingResults = false;
                this.events = [...new Set(this.data.map(d => d.EVENT_NAME))];
                this.marketControl.setValue(this.marketControl.value)
              }
            }

          } else {
            this.isLoadingResults = false;
          }
        },
        error: (error) => {
          this.isLoadingResults = false;
        }
      });
  }


  getMarkets(MARKET_IDS: string): Observable<Market[] | null> {



    return this.apiService.send2ServerRelative(`get_markets`, true, { MARKET_IDS }).pipe(
      map((data: any) => {

        if (data.status === 'ok') {
          return data.result;
        } else {

          return null;
        }
      }),
      catchError((error) => {

        return of(null);
      })
    );
  }



  void(unSettledBet: UnSettledBet) {
    const dialogRef = this.settleDialog.open(ConfirmationDialogComponent, {
      width: '350px',
      data: {
        title: 'Confirm Void',
        message: `Are you sure you want to void this bet?`
      }
    });

    dialogRef.afterClosed().subscribe((result: boolean) => {
      if (result === true) {
        this.getMarkets(unSettledBet.MARKET_ID).subscribe(markets => {
          if (markets && markets.length > 0) {
            this.saveVoid(unSettledBet, markets[0], false);
          }
        });
      }
    });
  }

  voidAll() {

    this.getMarkets(this.finalFilteredData[0].MARKET_ID).subscribe(markets => {
      if (markets && markets.length > 0) {

        this.settleDialog.open(SettleModalComponent, {
          width: '400px',
          data: {
            unSettledBet: this.finalFilteredData[0],
            market: markets[0], settleMany: true,
            setVoid: (isDone: boolean) => {
              if (isDone)
                this.saveVoid(this.finalFilteredData[0], markets[0], true);
            }
          },
          disableClose: true,
        });
      }

    })
  }

  settle(unSettledBet: UnSettledBet) {
    this.settleDialog.closeAll();
    this.getMarkets(unSettledBet.MARKET_ID).subscribe(markets => {
      if (markets && markets.length > 0)
        this.settleDialog.open(SettleModalComponent, {
          width: '400px',
          data: { unSettledBet, market: markets[0], settleMany: false },
          disableClose: true,
        });
    });

    this.settleDialog.afterAllClosed.subscribe(() => {
      this.getUnSettledBets();
    });



  }

  saveVoid(unSettledBet: UnSettledBet, market: Market, settleMany: boolean) {
    const OUTCOME = '-1';
    if (!OUTCOME) return;
    const CLOSED_TIME = new Date().toISOString();
    let RESULT = settleMany ? {} : "LOST"


    if (!settleMany) {
      if (OUTCOME == '-1')
        RESULT = 'VOIDED'
      else if (unSettledBet.BETTING_TYPE == 'ODDS') {
        if (OUTCOME == unSettledBet.SELECTION_ID.toString())
          RESULT = 'WON'

      }
      else if (unSettledBet.BETTING_TYPE == 'LINE') {
        if (Number(OUTCOME) >= Number(unSettledBet.ODDS)) {
          RESULT = 'WON'
        }
      }
    }

    this.apiService.send2ServerRelative(
      `${settleMany ? 'settle_events' : 'sb_placebet/status/settle_bet'}`,
      true,
      {
        ID: unSettledBet.ID,
        RESULT,
        PROVIDER: unSettledBet.PROVIDER,
        ...(settleMany
          ? {
            EVENT_ID: market.EVENTID,
            MARKET_ID: market.MARKETID,
            SELECTION_ID: unSettledBet.SELECTION_ID,
            PROVIDER_ID: unSettledBet.PROVIDER_ID,
            PROVIDER: 'SB',
            CLOSED_TIME,
            RESULT: { OUTCOME },
            OUTCOME,
            BETTING_TYPE: unSettledBet.BETTING_TYPE
          }
          : {})
      }
    ).subscribe({
      next: (data) => {
        if (data.status === 'ok') {
          this.updateSettlement()
          this.snackBar.open(`Bet ${OUTCOME == '-1' ? 'Voided' : 'settled'} successfully!`, 'Close', { duration: 3000 });
          this.getUnSettledBets();
        } else {
          this.snackBar.open('Please try again.', 'Close', { duration: 3000 });
        }
      },
      error: () => {
        this.snackBar.open('Please try again.', 'Close', { duration: 3000 });
      }
    });
  }


  updateSettlement() {
    this.apiService.send2ServerRelative(
      `update_settlement_sb`,
      true,
      {}
    ).subscribe({
      error: (err: any) => {
        console.error(err)
      }
    });
  }


  settleAll() {
    this.settleDialog.closeAll();


    this.getMarkets(this.finalFilteredData[0].MARKET_ID).subscribe(markets => {
      if (markets && markets.length > 0) {
        this.settleDialog.open(SettleModalComponent, {
          width: '400px',
          data: {
            unSettledBet: this.finalFilteredData[0],

            market: markets[0], settleMany: true
          },
          disableClose: true,
        });
        this.settleDialog.afterAllClosed.subscribe(() => {
          this.getUnSettledBets();
        });

      }
    })

  }
}


@Component({
  selector: 'app-confirmation-dialog',
  standalone: true,
  imports: [MatDialogModule, MatButtonModule],
  template: `
    <h2 mat-dialog-title class="dialog-title">{{ data.title }}</h2>
    <mat-dialog-content class="dialog-content">
      {{ data.message }}
    </mat-dialog-content>
    <mat-dialog-actions align="end" class="dialog-actions">
      <button mat-stroked-button (click)="onNoClick()">Cancel</button>
      <button mat-raised-button color="warn" (click)="onYesClick()">Yes</button>
    </mat-dialog-actions>
  `,
  styles: [`
    .dialog-title {
      font-size: 18px;
      font-weight: 600;
    }
    .dialog-content {
      font-size: 14px;
      margin-top: 8px;
      margin-bottom: 16px;
    }
    .dialog-actions {
      margin-top: 8px;
    }
  `]
})
export class ConfirmationDialogComponent {
  constructor(
    public dialogRef: MatDialogRef<ConfirmationDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { title: string; message: string }
  ) { }

  onNoClick(): void {
    this.dialogRef.close(false);
  }

  onYesClick(): void {
    this.dialogRef.close(true);
  }
}




export interface UnSettledBet {
  BETTING_TYPE: string;
  BET_STATUS: string;
  CREATED_ON: string;
  EVENT_ID: string;
  EVENT_NAME: string;
  ID: number;
  ISSETTLED: boolean;
  LEAGUE_NAME: string;
  MARKET_ID: string;
  MARKET_NAME: string;
  MATCHED_ON: string;
  ODDS: string;
  PARENT: string;
  POTENTIAL_LOSS: string;
  POTENTIAL_PROFIT: string;
  PROVIDER: string;
  PROVIDER_ID: string;
  RISK: string;
  RUNNER_NAME: string;
  SELECTION_ID: number;
  SERVICE_ID: string;
  SIDE: string;
  SIZE_LAPSED: string;
  SIZE_MATCHED: string;
  SIZE_REMAINING: string;
  SPORT_NAME: string;
  STAKE: string;
  USERNAME: string;
  USER_IDS: string;
  PRICE: number;
}



export interface Market {
  MARKETID: string;
  MARKETNAME: string;
  EVENTID: string;
  MARKETSTARTTIME: string;
  PARENTEVENTNAME: string;
  RUNNERS: Runner[];
  VENUE: string;
  COMPETITIONNAME: string;
  DESCRIPTION: {
    bettingType: string;
    marketType: string;
  };
  EVENTNAME: string;
  EVENTTYPE: {
    id: number;
    name: string;
  };

}


interface Runner {
  handicap: number;
  metadata: Record<string, unknown>;
  runnerName: string;
  selectionId: number;
  sortPriority: number;
}