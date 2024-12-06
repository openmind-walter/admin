import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { ConfigurationRoutes } from './configuration.routing';
import { ExchangeRateComponent } from './exchange-rate/exchange-rate.component';
import { BetfairAccountsComponent } from './betfair-accounts/betfair-accounts.component';
import { AddAccountComponent } from './betfair-accounts/add-account/add-account.component';
import { LinkAccountComponent } from './betfair-accounts/link-account/link-account.component';
import { ChangePasswordComponent } from './change-password/change-password.component';
import { FeatureFlagComponent } from "./feature-flag/feature-flag.component";


@NgModule({
    imports: [
      RouterModule.forChild(ConfigurationRoutes),
      ExchangeRateComponent,
      BetfairAccountsComponent,
      AddAccountComponent,
      LinkAccountComponent,
      ChangePasswordComponent,
      FeatureFlagComponent

    ],
    declarations: [],
  })
export class ConfigurationModule {

}
