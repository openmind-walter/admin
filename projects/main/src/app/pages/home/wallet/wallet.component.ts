import { Component, AfterViewInit, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { merge, Observable, of as observableOf } from 'rxjs';
import { catchError, map, startWith, switchMap } from 'rxjs/operators';
import { Router, RouterLink } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { FormControl, FormGroup, FormBuilder, Validators, AbstractControl, ValidatorFn } from '@angular/forms';
import { ReactiveFormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { ApiService, ApiResponse } from '../../../../../../shared/src/lib/services/api.service';
import { MatCardModule } from '@angular/material/card';
import {MatProgressSpinnerModule} from '@angular/material/progress-spinner';
import {MatCheckboxModule} from '@angular/material/checkbox';
import {MatTableModule} from '@angular/material/table';
import { MatButton } from '@angular/material/button';



@Component({
  selector: 'wallet',
  standalone: true,
  imports:[CommonModule, 
    MatFormFieldModule, 
    ReactiveFormsModule, 
    MatInputModule, 
    RouterLink, 
    MatCardModule, 
    MatProgressSpinnerModule, 
    MatCheckboxModule,
    MatTableModule,
    MatButton
],
  templateUrl: './wallet.component.html',
})
export class WalletComponent implements AfterViewInit, OnInit {
  requestEP = 'wallet';
  data: Wallet[]=[];
  uData: any;
  displayedColumns: string[] = ['currency', 'is_active', 'is_fallback'];

  isSearchResult = false;
  searchParam = new FormControl('');
  isLoadingResults = true;
  isRateLimitReached = false;

  constructor(private apiService: ApiService, private router: Router, private fb: FormBuilder) {}

  ngOnInit(): void {
    let uData = this.apiService.getUserToken();
    this.uData = uData
  }

  ngAfterViewInit(): void {
    this.fetchData();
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
     let URL = `${url}/${this.uData.access_token}`
    return this.apiService.send2ServerRelative(URL);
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
      if (data.status == 'ok') {
        this.data = data.result;
        this.isSearchResult = true;
      }
    });
  }

  onCheckBoxClick( wallet:Wallet, event: any) {
    if(!event.checked && wallet.IS_FALLBACK) {
      console.log("you can not disable fallback wallet");
      this.fetchData();
      return;
    }
    let body = {
      IS_ACTIVE: event.checked,
      CURRENCY_CODE: wallet.CURRENCY_CODE,
      USER_ID: this.uData.access_token,
    };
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
   

  onFallbackUpdate( code:string, event: any) {
    let body = {
      IS_FALLBACK: event.checked,
      CURRENCY_CODE: code,
      USER_ID: this.uData.access_token,
    };

    if(event.checked) {
      let fallbackWallet = this.data.filter((w) => w.CURRENCY_CODE !== code && w.IS_FALLBACK);
      if(fallbackWallet.length) {
        let resp = this.apiService.send2ServerRelative(
        this.requestEP + '/set_fallback',
        true,
        body
      );
      resp.subscribe((data) => {
        if (data.status == 'ok') {
          this.resetFallBack(fallbackWallet[0])
        } 
      });
    } 
  } else {
    console.log('There should be one active fallback account.')
    this.fetchData();
  }
}

resetFallBack(wallet: Wallet) {
  let body = {
    IS_FALLBACK: false,
    CURRENCY_CODE: wallet.CURRENCY_CODE,
    USER_ID: this.uData.access_token,
  }
  let resp = this.apiService.send2ServerRelative(
    this.requestEP + '/set_fallback',
    true,
    body
  );

  resp.subscribe((data) => {
    if (data.status == 'ok') {
      this.fetchData();
    }
  });
}
}

export interface Wallet{
    ID: string,
    CURRENCY_CODE: string,
    BALANCE: number,
    USER_ID: string,
    CREATED_ON: string,
    IS_ACTIVE: boolean,
    IS_FALLBACK: boolean
      
  }
