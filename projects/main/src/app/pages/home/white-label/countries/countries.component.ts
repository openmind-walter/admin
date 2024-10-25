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
import { MaterialModule } from '../../../../material.module';
import {MatListModule} from '@angular/material/list';
import { CountryList } from '../../../settings/supported-countries/countries-table/countries-table.component';
import { TablerIconsModule } from 'angular-tabler-icons';

@Component({
  selector: 'countries/:ID',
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
  templateUrl: './countries.component.html',
})
export class CountriesComponent implements OnInit{

    requestEP = 'white_label/country';
    countryEP = 'country';
    wlID: number;
    wlName: any;
    addNew = false;
    wlCountries:WhiteLabelCountry[] = [];
    countries:CountryList[]=[];
    data:CountryList[]=[];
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
      this.fetchWlCountries(this.wlID);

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
        else if (data.status === 'rate_limit_reached') {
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
        let resp = this.apiService.send2ServerRelative(this.countryEP);
        resp.subscribe((data) => {
          this.isLoadingResults = false;
          if (data.status == 'ok') {
            this.countries = data.result;
          } else if (data.status === 'rate_limit_reached') {
            this.isRateLimitReached = true;
          }
        },(error) => {
          this.isLoadingResults = false;
          this.isRateLimitReached = true;
        });
      }

      fetchWlCountries(id: number) {
        this.isLoadingResults = true;
        this.isRateLimitReached = false;
         let resp = this.apiService.send2ServerRelative(`${this.requestEP}/${id}`);
         resp.subscribe(async(data) => {
          this.isLoadingResults = false;
           if (data.status == 'ok') {
             this.wlCountries = data.result;
             await this.updateCountryList();
           }else if (data.status === 'rate_limit_reached') {
            this.isRateLimitReached = true;
          }
         },(error) => {
          this.isLoadingResults = false;
          this.isRateLimitReached = true; 
        });
      }

      async updateCountryList() {
        const activeCountryIds = new Set(this.wlCountries?.map(item => item.COUNTRY_CODE) || []);
        const mapedCountries = this.countries.map(currentItem1 => ({
          ...currentItem1,
          IS_ACTIVE: activeCountryIds?.has(currentItem1.COUNTRY_CODE),
        }));
        this.data=mapedCountries;
        const allSelected = this.data.some((country: any) => country.IS_ACTIVE !== true);
            
        if(!allSelected){
          this.isAllSelected=true
        }else{
          this.isAllSelected =false
        }
    }

      onCheckBoxClick(countryCode: string, event: any) {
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
          } else if (data.status === 'rate_limit_reached') {
            this.isRateLimitReached = true;
          }

        },(error) => {
          this.isLoadingResults = false;
          this.isRateLimitReached = true; 
        });
      }
    
}

export interface WhiteLabelCountry {
  ID: number,
  WHITE_LABEL_ID: number,
  COUNTRY_CODE: string,
  NAME: string,
  IS_ACTIVE: boolean
}