import { Component, ViewChild, AfterViewInit, OnInit } from '@angular/core';
import { ApiService, ApiResponse } from '../../../../../../../shared/src/lib/services/api.service';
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
import { MaterialModule } from '../../../../material.module';

@Component({
  selector: 'book-maker/:ID',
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
  templateUrl: './book-maker.component.html',
})
export class BookMakerComponent implements AfterViewInit{

  requestEP = 'wl-bookmaker';
  wlID: number;
  wlName: any;
  wlAdmin: any;
  data: WhiteLabelBM[] = [];
  isLoadingResults = true;
  isRateLimitReached = false;
  isAllSelected=false;
  addNew = false;
  bmId= new FormControl('', Validators.required);

  constructor(private apiService: ApiService, private router: Router,  private activatedRoute: ActivatedRoute, private fb: FormBuilder) {
    this.wlID = Number(this.activatedRoute.snapshot.params['ID']);
    this.activatedRoute.queryParamMap.subscribe(p => {
      this.wlName = p.get('name');
      this.wlAdmin = p.get('user_id');
    });
  }

  ngAfterViewInit(): void {
    this.fetchWlBM(this.wlID);
  }

  fetchWlBM(id: number) {
    this.isLoadingResults = true;
    this.isRateLimitReached = false;
    this.apiService.send2ServerRelative(`${this.requestEP}/${id}`)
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

  addBM() {
    let body = {
      WHITE_LABEL_ID: this.wlID,
      BOOKMAKER_ID: this.bmId.value,
    };
    let resp = this.apiService.send2ServerRelative(
      this.requestEP,
      true,
      body
    );
    resp.subscribe((data) => {
      if (data.status == 'ok')
        this.fetchWlBM(this.wlID);
      this.addNew = false;
    });
  }

  deleteBM(bmId: string) {
    let body = {
      WHITE_LABEL_ID: this.wlID,
      BOOKMAKER_ID: bmId,
    };
    let resp = this.apiService.send2ServerRelative(
      `${this.requestEP}/delete`,
      true,
      body
    );
    resp.subscribe((data) => {
      if (data.status == 'ok')
        this.fetchWlBM(this.wlID);
      this.addNew = false;
    });
  }

  onCheckBoxClick(bmId: string, active: boolean) {
    let body = {
      IS_ACTIVE: !active,
      BOOKMAKER_ID: bmId,
      WHITE_LABEL_ID: this.wlID,
    };
    let resp = this.apiService.send2ServerRelative(
      this.requestEP + '/enable_disable',
      true,
      body
    );
    resp.subscribe((data) => {
      if (data.status == 'ok')
        this.fetchWlBM(this.wlID);
        this.addNew = false;
    });
  }

  cancel() {
    this.addNew = false;
    this.router.navigate(['home/book-maker', this.wlID]);
  }
}

export interface WhiteLabelBM {
  BOOKMAKER_ID: string,
  WHITE_LABEL_ID: number,
  IS_ACTIVE: boolean

}

