import {Component, OnInit, signal} from '@angular/core';
import {ApiService} from '../../../../../../../shared/src/lib/services/api.service';
import {ActivatedRoute, Router, RouterLink} from '@angular/router';
import {MatCardModule} from '@angular/material/card';
import {MatFormFieldModule} from '@angular/material/form-field';
import {AbstractControl, FormBuilder, FormControl, FormGroup, ReactiveFormsModule, ValidatorFn, Validators} from '@angular/forms';
import {MatInputModule} from '@angular/material/input';
import {MatButton} from '@angular/material/button';
import {MaterialModule} from '../../../../../../src/app/material.module';
import {confirmPasswordValidator} from "../reset-password/validators/confirm-password.validator";
import {strongPasswordValidator} from "../reset-password/validators/strong-password.validator";
import {PasswordValidationStepComponent} from "../reset-password/components/password-validation-step/password-validation-step.component";
import {TranslateModule} from "@ngx-translate/core";


@Component({
  selector: 'change-password/:ID',
  standalone: true,
  imports: [
    MatCardModule,
    MatFormFieldModule,
    ReactiveFormsModule,
    MatInputModule,
    MatButton,
    MaterialModule,
    RouterLink,
    PasswordValidationStepComponent,
    TranslateModule
  ],
  providers: [ApiService],
  templateUrl: './change-password.component.html',
  styleUrl: './change-password.component.scss',
})
export class ChangePasswordComponent implements OnInit {
  requestEP = 'users';

  username: any;

  userId: any;

  showPassword = signal<boolean>(false);

  constructor(private apiService: ApiService, private router: Router, private activatedRoute: ActivatedRoute, private fb: FormBuilder) {
  }

  passwordMatchValidiator: ValidatorFn = (
    control: AbstractControl
  ): { [key: string]: any } | null => {
    const newPassword = control.get('newPassword');
    const confirmNewPassword = control.get('confirmNewPassword');
    return newPassword && confirmNewPassword && newPassword.value !== confirmNewPassword.value ? {passwordNoMatch: true} : null;
  };

  userFG = new FormGroup({
    newPassword: new FormControl('', [Validators.required, strongPasswordValidator]),
    confirmNewPassword: new FormControl('', [Validators.required]),
  }, {validators: [confirmPasswordValidator]});

  ngOnInit(): void {
    let userId = this.activatedRoute.snapshot.params['ID'];
    this.userId = userId;
    this.activatedRoute.queryParamMap.subscribe(p => {
      this.username = p.get('name');
    });
  }

  changePassword() {
    if (this.userFG.valid) {
      let formValues = this.userFG.value;
      let body = {
        USER_ID: this.userId,
        NEW_PASSWORD: formValues.newPassword
      };

      let resp = this.apiService.send2ServerRelative(
        `${this.requestEP}/reset_password`,
        true,
        body,
      );
      resp.subscribe((data) => {
        if (data.status == 'ok') {
          this.router.navigate(['/home/users'])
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

    this.userFG.controls.newPassword?.setValue(shuffledPassword, {emitEvent: true})
    this.userFG.controls.newPassword?.markAsDirty()
  }

  togglePasswordVisibility(event: Event) {
    event.stopPropagation()
    this.showPassword.update((currentValue) => !currentValue)
  }

  protected readonly Boolean = Boolean;
}
