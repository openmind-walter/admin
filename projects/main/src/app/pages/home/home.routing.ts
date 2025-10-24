import { Routes } from "@angular/router";
import { UsersComponent } from "./users/users.component";
import { AddUserComponent } from "./users/add-user/add-user.component";
import { EditUserComponent } from "./users/edit-user/edit-user.component";
import { WhiteLabelComponent } from "./white-label/white-label.component";
import { AddComponent } from "./white-label/add/add.component";
import { AccountsComponent } from "./white-label/accounts/accounts.component";
import { CountriesComponent } from "./white-label/countries/countries.component";
import { SportsComponent } from "./white-label/sports/sports.component";
import { CommissionComponent } from "./commission/commission.componenet";
import { RiskComponent } from "./risk/risk.componenet";
import { WalletComponent } from "./wallet/wallet.component";
import { AddWalletComponent } from "./wallet/add/add-wallet.component";
import { BetComponent } from "./bet/bet.component";
import { WalletTransferComponent } from "./wallet-transfer/wallet-transfer.component";
import { ReportComponent } from "./report/report.component";
import { TransferComponent } from "./users/transfer/transfer.component";
import { UserDetailsComponent } from "./users/user-details/user-details.component";
import { LiveMarketsComponent } from "./live-markets/live-markets.component";
import { ChangePasswordComponent } from "./users/change-password/change-password.component";
import { AccountStatementComponent } from "./account-statement/account-statement.component";
import { BetslipComponent } from "./white-label/betslip/betslip.component";
import { BetInfoComponent } from "./bet-info/bet-info.component";
import { MarketOverviewComponent } from "./market-overview/market-overview.component";
import { SettledMarketsComponent } from "./settled-markets/settled-markets.component";
import { EditUserCommissionComponent } from "./users/edit-user/edit-user-commission/edit-user-commission.componenet";
import { EditUserRiskComponent } from "./users/edit-user/edit-user-risk/edit-user-risk.componenet";
import { ResetPasswordComponent } from "./users/reset-password/reset-password.component";
import { MyAccountComponent } from "./my-account/my-account.component";
import { ResettlementComponent } from "./resettlement/resettlement.component";
import { UserHierarchyComponent } from "./user-hierarchy/user-hierarchy.component";
import { BfBetCheckComponent } from "./bf-bet-check/bf-bet-check.component";
import { AuditLogComponent } from "./audit-log/audit-log.component";
import { DashboardComponent } from "./dashboard/dashboard.component";
import { ServicesConfigComponent } from "./service-config/services-config.component";
import { NavigationConfigComponent } from "./naviagation-config/navigation-config.component";
import { BmFancyConfigComponent } from "./bm-fancy-config/bm-fancy-config.component";
import { ZeroCommissionMarket } from "./zero-commission-market/zero-commission-market.component";
import {AuthGuard} from "../../auth.guard";
import {OperatorsComponent} from "./operators/operators.component";
import {AddOperatorComponent} from "./operators/add-operator/add-operator.component";
import {StaticRiskComponent} from "./static-risk/static-risk.componenet";
import { MarketConfigComponent } from "./white-label/market-config/market-conifg.component";
import {StaticCommissionComponent} from "./static-commission/static-commission.componenet";
import {WlPermissionsComponent} from "./white-label/wl-permissions/wl-permissions.component";
import { SettlementComponent } from "./settlement/settlement.component";
import {UserPermissionsComponent} from "./user-permissions/user-permissions.component";
import {ReportV2Component} from "./report_v2/report_v2.component";
import {UsersV2Component} from "./users-v2/users-v2.component";


export const HomeRoutes: Routes = [
  {
    path: '',
    children: [
      {
        path: 'users',
        component: UsersComponent,
      },
      {
        path: 'users-v2',
        component: UsersV2Component,
      },

      {
        path: 'change-password/:ID',
        component: ChangePasswordComponent
      },
      {
        path: 'add-user',
        component: AddUserComponent,
      },
      {
        path: 'edit-user/:ID',
        component: EditUserComponent,
      },
      {
        path: 'edit-user/:ID/commission',
        component: EditUserCommissionComponent
      },
      {
        path: 'edit-user/:ID/risk',
        component: EditUserRiskComponent
      },
      {
        path: 'white-label',
        component: WhiteLabelComponent,
        canActivate: [AuthGuard],
        data: { permission: 'canEnableWhiteLabel' }
      },
      {
        path: 'add',
        component: AddComponent
      },
      {
        path: 'accounts/:ID',
        component: AccountsComponent
      },
      {
        path: 'countries/:ID',
        component: CountriesComponent
      },
      {
        path: 'bitslip/:id',
        component: BetslipComponent
      },
      {
        path: 'sports/:ID',
        component: SportsComponent
      },
      {
        path: 'wl-permissions',
        component: WlPermissionsComponent
      },
      {
        path: 'user-permissions',
        component: UserPermissionsComponent
      },
      {
        path: 'commission',
        component: CommissionComponent,
        canActivate: [AuthGuard],
        data: { permission: 'canSetCommission' }

      },
      {
        path: 'risk',
        component: RiskComponent,
        canActivate: [AuthGuard],
        data: { permission: 'canSetTakeRisk' }
      },
      {
        path: 'bet-info',
        component: BetInfoComponent,
        canActivate: [AuthGuard],
        data: { permission: 'canViewBetInfo' }
      },
      {
        path: 'wallet',
        component: WalletComponent
      },
      {
        path: 'wallet/add',
        component: AddWalletComponent
      },
      {
        path: 'bet',
        component: BetComponent
      },
      {
        path: 'wallet-transfer',
        component: WalletTransferComponent
      },
      {
        path: 'report',
        component: ReportComponent
      },
      {
        path: 'report-v2',
        component: ReportV2Component
      },
      {
        path: 'transfer/:ID',
        component: TransferComponent
      },
      {
        path: 'user-details/:ID',
        component: UserDetailsComponent
      },
      {
        path: 'live-markets',
        component: LiveMarketsComponent,
        canActivate: [AuthGuard],
        data: { permission: 'canViewPL' }
      },
      {
        path: 'settled-markets',
        component: SettledMarketsComponent,
        canActivate: [AuthGuard],
        data: { permission: 'canViewBettingPnL' }
      },
      {
        path: 'account-statement',
        component: AccountStatementComponent,
        canActivate: [AuthGuard],
        data: { permission: 'canViewReports' }
      },
      {
        path: 'market-overview',
        component: MarketOverviewComponent
      },
      {
        path: 'reset-password',
        component: ResetPasswordComponent
      },
      {
        path: 'my-account',
        component: MyAccountComponent
      },
      {
        path: 'market-config/:ID',
        component: MarketConfigComponent
      },
      {
        path: 'settlement',
        component: SettlementComponent,
        canActivate: [AuthGuard],
        data: { permission: 'canDoResettlement' }
      },
      {
        path: 'user-hierarchy',
        component: UserHierarchyComponent
      },
      {
        path: 'bf-bet-check/:bf_bet_id',
        component: BfBetCheckComponent
      },
      {
        path: 'audit-log',
        component: AuditLogComponent
      },
      {
        path: 'dashboard',
        component: DashboardComponent
      },
      {
        path: 'services-config',
        component: ServicesConfigComponent,
        canActivate: [AuthGuard],
        data: { permission: 'canConfigureSystemConfigs' }
      },
      {
        path: 'navigation-config',
        component: NavigationConfigComponent
      },
      {
        path: 'bm-fancy-config',
        component: BmFancyConfigComponent
      },
      {
        path: 'zero-commission-market',
        component: ZeroCommissionMarket
      },
      {
        path: 'operators',
        component: OperatorsComponent,
        canActivate: [AuthGuard],
        data: { permission: 'canCreateOperator' }
      },
      {
        path: 'add-operator',
        component: AddOperatorComponent,
        canActivate: [AuthGuard],
        data: { permission: 'canCreateOperator' }
      },
      {
        path: 'static-risk',
        component: StaticRiskComponent,
        canActivate: [AuthGuard],
        data: { permission: 'canSetTakeRisk' }
      },
      {
        path: 'static-commission',
        component: StaticCommissionComponent,
        canActivate: [AuthGuard],
        data: { permission: 'canSetCommission' }
      }
    ]
  }

]

