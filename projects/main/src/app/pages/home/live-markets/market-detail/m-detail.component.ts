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
    requestEP = 'reports';
    marketDetails: MarketDetail[] = [];
    selectedTab= new FormControl('selection');
    uData:any;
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


    displayedColumns: string[] = ['selection_name', 'child_pnl', 'pnl', 'risk'];

    ngOnInit(): void {
      this.uData = this.apiService.getUserData();
    }
    getMarketDetails(marketId: string, userId: string) {
      let resp = this.apiService.send2ServerRelative(`${this.requestEP}/live_details/${marketId}/${userId}`);
      resp.subscribe((data) => {
        if (data.status == 'ok') {
          let result = data.result as MarketDetail[];
           this.data = result;
           this.maxProfit= Math.max(...result.map(item => item?.CHILD_PNL));
           this.maxRisk = Math.max(...result.map(item => item.RISK));
        }
      });

    }

    getChildren(marketId:string, userId:string, username: string) {
      let resp = this.apiService.send2ServerRelative(`${this.requestEP}/child_users/${marketId}/${userId}`);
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
      this.getMarketDetails(this.marketId, userId);
      this.getChildren(this.marketId, userId, userName);
      this.showBackArrow = true;
    }

    back() {
      let updatedParent = this.parents.slice(0, (this.parents.findIndex(item => item.ID == this.activeUserId)));
      this.parents = updatedParent;
      let u = updatedParent.pop() as ChildUser;

      this.getMarketDetails(this.marketId, u.ID);
      this.getChildren(this.marketId, u.ID, u.USERNAME)
    }
    switchTab() {
      if(this.selectedTab.value == 'account') {
        this.getChildren(this.marketId, this.uData.ID, this.uData.NAME);
        this.getMarketDetails(this.marketId, this.uData.ID);
      } else {
        this.getMarketDetails(this.marketId, this.uData.ID);
      }
      this.showBackArrow = false;

    }
}

export interface ChildUser {
  ID:string,
  USERNAME:string
}
