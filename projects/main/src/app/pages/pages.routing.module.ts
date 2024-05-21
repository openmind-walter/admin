import { Routes } from '@angular/router';
import { StarterComponent } from './starter/starter.component';
import { ExchangeRateComponent } from './configuration/exchange-rate/exchange-rate.component';
import { UsersComponent } from './home/users/users.component';

export const PagesRoutes: Routes = [
  {
    path: '',
    component: StarterComponent,
    data: {
      title: 'Starter Page',
    },
  },
];
