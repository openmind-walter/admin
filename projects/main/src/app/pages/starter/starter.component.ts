import { Component } from '@angular/core';

import {provideNativeDateAdapter} from '@angular/material/core';
import { MarketOverviewComponent } from "../home/market-overview/market-overview.component";
import { environment } from '../../../../../shared/src/lib/environments/environment';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-starter',
  standalone: true,
  imports: [
    MarketOverviewComponent,
    CommonModule
  ],
  providers: [provideNativeDateAdapter()],
  template: `
    <ng-container *ngIf="enableDashboard">
      <market-overview></market-overview>
    </ng-container>
  `,
})
export class StarterComponent{

  enableDashboard: boolean = environment.enableDashboard
}
