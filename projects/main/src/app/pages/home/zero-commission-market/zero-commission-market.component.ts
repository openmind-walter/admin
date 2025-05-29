import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardHeader, MatCardContent, MatCardTitle, MatCard } from '@angular/material/card';
import { ReactiveFormsModule, FormGroup, FormControl } from '@angular/forms';
import { MatTab } from '@angular/material/tabs';
import { MatIcon } from '@angular/material/icon';
import { MatTreeModule } from '@angular/material/tree';
import { MaterialModule } from '../../../material.module';
import { ApiService } from '../../../../../../shared/src/lib/services/api.service';
import { MatSlideToggle } from '@angular/material/slide-toggle';


@Component({
  selector: 'zero-commission-market',
  templateUrl: './zero-commission-market.component.html',
  standalone: true,
  imports: [
    MatTab,
    MatCardHeader,
    MatCardContent,
    MatCardTitle,
    MaterialModule,
    CommonModule,
    ReactiveFormsModule,
    MatTreeModule,
    MatIcon,
    MatSlideToggle
  ],
  styles: [`
    .form-container {
      width: 50%; 
      max-width:37.5rem;
      margin: 3rem auto;
    
    }

   
  
  `],
})

export class ZeroCommissionMarket implements OnInit {
  isLoadingResults = false;
  dataSource: any[] = [];
  selectedToggle = new FormControl('bookmaker');

  displayedColumns: string[] = ['domain_name', 'ENABLE_AUTO_BOOKMAKER'];

  whiteLabelIds!: UserWhitelabel[];

  userHiddenMarketIds: string[] = [];

  constructor(private apiService: ApiService) { }

  ngOnInit() {

    this.fetchInitialData();


  }



  fetchInitialData() {
    this.isLoadingResults = true;
    let user = this.apiService.getUserData();
    this.apiService.send2ServerRelative(`white_label_user/${user.ID}`, false)
      .subscribe({
        next: data => {
          if (data.status == 'ok') {
            if (data?.result?.length > 0) {
              const wls = data?.result as UserWhitelabel[]
              this.whiteLabelIds = wls.filter(wl => wl.IS_ACTIVE)


            }
            this.isLoadingResults = false;

          }
        },
        error: (error) => { }
      });


  }


  enableDisbleWL(ID: number, $event: any) {
    this.isLoadingResults = true;
    let body = {
      ID,
      IS_ENABLED: $event.checked ? true : false
    };
    this.apiService.send2ServerRelative(`wl-auto_bm/enable_disable`, true, body)
      .subscribe(
        {
          next: async (data: any) => {
            if (data.status == 'ok')
              await this.fetchInitialData()
          },
          error: () => {
            this.isLoadingResults = false;
          }
        }

      );
  }



}


interface UserWhitelabel {
  ID: number,
  DOMAIN_NAME: string,
  IS_ACTIVE: boolean,
  ENABLE_AUTO_BOOKMAKER: boolean
}




















