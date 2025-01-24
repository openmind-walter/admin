import {AfterViewInit, Component, inject, OnInit} from "@angular/core";
import {MatCardModule} from "@angular/material/card";
import {MatProgressSpinnerModule} from "@angular/material/progress-spinner";
import {MatInputModule} from "@angular/material/input";
import {MatButton} from "@angular/material/button";
import {RouterLink} from "@angular/router";
import {ApiService} from "../../../../../../shared/src/lib/services/api.service";
import {MarketOverviewComponent} from "../market-overview/market-overview.component";
import {User} from "../users/users.component";
import {DecimalPipe} from "@angular/common";
import { DetailsComponent } from "./details/details.component";
import {catchError, finalize} from "rxjs/operators";
import {of as observableOf} from "rxjs";

@Component({
  selector: 'dashboard',
  standalone: true,
  imports: [
    MatCardModule,
    MatProgressSpinnerModule,
    MatInputModule,
    MatButton,
    RouterLink,
    MarketOverviewComponent,
    DecimalPipe,
    DetailsComponent,
  ],

  providers: [ApiService],
  templateUrl: './dashboard.component.html',
})
export class DashboardComponent implements OnInit {

  apiService = inject(ApiService);
  userRole = this.apiService.getUserData().ROLE;
  userDetail = { BALANCE: 0, CURRENCY_SYMBOL:''};
  childUsersBalance: Balance = {BALANCE_AGGREGATE: 0, CURRENCY_SYMBOL: ''};
  childUserExposure = { TOTAL_EXPOSURE: 0 } ;
  funds: Fund = {FUNDS_TO_CHILDREN: 0, FUNDS_FROM_CHILDREN: 0, FUNDS_FROM_PARENT: 0, FUNDS_TO_PARENT: 0};
  pls = { NET_BETTING_PL: 0, NET_SPORTS_PL: 0 }
  title ='';
  titleOne ='';
  loading = false;

  ngOnInit() {
    let u = this.apiService.getUserData();
    this.getUserDetail(u.ID);
    this.getChildrenNetBalance();
    this.getChildrenTotalExposure();
    this.getFunds();
    this.getPlSummary();
    this.setTitle(u.ROLE);
  }

  getUserDetail(id:string) {
    let resp = this.apiService.send2ServerRelative(
      `users/get/${id}`
    );
    resp.subscribe((data) => {
      if (data.status == 'ok') {
        this.userDetail = data.result[0];
      }
    });
  }

  getChildrenNetBalance() {
    let resp = this.apiService.send2ServerRelative(
      `users/get_children/balance`
    );
    resp.subscribe((data) => {
      if (data.status == 'ok') {
        this.childUsersBalance = data.result[0];
      }
    });
  }

  getChildrenTotalExposure() {
    let resp = this.apiService.send2ServerRelative(
      `users/get_children/exposure`
    );
    resp.subscribe((data) => {
      if (data.status == 'ok') {
        this.childUserExposure = data.result[0];
      }
    });
  }

  getFunds() {
    let resp = this.apiService.send2ServerRelative(
      `users/summary_report`
    );
    resp.subscribe((data) => {
      if (data.status == 'ok') {
        this.funds = data.result[0];
      }
    });
  }

  getPlSummary() {
    this.loading = true;
   this.apiService.send2ServerRelative(
      `bets/pl_summary_report`
    )
     .pipe(
       finalize(() => {
         this.loading = false; // Ensures loading is false regardless of success or error
       })
     )
    .subscribe({ next: (data) => {
      if (data.status == 'ok') {
        this.pls = data.result[0];
        this.loading = false;
      }
    },
      error:(err) => {
      console.log(err)
      }
    })
  }

  setTitle(role: string) {
    if (role == 'master') {
      this.title = 'SUPER MASTER';
      this.titleOne = 'SUB ACCOUNTS';
    } else if (role == 'super_master') {
      this.title = 'ADMIN';
      this.titleOne = 'MASTERS';
    } else if (role == 'admin') {
      this.title = 'SUPER ADMIN';
      this.titleOne = 'SUPER MASTERS';
    } else if (role == 'super_admin') {
      this.titleOne = 'ADMINS';
    }
  }
}

export interface Balance {
  CURRENCY_SYMBOL: string,
  BALANCE_AGGREGATE: number
}

export interface Fund {
  FUNDS_FROM_PARENT: number,
  FUNDS_FROM_CHILDREN: number,
  FUNDS_TO_PARENT: number,
  FUNDS_TO_CHILDREN: number,

}

export interface Children  {
  id: string,
  name: string,
  role_name: string,
  balance: number,
  risk_exposure: number,
}
