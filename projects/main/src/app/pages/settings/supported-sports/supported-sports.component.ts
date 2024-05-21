
import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { SportsTableComponent } from './sports-table/sports-table.component';
@Component({
    selector: 'app-supported-sports',
    standalone: true,
    imports:[CommonModule, SportsTableComponent],
    template: `<sports-table />`,
  })
export class SupportedSportsComponent {

}