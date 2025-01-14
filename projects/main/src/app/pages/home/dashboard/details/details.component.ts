import {AfterViewInit, Component, inject, Input, OnInit} from "@angular/core";
import {MatCardModule} from "@angular/material/card";
import {MatProgressSpinnerModule} from "@angular/material/progress-spinner";
import {ApiService} from "../../../../../../../shared/src/lib/services/api.service";
import {DecimalPipe} from "@angular/common";

@Component({
  selector: 'd-details',
  standalone: true,
  imports: [
    MatCardModule,
    MatProgressSpinnerModule,
    DecimalPipe
  ],

  providers: [ApiService],
  templateUrl: './details.component.html',
})
export class DetailsComponent {
  @Input() title: string;
  @Input() currency: string;
  @Input() fund: number;

}
