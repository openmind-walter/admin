import {ChangeDetectionStrategy, Component, viewChild} from '@angular/core';
import {MatButtonModule} from '@angular/material/button';
import {provideNativeDateAdapter} from '@angular/material/core';
import {MatDatepickerModule} from '@angular/material/datepicker';
import {MatAccordion, MatExpansionModule} from '@angular/material/expansion';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatIconModule} from '@angular/material/icon';
import {MatInputModule} from '@angular/material/input';
import { MatCardModule } from '@angular/material/card';
import { FormControl } from '@angular/forms';
import { ReactiveFormsModule } from '@angular/forms';
import { BetPlacementComponent } from './bet-placement/bet-placement.component';
import { BetSettlementComponent } from './bet-settlement/bet-settlement.component';
import { BetStatusComponent } from './bet-status/bet-status.component';
import { TransactionsComponent } from './transactions/transactions.component';
import { WalletsComponent } from './wallets/wallets.component';


/**
 * @title Accordion with expand/collapse all toggles
 */
@Component({
  selector: 'bet',
  standalone: true,
  providers: [provideNativeDateAdapter()],
  imports: [
    MatButtonModule,
    MatExpansionModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    MatCardModule,
    BetPlacementComponent,
    BetSettlementComponent,
    BetStatusComponent,
    TransactionsComponent,
    WalletsComponent,
    ReactiveFormsModule

  ],
  templateUrl: './bet.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BetComponent {
  accordion = viewChild.required(MatAccordion);
  searchParam = new FormControl('');

}
