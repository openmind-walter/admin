import { Routes } from "@angular/router";
import { ExchangeRateComponent } from "./exchange-rate/exchange-rate.component";
import { BetfairAccountsComponent } from "./betfair-accounts/betfair-accounts.component";
import { AddAccountComponent } from "./betfair-accounts/add-account/add-account.component";
import { EditAccountComponent } from "./betfair-accounts/edit-account/edit-account.component";
import { LinkAccountComponent } from "./betfair-accounts/link-account/link-account.component";
import { ChangePasswordComponent } from "./change-password/change-password.component";
import {FeatureFlagComponent} from "./feature-flag/feature-flag.component";
import {AuthGuard} from "../../auth.guard";

export const ConfigurationRoutes: Routes = [
    {
        path: '',
        children: [
          {
            path: 'exchange-rate',
            component: ExchangeRateComponent,
            canActivate: [AuthGuard],
            data: { permission: 'canConfigureCurrency' }
          },
          {
            path: 'betfair-accounts',
            component: BetfairAccountsComponent,
            canActivate: [AuthGuard],
            data: { permission: 'canSetupBetFairAccounts' }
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
            component: FeatureFlagComponent,
            canActivate: [AuthGuard],
            data: { permission: 'canManageFeatureFlags' }
          }
        ]
    }

]

