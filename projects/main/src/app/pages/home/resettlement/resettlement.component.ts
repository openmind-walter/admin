import { Component, ViewChild, AfterViewInit, OnInit } from '@angular/core';
import { ApiService, ApiResponse } from '../../../../../../shared/src/lib/services/api.service';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { ReactiveFormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatButton } from '@angular/material/button';
import { TablerIconsModule } from 'angular-tabler-icons';
import { MaterialModule } from '../../../material.module';
import {DatePipe} from "@angular/common";

@Component({
  selector: 'resettlement',
  standalone: true,
  imports: [
    MatCardModule,
    MatProgressSpinnerModule,
    MatCheckboxModule,
    MatFormFieldModule,
    ReactiveFormsModule,
    MatInputModule,
    MatButton,
    MaterialModule,
    TablerIconsModule,
    RouterLink,
    DatePipe
  ],
  providers: [ApiService],
  templateUrl: './resettlement.component.html',
})
export class ResettlementComponent implements AfterViewInit{

  requestEP = 'resettlement';
  data: Resettlement[] = [];
  displayedColumns: string[] = ['bf_placebet_id', 'result', 'new_result','processed', 'updated_on'];
  isLoadingResults = true;
  isRateLimitReached = false;


  constructor(private apiService: ApiService, private router: Router,  private activatedRoute: ActivatedRoute) {}

  ngAfterViewInit(): void {
    this.fetchResettlements();
  }

  fetchResettlements() {
    this.isLoadingResults = true;
    this.isRateLimitReached = false;
    this.apiService.send2ServerRelative(`${this.requestEP}`)
      .subscribe({ next: async (data) => {
          this.isLoadingResults = false;
          if (data.status == 'ok') {
            this.data = data.result;
          }else{
            this.isRateLimitReached = true;
            this.isLoadingResults = false;
          }
        },
        error: (error) => {
          this.isRateLimitReached = true;
          this.isLoadingResults = false;
        }
      });
  }
}

export interface Resettlement {
  ID: number,
  BF_PLACEBET_ID: number,
  RESULT: string,
  NEW_RESULT: string,
  PROCESSED: boolean,
  CREATED_ON: string,
  UPDATED_ON: string
}

