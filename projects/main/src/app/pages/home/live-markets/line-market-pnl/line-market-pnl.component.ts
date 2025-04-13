import { AsyncPipe, CurrencyPipe, DecimalPipe, NgClass } from "@angular/common";
import {
  Component,
  Inject,
  inject,
  Input,
  OnDestroy,
  OnInit,
} from "@angular/core";
import { Subscription } from "rxjs";
import { CoreService } from "../../../../../../../shared/src/lib/services/core.service";
import { MatProgressSpinnerModule } from "@angular/material/progress-spinner";
import { PnlCalculatorService } from "../../../../../../../shared/src/lib/services/pnl-calculator.service";
import { MatButton } from "@angular/material/button";
import { MatCard, MatCardContent } from "@angular/material/card";
import {
  MAT_DIALOG_DATA,
  MatDialogActions,
  MatDialogClose,
  MatDialogContent,
  MatDialogTitle,
} from "@angular/material/dialog";
import { MatIcon } from "@angular/material/icon";
import {Bet} from "../market-detail/m-detail.component";

@Component({
  selector: "app-line-market-pnl",
  standalone: true,
  imports: [
    CurrencyPipe,
    DecimalPipe,
    AsyncPipe,
    NgClass,
    MatProgressSpinnerModule,
    MatButton,
    MatCard,
    MatCardContent,
    MatDialogActions,
    MatDialogClose,
    MatDialogContent,
    MatDialogTitle,
    MatIcon,
  ],
  templateUrl: "./line-market-pnl.component.html",
  styleUrl: "./line-market-pnl.component.scss",
})
export class LineMarketPnlComponent implements OnDestroy, OnInit {
  @Input() market: any;
  @Input() type: "fancy" | "normal" = "normal";
  private subscriptions: Subscription = new Subscription();
  pnlCalculator = inject(PnlCalculatorService);
  coreService = inject(CoreService);
  runPnLs: { runs: number; pnl: number }[] = [];

  constructor(
    @Inject(MAT_DIALOG_DATA)
    public data: { selectionId: number, bets: Bet[] },
  ) {}

  ngOnInit() {
    this.getLinePnl();
  }

  getLinePnl() {
    const groupedByWalletId = new Map<number, Bet[]>();
    this.data.bets.forEach(currentItem => {
      const walletId = currentItem.WALLET_ID;
      const existingGroup = groupedByWalletId.get(walletId);
      if (existingGroup) {
        existingGroup.push(currentItem);
      } else {
        groupedByWalletId.set(walletId, [currentItem]);
      }
    });

// Iterate through the mapped values:
    groupedByWalletId.forEach((bets, walletId) => {
      let runs = this.pnlCalculator.getLadderTable(this.data.selectionId, bets);
      let values = runs? runs: [];
      this.runPnLs.push(...values);
  })
}

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }
}
