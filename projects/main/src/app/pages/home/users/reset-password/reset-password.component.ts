import { Component, ViewChild, AfterViewInit, OnInit } from '@angular/core';
import {
  ApiResponse,
  ApiService,
} from '../../../../../../../shared/src/lib/services/api.service';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import {
  FormControl,
  FormGroup,
  Validators,
  AbstractControl,
  ValidatorFn,
  FormBuilder,
} from '@angular/forms';
import { ReactiveFormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatButton } from '@angular/material/button';
import { TablerIconsModule } from 'angular-tabler-icons';
import { MaterialModule } from '../../../../material.module';

@Component({
  selector: 'reset-password',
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
    RouterLink,
  ],
  providers: [ApiService],
  templateUrl: './reset-password.component.html',
})
export class ResetPasswordComponent implements OnInit {
  accountEP = 'user';
  username: any;

  passwordMatchValidiator: ValidatorFn = (
    control: AbstractControl
  ): { [key: string]: any } | null => {
    const newPassword = control.get('newPassword');
    const confirmNewPassword = control.get('confirmNewPassword');
    return newPassword && confirmNewPassword && newPassword.value !== confirmNewPassword.value ? {passwordNoMatch: true} : null;
  };

  passwordFG = new FormGroup({
    currentPassword: new FormControl(),
    newPassword: new FormControl(),
    confirmNewPassword: new FormControl()
  }, { validators: this.passwordMatchValidiator });


  constructor(
    private apiService: ApiService,
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private fb: FormBuilder,
  ) {}



  ngOnInit(): void {

  }

  changePassword() {
    if (this.passwordFG.valid) {
      let uData = this.apiService.getUserData();
      let formValues = this.passwordFG.value;
      let body = {
        USERNAME: uData.NAME,
        PASSWORD: formValues.currentPassword,
        NEW_PASSWORD: formValues.newPassword
      };

      let resp = this.apiService.send2ServerRelative(
        `${this.accountEP}/change_password`,
        true,
        body,
      );
      resp.subscribe((data) => {
        if (data.status == 'ok') {
          this.apiService.logout();
        } else {
          this.passwordFG.get('currentPassword')?.setErrors({ invalidCurrentPassword: data.result[0]})
        }
      });
    }
  }
}

