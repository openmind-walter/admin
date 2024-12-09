import { Component, ViewChild, AfterViewInit, OnInit } from '@angular/core';
import { ApiService, ApiResponse } from '../../../../../../shared/src/lib/services/api.service';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { FormControl, FormGroup, Validators, FormBuilder, ValidatorFn } from '@angular/forms';
import { ReactiveFormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatButton } from '@angular/material/button';
import { TablerIconsModule } from 'angular-tabler-icons';
import { MaterialModule } from '../../../material.module';

@Component({
  selector: 'feature-flags',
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
    RouterLink
  ],
  providers: [ApiService],
  templateUrl: './feature-flag.component.html',
})
export class FeatureFlagComponent implements AfterViewInit{

  requestEP = 'feature-flag';
  data: FeatureFlag[] = [];
  isLoadingResults = true;
  isRateLimitReached = false;
  isAllSelected=false;
  addNew = false;
  name= new FormControl('', Validators.required);

  constructor(private apiService: ApiService, private router: Router,  private activatedRoute: ActivatedRoute, private fb: FormBuilder) {}

  ngAfterViewInit(): void {
    this.fetchFlags();
  }

  fetchFlags() {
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

  showAdd() {
    this.addNew = true;
  }

  addFlag() {
    let body = {
      NAME: this.name.value,
    };
    let resp = this.apiService.send2ServerRelative(
      this.requestEP,
      true,
      body
    );
    resp.subscribe((data) => {
      if (data.status == 'ok')
        this.fetchFlags();
      this.addNew = false;
    });
  }

  deleteFlag(name:string) {
    let body = {
      NAME: name,
    };
    let resp = this.apiService.send2ServerRelative(
      `${this.requestEP}/delete`,
      true,
      body
    );
    resp.subscribe((data) => {
      if (data.status == 'ok')
        this.fetchFlags();
        this.addNew = false;
    });
  }



  onCheckBoxClick(flagName: string, active: boolean) {
    let body = {
      IS_ENABLED: !active,
      NAME: flagName,
    };
    let resp = this.apiService.send2ServerRelative(
      this.requestEP + '/enable_disable',
      true,
      body
    );
    resp.subscribe((data) => {
      if (data.status == 'ok')
        this.fetchFlags();
      this.addNew = false;
    });
  }

  cancel() {
    this.addNew = false;
    this.router.navigate(['home/feature-flag']);
  }
}

export interface FeatureFlag {
  NAME: string,
  IS_ENABLED: boolean

}

