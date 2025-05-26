import { Component, EventEmitter, Inject, inject, OnInit, Output } from "@angular/core";
import { MatFormFieldModule } from "@angular/material/form-field";
import { ReactiveFormsModule } from "@angular/forms";
import { TranslateModule } from "@ngx-translate/core";
import { MatInput } from "@angular/material/input";
import { MatIcon } from "@angular/material/icon";
import {MAT_DIALOG_DATA, MatDialogClose} from "@angular/material/dialog";
import { QRCodeComponent } from "angularx-qrcode";
import { MultiFactorService } from "../../../../../../../shared/src/lib/services/multi-factor.service";
import {ApiService, UserDataType} from "../../../../../../../shared/src/lib/services/api.service";
import { SnackbarService } from "../../../../../../../shared/src/lib/services/snackbar.service";
import { environment } from "../../../../../../../shared/src/lib/environments/environment";
import {  MatProgressSpinnerModule } from "@angular/material/progress-spinner";
import { getDeviceOS } from "../../../../../../../shared/src/lib/utils/common";


@Component({

  selector: "app-mfa-setup",
  standalone: true,
  imports: [MatFormFieldModule, ReactiveFormsModule, TranslateModule, MatInput, MatIcon, MatDialogClose, QRCodeComponent, MatProgressSpinnerModule],
  templateUrl: "./mfa-setup.component.html",
  styleUrl: "./mfa-setup.component.scss",
})
export class MfaSetupComponent implements OnInit {
  @Output() onContinue: EventEmitter<any> = new EventEmitter<any>();
  mfaService = inject(MultiFactorService);
  apiService = inject(ApiService);
  snackbar = inject(SnackbarService);
  setupData: any = null;
  appLink: string = "";

  constructor(@Inject(MAT_DIALOG_DATA) public data: UserDataType) {}

  ngOnInit() {
    this.setupMfa();
  }

  get userId() {
    return this.data.id;
  }

  setupMfa() {
const os = getDeviceOS();
if (os === 'Android') {
  this.appLink = 'https://play.google.com/store/apps/details?id=com.google.android.apps.authenticator2';
} else if (os === 'iOS') {
  this.appLink = 'https://apps.apple.com/app/google-authenticator/id388497605';
} else {
  this.appLink = 'https://support.google.com/accounts/answer/1066447';
}
    if (!this.userId) return;
    const params = {
      user_id: this.userId,
      issuer: this.apiService.getDomainName(),
      site: environment.bURL,
    };
    console.log("params", params);
    this.mfaService.setupMfaAuth(params).subscribe((response: any) => {
      if (response) this.setupData = response;
    });
  }

  handleCopy(secret: string) {
    navigator.clipboard
      .writeText(secret)
      .then(() => {
        this.snackbar.openSnackbar({ message: "Setup key copied to clipboard!" });
      })
      .catch((err) => {
        console.error("Failed to copy IDs:", err);
      });
  }
}
