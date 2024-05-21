import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { CountriesTableComponent } from './countries-table/countries-table.component';
@Component({
    selector: 'app-supported-countries',
    standalone: true,
    imports:[CommonModule, CountriesTableComponent],
    template: `<countries-table />`,
  })
export class SupportedCountriesComponent {
    
}