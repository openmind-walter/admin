import { Component, OnInit, inject } from '@angular/core';
import { CoreService } from '../../../../../../shared/src/lib/services/core.service';
import {
  FormsModule,
  ReactiveFormsModule,
} from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { MaterialModule } from '../../../material.module';
import { FeatherModule } from 'angular-feather';

import {ApiResponse, ApiService, UserDataType} from '../../../../../../shared/src/lib/services/api.service';
import { MultiFactorService } from '../../../../../../shared/src/lib/services/multi-factor.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    RouterModule,
    MaterialModule,
    FormsModule,
    ReactiveFormsModule,
    FeatherModule,
  ],
  templateUrl: './login.component.html',
  providers: [ApiService, MultiFactorService],
})
export class AppLoginComponent implements OnInit {
  options = this.settings.getOptions();
  msg = '';
  hidePassword = true;

  oApiService = inject(ApiService);
  mfaService = inject(MultiFactorService);

  constructor(
    private settings: CoreService,
    private routes: Router,
  ) {
    this.oApiService.clearUserToken();
  }

  ngOnInit(): void {
    this.getCountryCode();
  }

  getCountryCode(): any {
    this.oApiService.send2ServerRelative('ip').subscribe((data) => {
      localStorage.setItem('countryCode', data.country);
    }
    );
  }

  togglePasswordVisibility() {
    this.hidePassword = !this.hidePassword;
  }


  async check(uname: string, p: string) {
    const authenticatedUser = await this.oApiService.performLogin(uname, p);
    if (authenticatedUser) {
      await this.handleRedirection(authenticatedUser)
    }
    else this.msg = 'Invalid Username or Password';
  }



  async handleRedirection(authenticatedUser:UserDataType) {
          const isUser2FAVerified = authenticatedUser.is_2fa_verified === "true";
          const isUser2FAEnabled =  authenticatedUser.is_2fa_enabled === "true";
          if (isUser2FAEnabled) {
            if (isUser2FAVerified) {
            await  this.mfaService.showMfaModal(authenticatedUser);
            } else {
            await  this.mfaService.showMfaSetupModal(authenticatedUser);
            }
          } else {
            this.oApiService.saveUserToken(authenticatedUser);
            this.routes.navigate(['home/users']);
            }
  }


}
