import { Component } from '@angular/core';

import {provideNativeDateAdapter} from '@angular/material/core';
import { MarketOverviewComponent } from "../home/market-overview/market-overview.component";

@Component({
  selector: 'app-starter',
  standalone: true,
  imports: [
    MarketOverviewComponent
  ],
  providers: [provideNativeDateAdapter()],
  template: '<market-overview />',
})
export class StarterComponent{

}
