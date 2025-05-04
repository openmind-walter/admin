import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../../../../../shared/src/lib/services/api.service';
import { MaterialModule } from '../../../material.module';
import { CommonModule } from '@angular/common';
import {  MatCardHeader, MatCardContent, MatCardTitle } from '@angular/material/card';
import { ReactiveFormsModule, FormGroup, FormControl } from '@angular/forms';
import { MatTab } from '@angular/material/tabs';
import { BmFancyNavigationComponent } from './bm-fancy-navagation/bm-fancy-navagation.component';


@Component({
  selector: 'app-bm-fancy-config',
  templateUrl: './bm-fancy-config.component.html',
  standalone: true,
  imports: [
    MatTab,
    MatCardHeader,
    MatCardContent,
    MatCardTitle,
    MaterialModule,
    CommonModule,
    ReactiveFormsModule,
    BmFancyNavigationComponent
  ],
  styles: [`
    .form-container {
      width: 50%; 
      max-width:37.5rem;
      margin: 3rem auto;
    
    }



    mat-form-field {
      width: 100%;
      margin-bottom: 20px;
    }
    button {
      width: 100%;
      margin-top: 10px;
    }
    .form-group {
      margin-bottom: 15px;
    }
    .mat-raised-button {
      background-color: #3f51b5;
      color: white;
    }
    .mat-raised-button:disabled {
      background-color: #b0bec5;
    }
  `],
})

export class BmFancyConfigComponent implements OnInit {


  SBbmFancyConfigForm: FormGroup;
  autoBmConfigForm: FormGroup;

  isLoadingResults: boolean = true;
  bmFancyconfig!: BMFancyConfig;
  whiteLabelId!: string

  constructor(private apiService: ApiService) {
    this.SBbmFancyConfigForm = new FormGroup({
      id: new FormControl(''),
      minBetSize: new FormControl(''),
      maxBetSize: new FormControl('')
    });

    this.autoBmConfigForm = new FormGroup({
      id: new FormControl(''),
      minBetSize: new FormControl(''),
      maxBetSize: new FormControl('')
    });
  }

  ngOnInit() {
    this.fetchInitialData();
  }


  fetchInitialData() {
    let user = this.apiService.getUserData();



    this.apiService.send2ServerRelative(`white_label_user/${user.ID}`, false)
      .subscribe({
        next: data => {
          if (data.status == 'ok') {
            if (data.result?.length > 0)
              this.whiteLabelId = data.result[0]?.ID;
            this.apiService.send2ServerRelative(`bm_fancy_config`, false)
              .subscribe({
                next: data => {
                  if (data.status == 'ok' && data.result?.length > 0) {
                    const configs = data.result as BMFancyConfig[];

                    let config = (this.whiteLabelId ? configs.find(con => con.WHITE_LABEL_ID == this.whiteLabelId) :
                      configs.find(con => !con.WHITE_LABEL_ID
                        || con?.WHITE_LABEL_ID == "0"
                      )

                    ) || configs[0];

                    this.SBbmFancyConfigForm.patchValue({
                      id: config.ID,
                      minBetSize: parseFloat(config.MIN_BET_SIZE),
                      maxBetSize: parseFloat(config.MAX_BET_SIZE)
                    });


                    this.bmFancyconfig = { ...config };
                  }
                  this.isLoadingResults = false;
                },
                error: (error) => {
                  this.isLoadingResults = false;
                }
              });

            this.apiService.send2ServerRelative(`bookmaker_fancy_config/auto_bm`, false)
              .subscribe({
                next: data => {
                  if (data.status == 'ok' && data.result?.length > 0) {
                    const configs = data.result as BMFancyConfig[];

                    let config = this.whiteLabelId ? configs.find(con => con.WHITE_LABEL_ID == this.whiteLabelId) || configs[0] : configs[0];
                    this.autoBmConfigForm.patchValue({
                      id: config.ID,
                      minBetSize: parseFloat(config.MIN_BET_SIZE),
                      maxBetSize: parseFloat(config.MAX_BET_SIZE)
                    });
                  }
                  this.isLoadingResults = false;
                },
                error: (error) => {
                  this.isLoadingResults = false;
                }
              });
          } else {
            this.isLoadingResults = false;
          }
        },
        error: (error) => {
          this.isLoadingResults = false;
        }
      });


  }


  onSubmit(type: string) {
    if (this.SBbmFancyConfigForm.valid) {
      const updatedConfig = type == ConfigType.SB ? this.SBbmFancyConfigForm.value : this.autoBmConfigForm.value;

      const body = !this.whiteLabelId ? {
        ID: updatedConfig.id,
        MAX_BET_SIZE: Number(updatedConfig.maxBetSize),
        MIN_BET_SIZE: Number(updatedConfig.minBetSize)
      } :
        {
          WHITE_LABEL_ID: this.whiteLabelId,
          MAX_BET_SIZE: Number(updatedConfig.maxBetSize),
          MIN_BET_SIZE: Number(updatedConfig.minBetSize),
          TYPE: type
        }


      const url = !this.whiteLabelId ? 'bookmaker_fancy_config/update' : 'upsert_wl_bm_fancy_config';

      this.apiService.send2ServerRelative(url, true, body)
        .subscribe((data) => {
          if (data.status == 'ok') {
            console.log('Config updated successfully:', data);
            if (type == ConfigType.SB)
              this.SBbmFancyConfigForm.reset();
            else this.autoBmConfigForm.reset();
            this.fetchInitialData();
          }
        });



    }
  }
  isFormChanged(): boolean {
    return this.SBbmFancyConfigForm.dirty && this.SBbmFancyConfigForm.valid;
  }

  isSaveButtonDisabled(): boolean {
    const minBetSize = this.SBbmFancyConfigForm.get('minBetSize')?.value;
    const maxBetSize = this.SBbmFancyConfigForm.get('maxBetSize')?.value;

    return !this.isFormChanged() || this.isLoadingResults ||
      !minBetSize || !maxBetSize || minBetSize > maxBetSize;
  }


  isSaveAutoBmBtnDisabled(): boolean {
    return !(this.autoBmConfigForm.dirty && this.autoBmConfigForm.valid) || this.isLoadingResults;
  }

  get formattedMaxBetSize(): string {
    const maxBetSize = Number(this.bmFancyconfig.MAX_BET_SIZE);
    return maxBetSize % 1 === 0 ? maxBetSize.toString() : maxBetSize.toFixed(2);
  }

}

interface BMFancyConfig {
  ID: number;
  MAX_BET_SIZE: string;
  MIN_BET_SIZE: string;
  WHITE_LABEL_ID: string;
}
enum ConfigType {
  AUTO_BM = 'AUTO_BM',
  SB = 'SB'
}
