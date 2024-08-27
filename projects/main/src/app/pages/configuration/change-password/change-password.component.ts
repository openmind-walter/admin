import { Component, ViewChild, AfterViewInit, OnInit } from '@angular/core';
import {
  ApiResponse,
  ApiService,
} from '../../../../../../shared/src/lib/services/api.service';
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
import { MaterialModule } from '../../../material.module';

@Component({
  selector: 'change-password',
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
  templateUrl: './change-password.component.html',
})
export class ChangePasswordComponent implements OnInit {
  accountEP = 'bf_account';
  username: any;

passwordMatchValidiator: ValidatorFn = (
    control: AbstractControl
  ): { [key: string]: any } | null => {
    const newPassword = control.get('newPassword');
    const confirmNewPassword = control.get('confirmNewPassword');
    return newPassword && confirmNewPassword && newPassword.value !== confirmNewPassword.value ? {passwordNoMatch: true} : null;
  };

accountFG = new FormGroup({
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
    this.activatedRoute.queryParamMap.subscribe((p) => {
      this.username = p.get('username');
    });
  }

  changePassword() {
    if (this.accountFG.valid) {
      let formValues = this.accountFG.value;
      let body = {
        USERNAME: this.username,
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
          this.router.navigate(['/configuration/edit-account'],{queryParams: {username: this.username}}) 
        }
      });
    }
  }
}

