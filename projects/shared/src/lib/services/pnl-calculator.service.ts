import { inject, Injectable } from "@angular/core";
import {
  BehaviorSubject,
  Subscription,
} from "rxjs";
import { safeParseFloat } from "../utils/common";
import { MatDialog } from "@angular/material/dialog";
import {Bet} from "../../../../main/src/app/pages/home/live-markets/market-detail/m-detail.component";

@Injectable({
  providedIn: "root",
})
export class PnlCalculatorService {
  subscriptions: Subscription = new Subscription();
  requestEP = 'reports';
  currentPlacement$: BehaviorSubject<any> = new BehaviorSubject<any>(null);
  readonly dialog = inject(MatDialog);


  constructor() {
  }

  getLadderTable(
    marketId: string,
    selectionId: number,
    userId: string,
    bets: Bet[],
    returnType: "ladder" | "exposure" = "ladder",
  ) {
          const isNormal = selectionId == 0;
          if (bets.length === 0) return;
          const runs = bets.map((item) =>
            isNormal
              ? Math.floor(safeParseFloat(item.PRICE_MATCHED))
              : safeParseFloat(item.PRICE_MATCHED),
          );
          let minRun = Math.min(...runs);
          let maxRun = Math.max(...runs);

          const tableRuns = Array.from(
            { length: maxRun + 2 - (minRun - 2) + 1 },
            (_, i) => ({
              runs: minRun - 2 + i,
              pnl: 0,
            }),
          );

          tableRuns.forEach((runItem: { runs: number; pnl: number }) => {
            bets.forEach((bet) => {
              const fOdds = safeParseFloat(bet.F_ODDS);
              const price = safeParseFloat(bet.PRICE_MATCHED);
              const stake = safeParseFloat(bet.SIZE);

              // BACK means UNDER (Runs will be UNDER some run value)
              // LAY means OVER (Runs will be OVER some run value)
              // BACK means YES (Runs will be >= some run value)
              // LAY means NO (Runs will be < some run value)
              if (bet.SIDE === "LAY") {
                // OVER for BF Line Markets
                // NO for Fancy Markets
                if (runItem.runs < price) {
                  isNormal ? (runItem.pnl -= stake) : (runItem.pnl += stake);
                } else {
                  isNormal
                    ? (runItem.pnl += stake)
                    : (runItem.pnl -= (fOdds - 1) * stake);
                }
              } else if (bet.SIDE === "BACK") {
                // UNDER for BF Markets
                // YES for Fancy Markets
                if (runItem.runs < price) {
                  isNormal ? (runItem.pnl += stake) : (runItem.pnl -= stake);
                } else {
                  isNormal
                    ? (runItem.pnl -= stake)
                    : (runItem.pnl += (fOdds - 1) * stake);
                }
              }
            });
          });

          return tableRuns;
        }
}

