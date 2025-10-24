import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';

import { HomeRoutes } from './home.routing';
import { UsersComponent } from './users/users.component';
import { AddUserComponent } from './users/add-user/add-user.component';
import { EditUserComponent } from './users/edit-user/edit-user.component';
import { WhiteLabelComponent } from './white-label/white-label.component';
import { AccountsComponent } from './white-label/accounts/accounts.component';
import { CountriesComponent } from './white-label/countries/countries.component';
import { SportsComponent } from './white-label/sports/sports.component';
import { CommissionComponent } from './commission/commission.componenet';

@NgModule({
  imports: [
    RouterModule.forChild(HomeRoutes),
    UsersComponent,
    AddUserComponent,
    EditUserComponent,
    WhiteLabelComponent,
    AccountsComponent,
    CountriesComponent,
    SportsComponent,
    CommissionComponent,
    RiskComponent,
    WalletComponent,
    AddWalletComponent,
    BetComponent,
    WalletTransferComponent,
    ReportComponent,
    TransferComponent,
    UserDetailsComponent,
    LiveMarketsComponent,
    SettledMarketsComponent,
    ChangePasswordComponent,
    AccountStatementComponent,
    MarketOverviewComponent,
    EditUserCommissionComponent,
    EditUserRiskComponent,
    ResetPasswordComponent,
    MyAccountComponent,
    UserHierarchyComponent,
    BfBetCheckComponent,
    AuditLogComponent,
    DashboardComponent,
    ServicesConfigComponent,
    ServiceSettingsComponent,
    NavigationConfigComponent,
    SbBetCheckComponent,
    ZeroCommissionMarket,
    OperatorsComponent,
    AddOperatorComponent,
    StaticRiskComponent,
    MarketConfigComponent,
    StaticCommissionComponent,
    WlPermissionsComponent,
    SettlementComponent,
    UserPermissionsComponent,
    ReportV2Component,
    UsersV2Component
  ],
  declarations: [],
})
export class HomeModule {

}
import { RiskComponent } from './risk/risk.componenet';
import { WalletComponent } from './wallet/wallet.component';
import { AddWalletComponent } from './wallet/add/add-wallet.component';
import { BetComponent } from './bet/bet.component';
import { WalletTransferComponent } from './wallet-transfer/wallet-transfer.component';
import { ReportComponent } from './report/report.component';
import { TransferComponent } from './users/transfer/transfer.component';
import { UserDetailsComponent } from './users/user-details/user-details.component';
import { LiveMarketsComponent } from './live-markets/live-markets.component';
import { SettledMarketsComponent } from "./settled-markets/settled-markets.component";
import { ChangePasswordComponent } from './users/change-password/change-password.component';
import { AccountStatementComponent } from "./account-statement/account-statement.component";
import { MarketOverviewComponent } from "./market-overview/market-overview.component";
import { EditUserCommissionComponent } from "./users/edit-user/edit-user-commission/edit-user-commission.componenet";
import { EditUserRiskComponent } from "./users/edit-user/edit-user-risk/edit-user-risk.componenet";
import { ResetPasswordComponent } from "./users/reset-password/reset-password.component";
import { MyAccountComponent } from "./my-account/my-account.component";
import { UserHierarchyComponent } from "./user-hierarchy/user-hierarchy.component";
import { BfBetCheckComponent } from './bf-bet-check/bf-bet-check.component';
import { AuditLogComponent } from "./audit-log/audit-log.component";
import { DashboardComponent } from "./dashboard/dashboard.component";
import { ServicesConfigComponent } from './service-config/services-config.component';
import { ServiceSettingsComponent } from './service-config/service-settings/service-settings.component';
import { NavigationConfigComponent } from './naviagation-config/navigation-config.component';
import { SbBetCheckComponent } from './sb-bet-check/sb-bet-check.component';
import { ZeroCommissionMarket } from './zero-commission-market/zero-commission-market.component';
import { OperatorsComponent } from "./operators/operators.component";
import { AddOperatorComponent } from "./operators/add-operator/add-operator.component";
import { StaticRiskComponent } from "./static-risk/static-risk.componenet";
import { MarketConfigComponent } from './white-label/market-config/market-conifg.component';
import {StaticCommissionComponent} from "./static-commission/static-commission.componenet";
import { WlPermissionsComponent } from "./white-label/wl-permissions/wl-permissions.component";
import { SettlementComponent } from './settlement/settlement.component';
import { UserPermissionsComponent } from "./user-permissions/user-permissions.component";
import {ReportV2Component} from "./report_v2/report_v2.component";
import {UsersV2Component} from "./users-v2/users-v2.component";



