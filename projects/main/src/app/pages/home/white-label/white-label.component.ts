import { Component, AfterViewInit, OnInit } from '@angular/core';
import {
  animate,
  state,
  style,
  transition,
  trigger,
} from '@angular/animations';
import { MaterialModule } from '../../../material.module';
import { CommonModule } from '@angular/common';
import { merge, Observable, of as observableOf } from 'rxjs';
import { catchError, map, startWith, switchMap } from 'rxjs/operators';
import { Router, RouterLink } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { FormControl, FormGroup, FormBuilder, Validators, AbstractControl, ValidatorFn } from '@angular/forms';
import { ReactiveFormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatButton } from '@angular/material/button';
import { User } from '../users/users.component';
import { ApiService, ApiResponse } from '../../../../../../shared/src/lib/services/api.service';

@Component({
  selector: 'white-label',
  standalone: true,
  imports:[MaterialModule, CommonModule, MatFormFieldModule, ReactiveFormsModule, MatInputModule, RouterLink],
  templateUrl: './white-label.component.html',
})
export class WhiteLabelComponent implements AfterViewInit, OnInit {
  requestEP = 'white_label';
  userEP = 'users';
  data: WhiteLabel[]=[];
  users: User[] = [];
  uData: any;
  user: any;
  displayedColumns: string[] = ['name', 'user', 'is_active', 'sports', 'countries', 'accounts'];

  isSearchResult = false;
  searchParam = new FormControl('');
  isLoadingResults = true;
  isRateLimitReached = false;

  constructor(private apiService: ApiService, private router: Router, private fb: FormBuilder) {}

  ngOnInit(): void {
    let uData = this.apiService.getUserToken();
    this.uData = uData;
    let user = this.apiService.getUserData();
    this.user = user;
  }

  ngAfterViewInit(): void {
    this.fetchData();
    this.fetchUsers();
  }

  async fetchData() {
    merge()
      .pipe(
        startWith({}),
        switchMap(() => {
          this.isLoadingResults = true;
          return this.fetch(
            this.requestEP
          
          );
        }),
        map((data) => {
          // Flip flag to show that loading has finished.
          this.isLoadingResults = false;
          this.isRateLimitReached = false;
          // this.resultsLength = data.result.length;

          return data.result;
        }),
        catchError(() => {
          this.isLoadingResults = false;
          this.isRateLimitReached = true;
          return observableOf([]);
        })
      )
      .subscribe((data) => {
        console.log(data)
        this.data = data;
      });

  }

  fetch(
    url: string,
  ): Observable<ApiResponse> {
    let URL = this.user.ROLE == 'admin' ? `${url}/${this.uData.access_token}` : url //Admin should only see the white label assigned to it.
    return this.apiService.send2ServerRelative(URL);
  }

  fetchUsers() {
    let resp = this.apiService.send2ServerRelative(this.userEP);
    resp.subscribe((data) => {
      if (data.status == 'ok') {
        this.users = data.result;
      }
    });
  }

  async search() {
    if (this.searchParam.value?.length == 0) {
      // Search Cleared
      this.isSearchResult = false;
      this.fetchData();
      return;
    }
    let resp = this.apiService.send2ServerRelative(
      `${this.requestEP}/search/${this.searchParam.value}`
    );
    resp.subscribe((data) => {
      console.log(data);
      if (data.status == 'ok') {
        this.data = data.result;
        this.isSearchResult = true;
      }
    });
  }

  onCheckBoxClick(name: string, adminUser:string, event: any) {
    let body = {
      IS_ACTIVE: event.checked,
      DOMAIN_NAME: name,
    };

    if(event.checked) {
      let index = this.data.findIndex(wl => wl.NAME == adminUser && wl.IS_ACTIVE) == -1;
      if(index) {
        let resp = this.apiService.send2ServerRelative(
        this.requestEP + '/enable_disable',
        true,
        body
      );
      resp.subscribe((data) => {
        if (data.status == 'ok') 
        this.fetchData();
      });
    } else {
      console.log('There is acitve admin user')
      this.fetchData();
    }
  } else {
    let resp = this.apiService.send2ServerRelative(
      this.requestEP + '/enable_disable',
      true,
      body
    );
    resp.subscribe((data) => {
      if (data.status == 'ok') 
      this.fetchData();
    });
  }
   
  }

}

export interface WhiteLabel {
    ID: string,
    DOMAIN_NAME: string,
    NAME: string,
    USER_ID: string,
    CREATED_ON: string,
    IS_ACTIVE: boolean,
      
  }
