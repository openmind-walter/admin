import {Component, Input, OnInit} from '@angular/core';
import {MaterialModule} from '../../../../material.module';
import {CommonModule} from '@angular/common';
import {MarketDetail} from '../live-markets.component';
import {ApiService,} from '../../../../../../../shared/src/lib/services/api.service';
import {Router} from '@angular/router';
import {FormControl, ReactiveFormsModule} from '@angular/forms';
import {MatInputModule} from '@angular/material/input';


@Component({
    selector: 'm-detail',
    standalone: true,
    imports:[
      MaterialModule,
      CommonModule,
      ReactiveFormsModule,
      MatInputModule],
    templateUrl: './m-detail.component.html',
  })
export class MDetailComponent implements OnInit{

    @Input() data: MarketDetail[];
    @Input() marketId:string;
    @Input() selectionId:any;
    requestEP = 'reports';
    marketDetails: MarketDetail[] = [];
    selectedTab= new FormControl('selection');
    uData:any;
    selectedUserId:string;
    selectedUserName:string;
    children: ChildUser[];
    maxProfit: number;
    maxRisk: number;
    activeUserId:string;
    activeUserName:string;
    parents: ChildUser[] = [];
    showBackArrow = false;
    constructor(
      private apiService: ApiService,
      private router: Router,
    ) {}


    displayedColumns: string[] = ['selection_name', 'child_pnl', 'risk'];

    ngOnInit(): void {
      this.uData = this.apiService.getUserData();
      this.selectedUserId = localStorage.getItem('userId') ? localStorage.getItem('userId') : this.uData.ID;
      this.selectedUserName = localStorage.getItem('userName') ? localStorage.getItem('userName') : this.uData.NAME;
    }
    getMarketDetails(userId: string) {
      let body = {
        MARKET_ID: this.marketId,
        SELECTION_ID: this.selectionId,
        USER_ID: userId
      }

      let resp = this.apiService.send2ServerRelative(`${this.requestEP}/live_details`, true, body);
      resp.subscribe((data) => {
        if (data.status == 'ok') {
          this.data = data.result as MarketDetail[];
        }
      });

    }


    getChildren(userId:string, username: string) {

      let body = {
        MARKET_ID: this.marketId,
        SELECTION_ID: this.selectionId,
        USER_ID: userId
      }
      let resp = this.apiService.send2ServerRelative(`${this.requestEP}/live_markets/child_users`, true, body);
      resp.subscribe((data) => {
        if (data.status == 'ok') {
           this.children = data.result;
           this.activeUserId= userId;
           this.activeUserName= username;
           let parent = {ID: userId, USERNAME: username} as ChildUser;
           this.parents = [...this.parents, parent];
        }
      });
    }

    updateDetails(userId: string, userName:string) {
      this.getMarketDetails(userId);
      this.getChildren(userId, userName);
      this.showBackArrow = true;
    }

    back() {
      let updatedParent = this.parents.slice(0, (this.parents.findIndex(item => item.ID == this.activeUserId)));
      this.parents = updatedParent;
      let u = updatedParent.pop() as ChildUser;

      this.getMarketDetails(u.ID);
      this.getChildren( u.ID, u.USERNAME)
    }
    switchTab() {
      if(this.selectedTab.value == 'account') {
        this.getChildren(this.selectedUserId, this.selectedUserName);
        this.getMarketDetails(this.selectedUserId);
      } else {
        this.getMarketDetails(this.selectedUserId);
      }
      this.showBackArrow = false;

    }
}

export interface ChildUser {
  ID:string,
  USERNAME:string,
  MAX_PROFIT: number,
  MAX_RISK: number,
}
