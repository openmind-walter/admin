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
    

    constructor(private apiService: ApiService, private router: Router,  private activatedRoute: ActivatedRoute) {}

    ngOnInit(): void {
      this.fetch(); 
      this.wlID = this.activatedRoute.snapshot.params['ID'];
      this.activatedRoute.queryParamMap.subscribe(p => {
        this.wlName = p.get('name');
      });
      this.fetchWlSports(this.wlID);

    }

      async fetch() {
        let resp = this.apiService.send2ServerRelative(this.sportEP);
        resp.subscribe((data) => {
          if (data.status == 'ok') {
            this.sports = data.result;
          }
        });
      }

      fetchWlSports(id: number) {
         //fetch white label sports if there are already linked
         let resp = this.apiService.send2ServerRelative(`${this.requestEP}/${id}`);
         resp.subscribe((data) => {
           if (data.status == 'ok') {
             this.wlSports = data.result;
             let updatedSports = this.updateSportList(data.result);
             this.sports = updatedSports;
           }
         });
      }

      updateSportList(wlSports: WhiteLabelSport[]) {
        let sports = this.sports.reduce(
          (sprts: SportList[], currentItem1) => {
            let matchingItem = wlSports.find(
              (item) => item.SPORT_ID === currentItem1.SPORT_ID,
            );
            if (matchingItem) {
              sprts.push({ ...currentItem1, IS_ACTIVE: true });
            } else {
              sprts.push({ ...currentItem1, IS_ACTIVE: false });
            }
            return sprts;
          },
          [],
        );
    
        return sports;
      }

      onCheckBoxClick(sportId: string, event: any) {
        let body = {
          WHITE_LABEL_ID: this.wlID,
          SPORT_ID: sportId,
        };
    
        let path = '';
        if (event.checked) {
          path = `${this.requestEP}`;
        } else {
          path = `${this.requestEP}/delete`;
        }
    
        let resp = this.apiService.send2ServerRelative(
          path,
          true,
          body,
        );
        resp.subscribe((data) => {
          if (data.status == 'ok')
             this.fetchWlSports(this.wlID);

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