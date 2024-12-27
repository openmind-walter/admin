import { AfterViewInit, Component, OnInit } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButton } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { CommonModule } from '@angular/common'; // Import CommonModule
import { animate, state, style, transition, trigger } from "@angular/animations";
import { ApiService } from '../../../../../../shared/src/lib/services/api.service';
import { MaterialModule } from '../../../material.module';
import { environment } from '../../../../../../shared/src/lib/environments/environment';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-betfair-bet-status',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatFormFieldModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MaterialModule,
  ],
  templateUrl: './bf-bet-check.component.html',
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
  providers: [ApiService],
})
export class BfBetCheckComponent implements OnInit {
  bfBetId!: string;
  isLoadingResults = false;
  isSearchDisabled = true;
  isClearDisabled = true;
  marketBook: MarketBook | null = null;
  displayData: DisplayData | null = null;
  noDataFound = false;

  constructor(private route: ActivatedRoute, private router: Router, private apiService: ApiService) {

  }




  navigateToBetInfo() {
    this.router.navigate(['home/bet-info']);
  }







  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      const bfBetId = params.get('bf_bet_id');
      if (bfBetId) {
        this.bfBetId = bfBetId;
        this.search();
      }
    });
  }

  search() {
    if (!this.bfBetId) return;
    this.isLoadingResults = true;
    this.noDataFound = false;
    this.apiService.send2ServerRelative(`bf_placement/by_bf_bet/${this.bfBetId}`, false)
      .subscribe({
        next: data => {
          if (data.status === 'ok') {
            const bets = data.result as BF_PlaceBet_By_BF[];
            if (bets.length > 0) {
              this.fetchMarketBook(bets[0]);
            } else {
              this.noDataFound = true;
              this.displayData = null;
              this.isLoadingResults = false;
            }
          } else {
            this.noDataFound = true;
            this.displayData = null;
            this.isLoadingResults = false;
          }
        },
        error: err => {
          this.isLoadingResults = false;
          this.noDataFound = true;
          this.displayData = null;
        }
      });
  }

  fetchMarketBook(bet: BF_PlaceBet_By_BF) {
    this.apiService.send2Server(environment.mURL + `/bf/list-market-book?marketIds=${bet.MARKET_ID}`, false)
      .subscribe({
        next: data => {
          if (data?.message == 'Success') {
            const marketBook = data.data[0] as MarketBook;
            const runner = marketBook.runners.find(r => r.selectionId == bet.SELECTION_ID);
            if (runner) {
              this.displayData = {
                marketId: marketBook.marketId,
                selectionId: runner.selectionId,
                status: '',
                marketStatus: marketBook.status,
                internalBetId: bet.ID,
                betId: bet.BF_BET_ID,
                side: bet.SIDE,
                betting_type: bet.BETTING_TYPE,
                settledDate: null,
                sizeCancelled: 0,
                result: 'N/A',
                bf_account: bet.BF_ACCOUNT,
              };

              this.updateSettledOrder(bet, BetStatus.CANCELLED).then(cancelled => {
                if (!cancelled) {
                  if (this.displayData && marketBook.status == MarketStatus.OPEN) this.displayData.status = runner.status;
                  if (this.displayData && bet.STATUS == BetStatus.CANCELLED && marketBook.status == MarketStatus.OPEN) {
                    this.displayData.status = bet.STATUS;
                    this.isLoadingResults = false;
                  }
                  else
                    this.updateSettledOrder(bet, BetStatus.LAPSED).then(lapsed => {
                      if (!lapsed && marketBook.status == MarketStatus.CLOSED) {
                        this.updateSettledOrder(bet, BetStatus.SETTLED).then(settled => {
                          if (!settled)
                            this.updateSettledOrder(bet, BetStatus.VOIDED).finally(() => {
                              this.isLoadingResults = false;
                            });
                          else
                            this.isLoadingResults = false;
                        });
                      } else {
                        this.isLoadingResults = false;
                      }
                    });
                } else {
                  this.isLoadingResults = false;
                }
              });
            } else {
              this.isLoadingResults = false;
              this.noDataFound = true;
              this.displayData = null;
            }
          } else {
            this.isLoadingResults = false;
            this.noDataFound = true;
            this.displayData = null;
          }
        },
        error: err => {
          this.noDataFound = true;
          this.displayData = null;
          this.isLoadingResults = false;
        }
      });
  }

  async updateSettledOrder(bet: BF_PlaceBet_By_BF, status: string): Promise<boolean> {
    return new Promise((resolve, reject) => {
      this.apiService.send2Server(environment.mURL + `/bf/settled-order?betStatus=${status}&bf_username=${bet.BF_ACCOUNT}&customerOrderRefs=${bet.ID}&betIds=${bet.BF_BET_ID}`, false)
        .subscribe({
          next: data => {
            if (data?.message === 'Success' && data.data.length > 0) {
              if (this.displayData) {
                this.displayData.status = status;
                this.displayData.settledDate = data.data[0]?.settledDate ?? 'N/A';
                this.displayData.result = data.data[0]?.betOutcome ?? 'N/A';
              }
              resolve(true);
            } else {
              resolve(false);
            }
          },
          error: err => {
            resolve(false);
          }
        });
    });
  }


}

interface DisplayData {
  betId: string;
  marketId: string;
  selectionId: number;
  status: string;
  marketStatus: string;
  internalBetId: number;
  side: Side;
  betting_type: string;
  settledDate: string | null;
  sizeCancelled: number,
  result: string;
  bf_account: string;
}

interface BF_PlaceBet_By_BF {
  ID: number;
  BF_BET_ID: string;
  MARKET_ID: string;
  SELECTION_ID: number;
  STATUS: BetStatus
  BF_ACCOUNT: string;
  BF_MESSAGE: string;
  SIDE: Side;
  BETTING_TYPE: string;
}

interface MarketBook {
  marketId: string;
  isMarketDataDelayed: boolean;
  status: MarketStatus;
  betDelay: number;
  bspReconciled: boolean;
  complete: boolean;
  inplay: boolean;
  numberOfWinners: number;
  numberOfRunners: number;
  numberOfActiveRunners: number;
  totalMatched: number;
  totalAvailable: number;
  crossMatching: boolean;
  runnersVoidable: boolean;
  version: number;
  runners: Runner[];
}

interface Runner {
  selectionId: number;
  handicap: number;
  status: RunnerStatus;
  totalMatched: number;
}

enum Side {
  BACK = "BACK",
  LAY = "LAY",
}

enum RunnerStatus {
  ACTIVE = "ACTIVE",
  WINNER = "WINNER",
  LOSER = "LOSER",
  REMOVED_VACANT = "REMOVED_VACANT",
  REMOVED = "REMOVED",
  HIDDEN = "HIDDEN",
}

enum MarketStatus {
  INACTIVE = "INACTIVE",
  OPEN = "OPEN",
  SUSPENDED = "SUSPENDED",
  CLOSED = "CLOSED",
}

enum BetStatus {
  CANCELLED = "CANCELLED",
  LAPSED = "LAPSED",
  SETTLED = "SETTLED",
  VOIDED = "VOIDED",
  PENDING = "PENDING"
}