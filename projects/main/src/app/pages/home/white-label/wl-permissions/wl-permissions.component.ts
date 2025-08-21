import {AfterViewInit, Component, OnInit} from '@angular/core';
import {MatPaginator} from '@angular/material/paginator';
import {MatSortModule} from '@angular/material/sort';
import {ApiService} from '../../../../../../../shared/src/lib/services/api.service';
import {ActivatedRoute, Router, RouterLink} from '@angular/router';
import {MatCheckboxModule} from '@angular/material/checkbox';
import {MatProgressSpinnerModule} from '@angular/material/progress-spinner';
import {MatCardModule} from '@angular/material/card';
import {MatTableModule} from '@angular/material/table';
import {MatFormFieldModule} from '@angular/material/form-field';
import {ReactiveFormsModule} from '@angular/forms';
import {MatInputModule} from '@angular/material/input';
import {MatButton} from '@angular/material/button';
import {MaterialModule} from '../../../../material.module';
import {MatListModule} from '@angular/material/list';
import { CountryList } from "../../../settings/supported-countries/supported-countries.component";
import {TablerIconsModule} from 'angular-tabler-icons';

@Component({
  selector: 'wl-permissions/:ID',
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
    TablerIconsModule,
    MaterialModule,
    MatListModule,
    RouterLink
  ],
  providers: [ApiService],
  templateUrl: './wl-permissions.component.html',
})
export class WlPermissionsComponent implements  AfterViewInit{

    requestEP = 'white_label/permissions';
    permissionEP = 'permission';
    wlID: number;
    wlName: any;
    userId : any;
    addNew = false;
    wlPermissions:WhiteLabelPermissions[] = [];
    countries:CountryList[]=[];
    data:CountryList[]=[];
    isAllSelected: boolean=false;
    isLoadingResults = true;
    isRateLimitReached = false;
    constructor(private apiService: ApiService, private router: Router,  private activatedRoute: ActivatedRoute) {
      this.wlID = this.activatedRoute.snapshot.params['ID'];
      this.activatedRoute.queryParamMap.subscribe(p => {
        this.wlName = p.get('name');
        this.userId = p.get('userId');
      });

      console.log('userid: ' + this.userId);
    }

    ngAfterViewInit() {
      this.fetch();
     // this.fetchWlCountries(this.wlID);
    }

  onSelectAllChange(event: any): void {
      const isChecked = event.checked;
      this.data.forEach(country => {
        country.IS_ACTIVE = isChecked;
      });
      this.isAllSelected = isChecked;
      const selectedCountryIds = this.data.map(country => country.COUNTRY_CODE);
      const stringRepresentation = `{${selectedCountryIds.join(',')}}`;
      let body = {
        WHITE_LABEL_ID: this.wlID,
        COUNTRY_CODES: stringRepresentation,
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
          this.fetchWlCountries(this.wlID);
        }
        else {
          this.isLoadingResults = false;
          this.isRateLimitReached = true;
        }
      });
    }
      async fetch() {
        this.isLoadingResults = true;
        this.isRateLimitReached = false;

        let resp = this.apiService.send2ServerRelative(`${this.requestEP}/${this.wlID}`);
        resp.subscribe((data) => {
          this.isLoadingResults = false;
          if (data.status == 'ok') {
            this.wlPermissions = data.result;
          } else {
            this.isLoadingResults = false;
            this.isRateLimitReached = true;
          }
        });
      }


      fetchWlCountries(id: number) {
        this.isLoadingResults = true;
        this.isRateLimitReached = false;
         let resp = this.apiService.send2ServerRelative(`${this.requestEP}/${id}`);
         resp.subscribe(async(data) => {
          this.isLoadingResults = false;
           if (data.status == 'ok') {
             this.wlPermissions = data.result;
             await this.updateCountryList();
           }else{
            this.isRateLimitReached = true;
             this.isLoadingResults = false;
          }
         });
      }


  onCheckBoxClick(permissionName: string, event: any) {

    let body = {
      WL_ID: this.wlID,
      USER_ID: this.userId,
      PERMISSION_NAME: permissionName,
      IS_OVERRIDE: false,
    };

    let url = '';
    if (event.checked) {
      url = this.requestEP;
    } else {
      url = `${this.requestEP}/delete`;
    }

    this.isLoadingResults = true;
    this.isRateLimitReached = false;
    let resp = this.apiService.send2ServerRelative(
      url,
      true,
      body,
    );
    resp.subscribe((data) => {
      this.isLoadingResults = false;
      if (data.status == 'ok'){
        this.fetch();
      } else {
        this.isLoadingResults = false;
        this.isRateLimitReached = true;
      }
    });
  }
      async updateCountryList() {
        // const activeCountryIds = new Set(this.wlCountries?.map(item => item.COUNTRY_CODE) || []);
        // this.data=this.countries.map(currentItem1 => ({
        //   ...currentItem1,
        //   IS_ACTIVE: activeCountryIds?.has(currentItem1.COUNTRY_CODE),
        // }));
        // const allSelected = this.data.some((country: any) => country.IS_ACTIVE !== true);
        //
        // this.isAllSelected = !allSelected;
    }

      onCheckBoxClick2(countryCode: string, event: any) {
        const isChecked = event.checked;
        this.isAllSelected = isChecked;
        const country = this.data.find(s => s.COUNTRY_CODE === countryCode);
        this.isAllSelected = isChecked;
        const selectedCountryIds = this.data.filter(country=>country.COUNTRY_CODE===countryCode).map(country => country.COUNTRY_CODE);
        const stringRepresentation = `{${selectedCountryIds.join(',')}}`;
        if (country) {
          country.IS_ACTIVE = isChecked;
        }

        this.isAllSelected = this.data.every(s => s.IS_ACTIVE);
        let body = {
          WHITE_LABEL_ID: this.wlID,
          COUNTRY_CODES: stringRepresentation,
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
            this.fetchWlCountries(this.wlID);
          } else {
            this.isLoadingResults = false;
            this.isRateLimitReached = true;
          }

        });
      }

  convertCamelCase(str: string) {
    const spacedStr = str.replace(/([A-Z])/g, ' $1');
    return spacedStr.charAt(0).toUpperCase() + spacedStr.slice(1);
  }

}

export interface WhiteLabelPermissions {
  PERMISSION_NAME: string,
  IS_MATCHED: boolean
}
