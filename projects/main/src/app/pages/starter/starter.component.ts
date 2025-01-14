import {Component, inject} from '@angular/core';

import {provideNativeDateAdapter} from '@angular/material/core';
import { MarketOverviewComponent } from "../home/market-overview/market-overview.component";
import { environment } from '../../../../../shared/src/lib/environments/environment';
import { CommonModule } from '@angular/common';
import {ApiService} from "../../../../../shared/src/lib/services/api.service";
import {DashboardComponent} from "../home/dashboard/dashboard.component";

@Component({
  selector: 'app-starter',
  standalone: true,
  imports: [
    DashboardComponent,
    MarketOverviewComponent,
    CommonModule
  ],
  providers: [provideNativeDateAdapter()],
  template: `
    <ng-container>
      @if(enableDashboard) {
        <dashboard></dashboard>
      }

    </ng-container>
  `,
})
export class StarterComponent{
  enableDashboard: boolean = environment.enableDashboard
}
