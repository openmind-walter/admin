import { Component, inject, OnInit } from "@angular/core";
import { MatButtonModule } from "@angular/material/button";
import { AddressFormComponent } from "./components/address-form/address-form.component";
import { ContactDetailsFormComponent } from "./components/contact-details-form/contact-details-form.component";
import { AboutYouFormComponent } from "./components/about-you-form/about-you-form.component";
import {DatePipe, DecimalPipe, PercentPipe} from "@angular/common";

import { MatProgressBarModule } from "@angular/material/progress-bar";
import { TranslateModule } from "@ngx-translate/core";
import { MatIconModule } from "@angular/material/icon";
import {ApiService} from "../../../../../../shared/src/lib/services/api.service";
import {SnackbarService} from "../../../../../../shared/src/lib/services/snackbar.service";
import {LoaderService} from "../../../../../../shared/src/lib/services/loader.service";
import { CountryList } from "../../settings/supported-countries/supported-countries.component";
import {MatCard} from "@angular/material/card";
import {ActivatedRoute} from "@angular/router";
import {MatCheckbox} from "@angular/material/checkbox";
import { CustomSwitchComponent } from "../../../../../../shared/src/lib/custom-switch/custom-switch.component";
import {
  MatCell,
  MatCellDef,
  MatColumnDef,
  MatFooterCell, MatFooterCellDef,
  MatFooterRow, MatFooterRowDef,
  MatHeaderCell, MatHeaderCellDef, MatHeaderRow, MatHeaderRowDef, MatRow, MatRowDef,
  MatTable
} from "@angular/material/table";
import {MatSortHeader} from "@angular/material/sort";

@Component({
  selector: "my-account",
  standalone: true,
  imports: [
    MatButtonModule,
    AddressFormComponent,
    ContactDetailsFormComponent,
    AboutYouFormComponent,
    CustomSwitchComponent,
    PercentPipe,
    MatProgressBarModule,
    TranslateModule,
    MatIconModule,
    MatCard,
    DatePipe,
    MatTable,
    MatCell,
    MatCellDef,
    MatColumnDef,
    MatFooterCell,
    MatHeaderCell,
    MatSortHeader,
    MatFooterRow,
    MatFooterRowDef,
    MatHeaderRow,
    MatHeaderRowDef,
    MatRow,
    MatRowDef,
    MatFooterCellDef,
    MatHeaderCellDef,
    DecimalPipe
  ],
  templateUrl: "./my-account.component.html",
  styleUrl: "./my-account.component.scss",
})
export class MyAccountComponent implements OnInit {
  requestEP = 'users'
  requestCEP = 'commission/total'
  loader = inject(LoaderService);
  editFlag = false;
  myAccount: any = null;
  apiService = inject(ApiService);
  snackbar = inject(SnackbarService);
  countries: CountryList[];
  commissions: CommSport[];

  userId: any;
  userName: any;

  constructor( private activatedRoute: ActivatedRoute ) {
    this.activatedRoute.queryParamMap.subscribe(p => {
      this.userId = p.get('ID');
      this.userName = p.get('name');
    });
    if (!this.userId) {
      const uData = this.apiService.getUserData();
      this.userId = uData.ID;
      this.userName = uData.NAME;
    }
  }

  ngOnInit() {
    this.getUserAccount();
    this.fetchCountries();
    this.fetchCommission();
  }

  getUserAccount() {

    this.apiService
      .send2ServerRelative(`${this.requestEP}/getById/${this.userId}`)
      .subscribe((response: any) => {
        if (response.status === "ok") {
          this.myAccount = response?.result[0];
        }
      });
  }

  fetchCountries() {
    this.apiService
      .send2ServerRelative(`country`)
      .subscribe((response: any) => {
        if (response.status === "ok") {
          this.countries = response?.result;
        }
      });
  }

  fetchCommission() {
    this.apiService
      .send2ServerRelative(`${this.requestCEP}/${this.userId}`)
      .subscribe((response: any) => {
        if (response.status === "ok") {
          this.commissions = response?.result;
        }
      });
  }

  updateAccount(update: any) {
    this.myAccount = { ...this.myAccount, ...update };
  }

  handleSubmit() {
    this.apiService
      .send2ServerRelative(`${this.requestEP}/update_profile`, true, { ...this.myAccount, USER_ID: this.userId })
      .subscribe((response: any) => {
        // console.log(response);
        if (response?.status === "ok") {
          this.snackbar.openSnackbar({
            message: "Account Information Updated Successfully!",
          });
          this.toggleEdit(false);
        } else {
          this.snackbar.openSnackbar({
            message: JSON.stringify(response?.result),
          });
        }
      });
  }

  toggleEdit(state: boolean) {
    this.editFlag = state;
  }

  getCountry(code: string) {
    const country = this.countries?.find((c) => c.COUNTRY_CODE === code);
    return country?.NAME;
  }

  onEnable2FA(event: any) {
    let body = {
      ENABLE_2FA: !this.myAccount.IS_2FA_ENABLED,
      ID: this.myAccount.ID,
    };
    let resp = this.apiService.send2ServerRelative(
      this.requestEP + '/enable_2fa',
      true,
      body
    );
    resp.subscribe((data) => {
      if (data.status == 'ok'){
        this.snackbar.openSnackbar({
          message: "Account Information Updated Successfully!",
        });
        this.getUserAccount();
      }else {
        this.snackbar.openSnackbar({
          message: JSON.stringify(data?.result),
        });
      }

    });
  }
}

export interface CommSport {
  USER_ID: string;
  SUM: number;
  SPORT_ID: number;
  SPORT_NAME: string;
}
