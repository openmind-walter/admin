import { Component, Input, OnInit } from '@angular/core';
import { MaterialModule } from '../../../../material.module';
import { CommonModule } from '@angular/common';
import { MarketDetail } from '../live-markets.component';
import {
  ApiResponse,
  ApiService,
} from '../../../../../../../shared/src/lib/services/api.service';
import { Router, RouterLink } from '@angular/router';
import { FormControl } from '@angular/forms';
import { ReactiveFormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';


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
    childrens: ChildUser[];
    maxProfit: number;
    maxRisk: number;
    
    constructor(
      private apiService: ApiService,
      private router: Router,
    ) {}
  

    displayedColumns: string[] = ['selection_name', 'child_pnl', 'pnl', 'risk'];

    ngOnInit(): void {
      let u = this.apiService.getUserData();
      this.uData=u;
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

    getChildrens(marketId:string, userId:string) {
      let resp = this.apiService.send2ServerRelative(`${this.requestEP}/child_users/${marketId}/${userId}`);
      resp.subscribe((data) => {
        if (data.status == 'ok') {
           this.childrens = data.result;
        }
      });
    }

    updateDetails(userId: string) {
      this.getMarketDetails(this.marketId, userId);
      this.getChildrens(this.marketId, userId)
    }

    switchTab() {
      if(this.selectedTab.value == 'account') {
        this.getChildrens(this.marketId, this.uData.ID);
        this.getMarketDetails(this.marketId, this.uData.ID);

      } else {
        this.getMarketDetails(this.marketId, this.uData.ID)
      }
      
    }

    formatNumber(value:number) {
      return Number(value).toFixed(2);
    }
}

export interface ChildUser {
  ID:string,
  USERNAME:string
}