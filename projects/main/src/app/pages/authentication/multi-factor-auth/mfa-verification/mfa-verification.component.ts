import { AfterViewInit, Component, ElementRef, Inject, inject, Input, NgZone, OnInit, ViewChild } from "@angular/core";

import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from "@angular/forms";

import { Router } from "@angular/router";
import { NgOtpInputComponent } from "ng-otp-input";
import { MAT_DIALOG_DATA, MatDialogContent, MatDialogRef } from "@angular/material/dialog";
import { MultiFactorService } from "../../../../../../../shared/src/lib/services/multi-factor.service";
import { ApiService } from "../../../../../../../shared/src/lib/services/api.service";
import { SnackbarService } from "../../../../../../../shared/src/lib/services/snackbar.service";


@Component({
  selector: "app-mfa-verification",
  standalone: true,
  imports: [ReactiveFormsModule, NgOtpInputComponent, MatDialogContent],
  templateUrl: "./mfa-verification.component.html",
  styleUrl: "./mfa-verification.component.scss",
})
export class MfaVerificationComponent implements OnInit, AfterViewInit {
  @Input() type: "setup" | "login" = "login";
  mfaService = inject(MultiFactorService);
  apiService = inject(ApiService);
  form: FormGroup;
  snackbar = inject(SnackbarService);
  router = inject(Router);
  dialogRef = inject(MatDialogRef);
  @ViewChild('autoFocusInput') autoFocusInput!: ElementRef;
  constructor(
    private fb: FormBuilder,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private ngZone: NgZone,
  ) {

  }

 
ngOnInit() {
   this.form = this.fb.group({
      code: ["", [Validators.required, Validators.minLength(6)]],
    });
  this.code?.valueChanges.subscribe((value) => {
    if (value && value.length === 6) {
      setTimeout(() => this.handleSubmit(), 0);
    }
  });
}

  ngAfterViewInit() {
    Promise.resolve().then(() => {
      this.code?.valueChanges.subscribe((value) => {
        if (value && value.length === 6) {
          setTimeout(() => {
            this.ngZone.run(() => this.handleSubmit());
          });
        }
      });
    })

  }

  get code() {
    return this.form.get("code");
  }

  get userId() {

    return this.data?.id;
  }

  handleSubmit() {

    if (this.code?.value && this.code?.value?.length === 6 && this.userId) {
      const data = {
        user_id: this.userId,
        code: this.code?.value,
        is_setup: this.type === "setup" ? "Y" : undefined,
      };

      this.mfaService.verifyMfaAuth(data).subscribe({
        next: (response: any) => {
          // console.log(response);
          if (response?.status && response?.code === "OTP_VERIFIED") {
            if (this.type === "setup") {
              this.snackbar.openSnackbar({
                message: "Google Authenticator setup was successful.",
              });
            } 
            
              this.apiService.saveUserToken(this.data);
              this.dialogRef.close();
              this.dialogRef.close();
              this.form.reset();
              this.router.navigate(['home/users']);
            

          } else {
            this.snackbar.openSnackbar({
              message: "Unable to verify account.",
            });
          }
        },
        error: (err) => {
          console.error(err);
        },
      });
    }
  }
}
