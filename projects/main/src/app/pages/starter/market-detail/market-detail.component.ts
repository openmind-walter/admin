import { Component, Input, OnInit } from '@angular/core';
import { MaterialModule } from '../../../material.module';
import { CommonModule } from '@angular/common';
import { MarketDetail } from '../starter.component';
import { ExportAsModule } from 'ngx-export-as';
import { ExportAsService, ExportAsConfig } from 'ngx-export-as';


@Component({
    selector: 'market-detail',
    standalone: true,
    imports:[ MaterialModule, CommonModule, ExportAsModule],
    templateUrl: './market-detail.component.html',
  })
export class MarketDetailComponent {

    @Input() data: MarketDetail[];  

    exportAsConfig: ExportAsConfig = {
      type: 'xlsx', // the type you want to download
      elementIdOrContent: 'market-detail', // the id of html/table element
    }
    constructor(private exportAsService: ExportAsService) { }

    displayedColumns: string[] = ['selection_name', 'side', 'size', 'stake', 'price_matched', 'result', 'profit'];

    exportTable() {
      this.exportAsService.save(this.exportAsConfig, 'Market details').subscribe(() => {
      // save started
      });
        
    }
}