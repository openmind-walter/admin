import { Component, Input, OnInit } from '@angular/core';
import { MaterialModule } from '../../../../material.module';
import { CommonModule } from '@angular/common';
import {ResettlementDetail} from "../resettlement.component";


@Component({
  selector: 'resettlement-detail',
  standalone: true,
  imports:[ MaterialModule, CommonModule],
  templateUrl: './resettlement-detail.component.html',
})
export class ResettlementDetailComponent {

  @Input() data: ResettlementDetail[];

  displayedColumns: string[] = ['bet_id', 'username','wallet_id', 'market_id', 'selection_id', 'side', 'size', 'result'];

  constructor() {}
}
