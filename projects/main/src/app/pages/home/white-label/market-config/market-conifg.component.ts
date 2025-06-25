import { Component, ViewChild, AfterViewInit, OnInit } from '@angular/core';
import { ApiService, ApiResponse } from '../../../../../../../shared/src/lib/services/api.service';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { ReactiveFormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatButton } from '@angular/material/button';
import { TablerIconsModule } from 'angular-tabler-icons';
import { MaterialModule } from '../../../../material.module';
import { CustomSwitchComponent } from '../../../../../../../shared/src/lib/custom-switch/custom-switch.component';

@Component({
  selector: 'book-maker/:ID',
  standalone: true,
  imports: [
    MatCardModule,
    MatProgressSpinnerModule,
    MatCheckboxModule,
    MatFormFieldModule,
    ReactiveFormsModule,
    MatInputModule,
    MatButton,
    MaterialModule,
    TablerIconsModule,
    RouterLink,
    CustomSwitchComponent
  ],
  providers: [ApiService],
  templateUrl: './market-config.component.html',
})
export class MarketConfigComponent implements AfterViewInit {

  requestEP = 'white_label_market_config';
  wlID: number;
  wlName: any;
  wlAdmin: any;
  data: WhiteLabelMarketConfig[] = [];
  isLoadingResults = true;
  isRateLimitReached = false;
  isAllSelected = false;
  addNew = false;
  displayedColumns: string[] = ['DESCRIPTION', 'IS_ACTIVE'];
  constructor(private apiService: ApiService,  private activatedRoute: ActivatedRoute) {
    this.wlID = Number(this.activatedRoute.snapshot.params['ID']);
    this.activatedRoute.queryParamMap.subscribe(p => {
      this.wlName = p.get('name');
      this.wlAdmin = p.get('user_id');
    });
  }

  ngAfterViewInit(): void {
    this.fetchMarketConfig(this.wlID);
  }

  fetchMarketConfig(id: number) {
    this.isLoadingResults = true;
    this.isRateLimitReached = false;
    this.apiService.send2ServerRelative(`${this.requestEP}/${id}`)
      .subscribe({
        next: async (data) => {
          this.isLoadingResults = false;
          if (data.status == 'ok' &&  data.result?.length > 0) {
            this.data = data.result.sort((a: WhiteLabelMarketConfig, b: WhiteLabelMarketConfig) => {
              return a. DESCRIPTION.toLowerCase().localeCompare(b. DESCRIPTION.toLowerCase());
            });;
          } else {
            this.isRateLimitReached = true;
            this.isLoadingResults = false;
          }
        },
        error: (error) => {
          this.isRateLimitReached = true;
          this.isLoadingResults = false;
        }
      });
  }

  showAdd() {
    this.addNew = true;
  }





  enableDisbleWL(row: WhiteLabelMarketConfig) {

    this.isLoadingResults = true;
    let body = {

      WHITE_LABEL_ID: this.wlID,
      NAME: row.NAME,
    };
    const url = this.requestEP + `/${row.IS_ACTIVE ? 'disable' : 'enable'}`
    let resp = this.apiService.send2ServerRelative(url,
      true,
      body
    );
    resp.subscribe((data) => {
      if (data.status == 'ok')
        this.fetchMarketConfig(this.wlID);
      this.addNew = false;
    });
  }

}

export interface WhiteLabelMarketConfig {
  DESCRIPTION: string;
  IS_ACTIVE: boolean;
  NAME: string;
}


