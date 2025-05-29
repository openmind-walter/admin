import {Component, OnInit, signal} from '@angular/core';
import {ApiService,} from '../../../../../../../shared/src/lib/services/api.service';
import {ActivatedRoute, Router, RouterLink} from '@angular/router';
import {MatCheckboxModule} from '@angular/material/checkbox';
import {MatProgressSpinnerModule} from '@angular/material/progress-spinner';
import {MatCardModule} from '@angular/material/card';
import {MatFormFieldModule} from '@angular/material/form-field';
import {AbstractControl, FormBuilder, FormControl, FormGroup, ReactiveFormsModule, ValidatorFn, Validators,} from '@angular/forms';
import {MatInputModule} from '@angular/material/input';
import {MatButton} from '@angular/material/button';
import {TablerIconsModule} from 'angular-tabler-icons';
import {MaterialModule} from '../../../../material.module';
import {PasswordValidationStepComponent} from "./components/password-validation-step/password-validation-step.component";
import {TranslateModule} from "@ngx-translate/core";
import {strongPasswordValidator} from "./validators/strong-password.validator";
import {confirmPasswordValidator} from "./validators/confirm-password.validator";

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
    PasswordValidationStepComponent,
    TranslateModule,
  ],
  providers: [ApiService],
  templateUrl: './reset-password.component.html',
  styleUrl: './reset-password.component.scss'
})
export class ResetPasswordComponent implements OnInit {
  accountEP = 'user';

  username: any;

  showPassword = signal<boolean>(false);

  passwordFG = new FormGroup({
    currentPassword: new FormControl('', {validators: [Validators.required,]}),
    newPassword: new FormControl('', {validators: [Validators.required, strongPasswordValidator]}),
    confirmNewPassword: new FormControl('', {validators: [Validators.required,]})
  }, {validators: [confirmPasswordValidator]});

  protected readonly Boolean = Boolean;

  constructor(
    private apiService: ApiService,
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private fb: FormBuilder,
  ) {
  }

  passwordMatchValidiator: ValidatorFn = (
    control: AbstractControl
  ): { [key: string]: any } | null => {
    const newPassword = control.get('newPassword');
    const confirmNewPassword = control.get('confirmNewPassword');
    return newPassword && confirmNewPassword && newPassword.value !== confirmNewPassword.value ? {passwordNoMatch: true} : null;
  };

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
          this.passwordFG.get('currentPassword')?.setErrors({invalidCurrentPassword: data.result[0]})
        }
      });
    }
  }

  generateRandomPassword(event: Event): void {
    event.stopPropagation()
    const upper = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
    const lower = 'abcdefghijklmnopqrstuvwxyz'
    const numbers = '0123456789'
    const specials = '!@#$%^&*(),.?":{}|<>'

    function getRandomChar(chars: string): string {
      return chars[Math.floor(Math.random() * chars.length)]
    }

    const password = [
      getRandomChar(upper),
      getRandomChar(lower),
      getRandomChar(numbers),
      getRandomChar(numbers),
      getRandomChar(numbers),
      getRandomChar(specials),
    ]

    // Shuffle the password array
    for (let i = password.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[password[i], password[j]] = [password[j], password[i]]
    }

    const shuffledPassword = password.join('')

    this.passwordFG.controls.newPassword?.setValue(shuffledPassword, {emitEvent: true})
    this.passwordFG.controls.newPassword?.markAsDirty()
  }

  togglePasswordVisibility(event: Event) {
    event.stopPropagation()
    this.showPassword.update((currentValue) => !currentValue)
  }
}

