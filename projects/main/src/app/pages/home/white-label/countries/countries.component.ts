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
import { FormControl, FormGroup, Validators, FormBuilder, ValidatorFn } from '@angular/forms';
import { ReactiveFormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatButton } from '@angular/material/button';
import { TablerIconsModule } from 'angular-tabler-icons';
import { MaterialModule } from '../../../../material.module';
import {MatListModule} from '@angular/material/list';
import { CountryList } from '../../../settings/supported-countries/countries-table/countries-table.component';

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
    MaterialModule,
    TablerIconsModule,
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
    wlCountries: WhiteLabelCountry[] = [];
    countries: CountryList[]=[];
    countryFG = new FormGroup({
        country_code: new FormControl( ['', [Validators.required]])
    })

    constructor(private apiService: ApiService, private router: Router,  private activatedRoute: ActivatedRoute, private fb: FormBuilder) {}

    ngOnInit(): void {
      this.fetch(); 
      this.wlID = this.activatedRoute.snapshot.params['ID'];
      this.activatedRoute.queryParamMap.subscribe(p => {
        this.wlName = p.get('name');
      });
      this.fetchWlCountries(this.wlID);

    }

      async fetch() {
        let resp = this.apiService.send2ServerRelative(this.countryEP);
        resp.subscribe((data) => {
          if (data.status == 'ok') {
            this.countries = data.result;
          }
        });
      }

      fetchWlCountries(id: number) {
         //fetch white label countries if there are already linked
         let resp = this.apiService.send2ServerRelative(`${this.requestEP}/${id}`);
         resp.subscribe((data) => {
           if (data.status == 'ok') {
             this.wlCountries = data.result;
           }
         });
      }

      setIsNew() {
        this.addNew = true;
      }

      addCountry() {
        if(this.countryFG.valid) {
            let formValues = this.countryFG.value;
            let body = {
                WHITE_LABEL_ID: this.wlID,
                COUNTRY_CODE: formValues.country_code,
            }

            let resp = this.apiService.send2ServerRelative( `${this.requestEP}`, true, body );
            resp.subscribe((data) => {
              if (data.status == 'ok') {
                this.fetchWlCountries(this.wlID);
                this.addNew = false;
              } else {
                //Display error message
              }  
            });  
        }
      }
}

export interface WhiteLabelCountry {
  ID: number,
  WHITE_LABEL_ID: number,
  COUNTRY_CODE: string,
  NAME: string,
  IS_ACTIVE: boolean

}