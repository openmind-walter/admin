import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../../../../../../shared/src/lib/services/api.service';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { FormControl, FormGroup, Validators, AbstractControl, ValidatorFn, FormBuilder } from '@angular/forms';
import { ReactiveFormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatButton } from '@angular/material/button';
import { MaterialModule } from '../../../../../../src/app/material.module';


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
      RouterLink
    ],
    providers: [ApiService],
    templateUrl: './change-password.component.html',
  })
  export class ChangePasswordComponent implements OnInit{
    
    requestEP = 'users';
    username: any;
    userId: any;

    constructor(private apiService: ApiService, private router: Router, private activatedRoute: ActivatedRoute, private fb: FormBuilder) {}
  
      
    passwordMatchValidiator: ValidatorFn = (
        control: AbstractControl
      ): { [key: string]: any } | null => {
        const newPassword = control.get('newPassword');
        const confirmNewPassword = control.get('confirmNewPassword');
        return newPassword && confirmNewPassword && newPassword.value !== confirmNewPassword.value ? {passwordNoMatch: true} : null;
      };

      userFG = new FormGroup({
        newPassword: new FormControl('', [Validators.required]),
        confirmNewPassword: new FormControl('', [Validators.required]),
    },{ validators: this.passwordMatchValidiator })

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
}