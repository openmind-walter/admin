import { Routes } from "@angular/router";
import { ExchangeRateComponent } from "./exchange-rate/exchange-rate.component";
import { BetfairAccountsComponent } from "./betfair-accounts/betfair-accounts.component";
import { AddAccountComponent } from "./betfair-accounts/add-account/add-account.component";
import { EditAccountComponent } from "./betfair-accounts/edit-account/edit-account.component";
import { LinkAccountComponent } from "./betfair-accounts/link-account/link-account.component";
import { ChangePasswordComponent } from "./change-password/change-password.component";
import {FeatureFlagComponent} from "./feature-flag/feature-flag.component";

export const ConfigurationRoutes: Routes = [
    {
        path: '',
        children: [
          {
            path: 'exchange-rate',
            component: ExchangeRateComponent,
          },
          {
            path: 'betfair-accounts',
            component: BetfairAccountsComponent
          },
          {
            path: 'add-account',
            component: AddAccountComponent
          },
          {
            path: 'edit-account',
            component: EditAccountComponent
          },
          {
            path: 'link-account/:ID',
            component: LinkAccountComponent
          },
          {
            path: 'change-password',
            component: ChangePasswordComponent
          },
          {
            path: 'feature-flags',
            component: FeatureFlagComponent
          }
        ]
    }

]

