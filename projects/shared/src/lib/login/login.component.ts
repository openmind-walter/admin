import { Component } from "@angular/core";
import {MatCardModule} from '@angular/material/card';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatInputModule} from '@angular/material/input';
import {FormControl, FormGroup, ReactiveFormsModule, FormsModule} from '@angular/forms';
import {MatButtonModule} from '@angular/material/button';
import { MatCommonModule } from "@angular/material/core";
import { CommonModule } from '@angular/common';
import {HttpClient} from '@angular/common/http';
import { AuthService, User } from "../../auth/auth.service";
import { Router } from "@angular/router";
import { FlexLayoutModule } from '@angular/flex-layout';

@Component({
    selector: 'login',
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
    templateUrl: './login.component.html',
    styleUrl: './login.component.scss'

})
export class LoginComponent {
    constructor(private http: HttpClient, private authService: AuthService , private router: Router) { }

    userFg = new FormGroup( {
        username: new FormControl(''),
        password: new FormControl('')
    })

     login() {
        try {
            if(this.userFg.valid) {
                let formGroupValues = this.userFg.value;
                let userObject: User = {email: formGroupValues.username, password: formGroupValues.password};
            
                this.authService.authenticate(userObject).subscribe(
                    {next: (response) => this.router.navigate([`/dashboard`]).then(), 
                     error: (error) => console.log(error)
                    });
            } else {
                console.log('invalid form value')
            }
           
        }catch(err) {
            console.log(err)
        }
    }

}