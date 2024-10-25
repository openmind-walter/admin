import { Component, ViewChild, AfterViewInit, OnInit } from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { ApiService, ApiResponse } from '../../../../../../../shared/src/lib/services/api.service';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { ReactiveFormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatButton } from '@angular/material/button';
import { TablerIconsModule } from 'angular-tabler-icons';
import { MaterialModule } from '../../../../material.module';
import {MatListModule} from '@angular/material/list';
import { SportList } from '../../../settings/supported-sports/sports-table/sports-table.component';

@Component({
  selector: 'sports/:ID',
  standalone: true,
  imports: [
    MatCardModule,
    MatProgressSpinnerModule,
    MatCheckboxModule,
    MatPaginator,
    MatSortModule,
    MatTableModule,
    MatFormFieldModule,
    ReactiveFormsModule,
    MatInputModule,
    MatButton,
    MaterialModule,
    TablerIconsModule,
    MatListModule,
    RouterLink
  ],
  providers: [ApiService],
  templateUrl: './sports.component.html',
})
export class SportsComponent implements OnInit{

    requestEP = 'white_label/sports';
    sportEP = 'sports';
    wlID: number;
    wlName: any;
    addNew = false;
    wlSports: WhiteLabelSport[] = [];
    sports: SportList[]=[];
    data: SportList[]=[];
    isAllSelected: boolean=false;
    isLoadingResults = true;
    isRateLimitReached = false;
    constructor(private apiService: ApiService, private router: Router,  private activatedRoute: ActivatedRoute) {}
    ngOnInit(): void {
      this.fetch(); 
      this.wlID = this.activatedRoute.snapshot.params['ID'];
      this.activatedRoute.queryParamMap.subscribe(p => {
        this.wlName = p.get('name');
      });
      this.fetchWlSports(this.wlID);

    }
    onSelectAllChange(event: any): void {
      const isChecked = event.checked; 
      this.data.forEach(sport => {
        sport.IS_ACTIVE = isChecked;
      });
      this.isAllSelected = isChecked;
      const selectedSportIds = this.data.map(sport => sport.SPORT_ID);
      const stringRepresentation = `{${selectedSportIds.join(',')}}`;
      let body = {
        WHITE_LABEL_ID: this.wlID,
        SPORT_IDS: stringRepresentation,
      };
  
      let path = '';
      if (event.checked) {
        path = `${this.requestEP}`;
      } else {
        path = `${this.requestEP}/delete`;
      }
      this.isLoadingResults = true;
      this.isRateLimitReached = false;
      let resp = this.apiService.send2ServerRelative(
        path,
        true,
        body,
      );
      resp.subscribe((data) => {
        if (data.status == 'ok'){
          this.fetchWlSports(this.wlID);
        }   else if (data.status === 'rate_limit_reached') {
          this.isRateLimitReached = true;
        }
           
      },(error) => {
        this.isLoadingResults = false;
        this.isRateLimitReached = true; 
      });
      
    }

      async fetch() {
        this.isLoadingResults = true; 
        this.isRateLimitReached = false;
        let resp = this.apiService.send2ServerRelative(this.sportEP);
        resp.subscribe((data) => {
          if (data.status == 'ok') {
            this.sports = data.result;
          } else if (data.status === 'rate_limit_reached') {
            this.isRateLimitReached = true;
          }
        },(error) => {
          this.isLoadingResults = false;
          this.isRateLimitReached = true;
        });
      }

      fetchWlSports(id: number) {
        this.isLoadingResults = true;
        this.isRateLimitReached = false;
         let resp = this.apiService.send2ServerRelative(`${this.requestEP}/${id}`);
         resp.subscribe(async(data) => {
          this.isLoadingResults = false;
           if (data.status == 'ok') {
             this.wlSports = data.result;
             await this.updateSportList();
           }else if (data.status === 'rate_limit_reached') {
            this.isRateLimitReached = true;
          }
         },(error) => {
          this.isLoadingResults = false;
          this.isRateLimitReached = true; 
        });
      }

      async updateSportList() {
        const activeSportIds = new Set(this.wlSports.map(item => item.SPORT_ID)) || [];
        const mapedSports = this.sports.map(currentItem1 => ({
          ...currentItem1,
          IS_ACTIVE: activeSportIds?.has(currentItem1.SPORT_ID),
        }));
      
        this.data=mapedSports;
        const allSelected = this.data.some((sport: any) => sport.IS_ACTIVE !== true);
            
        if(!allSelected){
          this.isAllSelected=true
        }else{
          this.isAllSelected =false
        }
      }

      onCheckBoxClick(sportId: string, event: any) {
        const isChecked = event.checked;
        this.isAllSelected = isChecked;
     
        const sport = this.data.find(s => s.SPORT_ID === sportId);
       
        this.isAllSelected = isChecked;
        const selectedSportIds = this.data.filter(sport=>sport.SPORT_ID===sportId).map(sport => sport.SPORT_ID);
        const stringRepresentation = `{${selectedSportIds.join(',')}}`;
       
        if (sport) {
          sport.IS_ACTIVE = isChecked;
        }

        this.isAllSelected = this.data.every(s => s.IS_ACTIVE);
        let body = {
          WHITE_LABEL_ID: this.wlID,
          SPORT_IDS: stringRepresentation,
        };
    
        let path = '';
        if (event.checked) {
          path = `${this.requestEP}`;
        } else {
          path = `${this.requestEP}/delete`;
        }
        this.isLoadingResults = true;
        this.isRateLimitReached = false;
        let resp = this.apiService.send2ServerRelative(
          path,
          true,
          body,
        );
        resp.subscribe((data) => {
          this.isLoadingResults = false;
          if (data.status == 'ok'){
            this.fetchWlSports(this.wlID);
          }else if (data.status === 'rate_limit_reached') {
            this.isRateLimitReached = true;
          }
        },(error) => {
          this.isLoadingResults = false;
          this.isRateLimitReached = true; 
        });
      }
}

export interface WhiteLabelSport {
  ID: number,
  WHITE_LABEL_ID: number,
  SPORT_ID: string,
  NAME: string,
  IS_ACTIVE: boolean

}