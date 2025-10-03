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
import {User} from "../users/users.component";
import {MatDialog, MatDialogRef} from "@angular/material/dialog";
import {LossLimitComponent} from "./loss-limit/loss-limit.component";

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
  myAccount: Account;
  apiService = inject(ApiService);
  snackbar = inject(SnackbarService);
  countries: CountryList[];
  commissions: CommSport[];
  isDialogOpen = false;
  dialogRef: MatDialogRef<LossLimitComponent> | null;
  userId: any;
  userName: any;

  constructor( private activatedRoute: ActivatedRoute, private dialog: MatDialog ) {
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

  openDialog(
    enterAnimationDuration: string,
    exitAnimationDuration: string
  ): void {
    this.isDialogOpen = true;
    const dialogRef = this.dialog.open(LossLimitComponent, {
      autoFocus: true,
      width: '450px',
      enterAnimationDuration,
      exitAnimationDuration,
      data: {
        isDialogOpen: this.isDialogOpen,
        // onAction: (amount: number, description: string, password: any, deposit_type: string) =>
        //   this.setLimit(row.WALLET_ID, title.toLowerCase(), amount, description, password, deposit_type),
      },
      disableClose: true,
    });
    this.dialogRef = dialogRef;


    dialogRef.afterClosed().subscribe((result) => {
      this.isDialogOpen = false;
      this.dialogRef = null;
    });
  }
}

export interface Account {
  ID: string;
  FIRST_NAME: string;
  LAST_NAME: string;
  NAME: string;
  DATEOFBIRTH: string;

  CREATED_ON: string;
  IS_2FA_ENABLED: boolean;
  LOSS_LIMIT_ENABLED: boolean;
  PHONE: string;
  EMAIL: string;

  COUNTRY: string;
  CITY: string;
  STATE: string;
  POSTCODE: string;
  ADDRESSLINE1: string;
  ADDRESSLINE2: string;
}

export interface CommSport {
  USER_ID: string;
  SUM: number;
  SPORT_ID: number;
  SPORT_NAME: string;
}
