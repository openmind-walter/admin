import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../../../../../shared/src/lib/services/api.service';
import { MaterialModule } from '../../../material.module';
import { CommonModule } from '@angular/common';
import { MatCard, MatCardHeader, MatCardContent, MatCardTitle } from '@angular/material/card';
import { ReactiveFormsModule, FormGroup, FormControl } from '@angular/forms';
import { config } from 'rxjs';


@Component({
  selector: 'app-bm-fancy-config',
  templateUrl: './bm-fancy-config.component.html',
  standalone: true,
  imports: [
    MatCard,
    MatCardHeader,
    MatCardContent,
    MatCardTitle,
    MaterialModule,
    CommonModule,
    ReactiveFormsModule
  ],
  styles: [`
    .form-container {
      width: 50%; 
      max-width:37.5rem;
      margin: 0 auto;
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

  // Declare the form group
  bmFancyConfigForm: FormGroup;
  isLoadingResults: boolean = true;
  bmFancyconfig!: BMFancyConfig;

  constructor(private apiService: ApiService) {
    this.bmFancyConfigForm = new FormGroup({
      minBetSize: new FormControl(''),
      maxBetSize: new FormControl('')
    });
  }

  ngOnInit() {
    this.fetchInitialData();
  }


  fetchInitialData() {
    this.apiService.send2ServerRelative(`bm_fancy_config`, false)
      .subscribe({
        next: data => {
          if (data.status == 'ok' && data.result?.length > 0) {
            const conig = data.result[0] as BMFancyConfig;
            this.bmFancyConfigForm.patchValue({
              minBetSize:  parseFloat(conig.MIN_BET_SIZE),
              maxBetSize:  parseFloat(conig.MAX_BET_SIZE)
            });
            this.bmFancyconfig = conig;
          }
          this.isLoadingResults = false;
        },
        error: (error) => {
          this.isLoadingResults = false;
        }

      })

  }


  onSubmit() {
    if (this.bmFancyConfigForm.valid) {
      const updatedConfig = this.bmFancyConfigForm.value;

      const body = {
        ID: this.bmFancyconfig.ID,
        MAX_BET_SIZE: Number(updatedConfig.maxBetSize),
        MIN_BET_SIZE: Number(updatedConfig.minBetSize)
      };


      this.apiService.send2ServerRelative(`bookmaker_fancy_config/update`, true, body)
        .subscribe((data) => {
          if (data.status == 'ok') {
            console.log('Config updated successfully:', data);

            this.bmFancyConfigForm.reset();
            this.fetchInitialData();
          }
        });

    }
  }
  isFormChanged(): boolean {
    return this.bmFancyConfigForm.dirty && this.bmFancyConfigForm.valid;
  }

  isSaveButtonDisabled(): boolean {
    const minBetSize = this.bmFancyConfigForm.get('minBetSize')?.value;
    const maxBetSize = this.bmFancyConfigForm.get('maxBetSize')?.value;

    return !this.isFormChanged() || this.isLoadingResults ||
      !minBetSize || !maxBetSize || minBetSize > maxBetSize;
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
}
