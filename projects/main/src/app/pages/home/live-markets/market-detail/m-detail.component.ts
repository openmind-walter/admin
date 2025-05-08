import {Component, inject, Input, OnDestroy, OnInit} from '@angular/core';
import { MaterialModule } from '../../../../material.module';
import { CommonModule } from '@angular/common';
import { Market, MarketDetail } from '../live-markets.component';
import { ApiService, } from '../../../../../../../shared/src/lib/services/api.service';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import {BehaviorSubject, combineLatest, forkJoin, interval, Subscription} from "rxjs";
import { filter, startWith, switchMap, tap } from "rxjs/operators";
import { REPEAT_INTERVAL } from "../../../../../../../shared/src/lib/constants/live-pnl.constant";
import { RoleList } from '../../../settings/roles/roles.component';
import {LineMarketPnlComponent} from "../line-market-pnl/line-market-pnl.component";
import {MatDialog} from "@angular/material/dialog";

@Component({
  selector: 'm-detail',
  standalone: true,
  imports: [
    MaterialModule,
    CommonModule,
    ReactiveFormsModule,
    MatInputModule],
  templateUrl: './m-detail.component.html',
  styles: [`

  .row-data{
    font-weight: bold;
    border-bottom:.1rem solid #5ac2bc !important;
  }

  .select-toggle{
    background-color: #5ac2bc !important;
    color: white;
  }


    `]
})
export class MDetailComponent implements OnInit, OnDestroy {
  subscriptions$ = new Subscription()
  @Input({ required: true }) selectedElement: Market
  data: MarketDetail[];
  bets: Bet[];
  dynamicData: any[];
  requestEP = 'reports';
  selectedTab = new FormControl('selection');
  uData: any;
  selectedUserId = new BehaviorSubject<string>('');
  selectedUserName = new BehaviorSubject<string>('');
  children: ChildUser[];
  activeUserId: string;
  activeUserName: string;
  parents: ChildUser[] = [];
  showBackArrow = false;
  displayedColumns: string[] = ['selection_name', 'child_pnl', 'risk'];
  readonly dialog = inject(MatDialog);

  constructor(
    private apiService: ApiService,
  ) {
  }

  ngOnInit(): void {
    this.uData = this.apiService.getUserData();
    this.selectedUserId.next(localStorage.getItem('userId') ? localStorage.getItem('userId') : this.uData.ID);
    this.selectedUserName.next(localStorage.getItem('userName') ? localStorage.getItem('userName') : this.uData.NAME);
    this.subscribeToTableData()
  }

  ngOnDestroy() {
    this.subscriptions$.unsubscribe()
  }

  resetSelectedUser(): void {
    this.selectedUserId.next(this.uData.ID);

  }
  subscribeToTableData() {
    // For getting market detail
    this.subscriptions$.add(
      combineLatest([this.selectedUserId, interval(REPEAT_INTERVAL),])
        .pipe(
          startWith([this.selectedUserId.getValue(), null]),
          filter(([selectedUserId]) => Boolean(selectedUserId)),
          switchMap(([selectedUserId]) => {
            return forkJoin([
              this.getMarketDetails(selectedUserId!),
              this.getBetDetails(selectedUserId!)
            ]);
          })
        ).subscribe()
    )

    // For getting children
    this.subscriptions$.add(
      combineLatest([this.selectedTab.valueChanges, this.selectedUserId, this.selectedUserName, interval(REPEAT_INTERVAL)])
        .pipe(
          startWith([this.selectedTab.value, this.selectedUserId.getValue(), this.selectedUserName.getValue()]),
          filter(([selectedTab, selectedUserId, selectedUsername]) => selectedTab === 'account' && Boolean(selectedUserId) && Boolean(selectedUsername)),
          switchMap(([, selectedUserId, selectedUsername]) => this.getChildren(selectedUserId!, selectedUsername!)),
        )
        .subscribe()
    );
  }

  getMarketDetails(userId: string) {
    const body = {
      MARKET_ID: this.selectedElement.MARKET_ID,
      SELECTION_ID: this.selectedElement.SELECTION_ID,
      BETTING_TYPE: this.selectedElement.BETTING_TYPE,
      PROVIDER: this.selectedElement.PROVIDER,
      PROVIDER_ID: this.selectedElement.PROVIDER_ID,
      USER_ID: userId
    }
    return this.apiService.send2ServerRelative(`${this.requestEP}/live_details`, true, body)
      .pipe(
        tap((data) => {
          if (data.status == 'ok') {
            this.data = data.result as MarketDetail[];
            this.updateDynamicColumnsAndData();
          }
        }),
      )

  }

  getBetDetails(userId: string) {
    const body = {
      MARKET_ID: this.selectedElement.MARKET_ID,
      SELECTION_ID: this.selectedElement.SELECTION_ID,
      USER_ID: userId
    }
    return this.apiService.send2ServerRelative(`${this.requestEP}/live_bet_details`, true, body)
      .pipe(
        tap((data) => {
          if (data.status == 'ok') {
            this.bets = data.result as Bet[];
          }
        }),
      )

  }

  getChildren(userId: string, username: string) {
    let body = {
      MARKET_ID: this.selectedElement.MARKET_ID,
      SELECTION_ID: this.selectedElement.SELECTION_ID,
      BETTING_TYPE: this.selectedElement.BETTING_TYPE,
      PROVIDER: this.selectedElement.PROVIDER,
      PROVIDER_ID: this.selectedElement.PROVIDER_ID,
      USER_ID: userId
    }

    return this.apiService.send2ServerRelative(`${this.requestEP}/live_markets/child_users`, true, body)
      .pipe(
        tap((data) => {
          if (data.status == 'ok') {
            this.children = data.result;
            this.activeUserId = userId;
            this.activeUserName = username;
            let parent = { ID: userId, USERNAME: username } as ChildUser;
            this.parents = [...this.parents, parent];
          }
        })
      )
  }

  updateDetails(userId: string, userName: string) {
    // this.getMarketDetails(userId);
    // this.getChildren(userId, userName);


    // if(role== 'sub_account' ) t
    this.selectedUserId.next(userId)
    this.selectedUserName.next(userName)
    this.showBackArrow = true;
  }

  back() {
    let updatedParent = this.parents.slice(0, (this.parents.findIndex(item => item.ID == this.activeUserId)));
    this.parents = updatedParent;
    let u = updatedParent.pop() as ChildUser;

    if (u) {
      this.selectedUserId.next(u.ID)
      this.selectedUserName.next(u.USERNAME)
    }
  }

  updateDynamicColumnsAndData() {
    if (this.data && this.data.length > 0) {
      const keys = Object.keys(this.data[0]).map(key =>
        key === 'CHILD_PNL' ? 'Sub Account Profit / Loss' : key // Rename CHILD_PNL
      );
      this.displayedColumns = ['Type', ...this.data.map(item => item.SELECTION_NAME)];
      this.dynamicData = keys
        .filter(key => key !== 'SELECTION_NAME') // Exclude 'SELECTION_NAME' from rows
        .map(key => {
          const row: { [key: string]: any } = { Type: key };
          this.data.forEach(item => {
            const originalKey = key === 'Sub Account Profit / Loss' ? 'CHILD_PNL' : key; // Map back to original key
            row[item.SELECTION_NAME] = (item as { [key: string]: any })[originalKey];
          });
          return row;
        });
    }
  }
  isNumber(value: any): boolean {
    return !isNaN(value) && value !== null;
  }

  showLinePnl(selectedMarket: Market) {
    this.dialog.open(LineMarketPnlComponent, {
      data: {
        selectionId: selectedMarket.SELECTION_ID,
        bets: this.bets
      },
      width: "25%",
    });
  }

}

export interface ChildUser {
  ID: string,
  USERNAME: string,
  MAX_PROFIT: number,
  MAX_RISK: number,
  ROLE: string,
}

export interface Bet {
  SIDE: 'BACK' | 'LAY';
  SELECTION_ID: string;
  MARKET_ID?: string;
  PRICE_MATCHED: number;
  SIZE: number | string;
  F_ODDS?: number | string;
  USERNAME: string;
  WALLET_ID: number;
}
