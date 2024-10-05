import { Component } from '@angular/core';

import {provideNativeDateAdapter} from '@angular/material/core';
import { SettledMarketsComponent } from '../home/settled-markets/settled-markets.component';

@Component({
  selector: 'app-starter',
  standalone: true,
  imports: [
    SettledMarketsComponent
  ],
  providers: [provideNativeDateAdapter()],
  template: '<settled-markets />',
})
export class StarterComponent{

}
