import { inject, Injectable } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";

import { HttpClient } from "@angular/common/http";

import { BreakpointObserver, Breakpoints } from "@angular/cdk/layout";

import { environment } from "../environments/environment";
import { MultiFactorAuthComponent } from "../../../../main/src/app/pages/authentication/multi-factor-auth/multi-factor-auth.component";
import { MfaVerificationComponent } from "../../../../main/src/app/pages/authentication/multi-factor-auth/mfa-verification/mfa-verification.component";
import {UserDataType} from "./api.service";
import { firstValueFrom } from "rxjs";

@Injectable({
  providedIn: "root",
})
export class MultiFactorService {
  readonly dialog = inject(MatDialog);
  readonly http = inject(HttpClient);
  readonly breakpointObserver = inject(BreakpointObserver);

  constructor() { }

  async showMfaSetupModal(user:UserDataType ) {
  const result = await firstValueFrom(
    this.breakpointObserver.observe([Breakpoints.Handset, Breakpoints.Tablet])
  );

  this.dialog.closeAll();

  const isMobile = result.matches;

  this.dialog.open(MultiFactorAuthComponent, {
    data: user,
    width: isMobile ? '99vw' : '45vw',
    height: 'auto',
  });
  }

  async showMfaModal(user: UserDataType) {
  const result = await firstValueFrom(
    this.breakpointObserver.observe([Breakpoints.Handset, Breakpoints.Tablet])
  );

  this.dialog.closeAll();

  const isMobile = result.matches;

  this.dialog.open(MfaVerificationComponent, {
    data: user,
    width: isMobile ? '99vw' : '30vw',
    height: 'auto',
  });
  }

  setupMfaAuth(body: any) {
    return this.http.post(`${environment.bURL}/2fa/otp/setup`, body);
  }

  verifyMfaAuth(body: any) {
    return this.http.post(`${environment.bURL}/2fa/otp/verify`, body);
  }
}

