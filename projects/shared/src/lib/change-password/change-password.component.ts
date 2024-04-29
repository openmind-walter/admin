import { Component } from "@angular/core";
import {MatCardModule} from '@angular/material/card';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatInputModule} from '@angular/material/input';
import {FormControl, FormGroup, ReactiveFormsModule, FormsModule, Validators} from '@angular/forms';
import {MatButtonModule} from '@angular/material/button';
import { MatCommonModule } from "@angular/material/core";
import { CommonModule } from '@angular/common';
import {HttpClient} from '@angular/common/http';
import { AuthService, passwordObject } from "../../auth/auth.service";
import { Router } from "@angular/router";
import { FlexLayoutModule } from '@angular/flex-layout';

@Component({
    selector: 'change-password',
    standalone: true,
    imports: [
        MatCardModule, 
        MatFormFieldModule, 
        MatInputModule, 
        ReactiveFormsModule,
        MatButtonModule,
        MatCommonModule,
        FormsModule,
        CommonModule,
        FlexLayoutModule

     ],
    templateUrl: './change-password.component.html',
})
export class ChangePasswordComponent {
    constructor(private http: HttpClient, private authService: AuthService , private router: Router) { }

    passwordFg = new FormGroup( {
        password: new FormControl('', [Validators.required]),
        newPassword: new FormControl('', [Validators.required]),
        confirmNewPassword: new FormControl('', [Validators.required])
    })

    isMatchedPassword() {
        let formGroupValues = this.passwordFg.value;
        let newPassword = formGroupValues.newPassword;
        let confirmNewPassword = formGroupValues.confirmNewPassword;
      
        if (newPassword && confirmNewPassword && newPassword !== confirmNewPassword) {
          return { passwordMismatch: true };
        }
      
        return null;
      }

     changePassword() {
        try {
            if(this.passwordFg.valid) {
                let formGroupValues = this.passwordFg.value;
                let passwordObject: passwordObject = {
                    password: formGroupValues.password,
                    newPassword: formGroupValues.newPassword,
                    confirmNewPassword: formGroupValues.confirmNewPassword
                };
            
                this.authService.changePassword();
                this.router.navigate([`/`]) 
            } else {
                console.log('invalid form value')
            }
           
        }catch(err) {
            console.log(err)
        }
    }

}