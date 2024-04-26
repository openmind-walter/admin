
import { Component } from "@angular/core";
import {MatButtonModule} from '@angular/material/button';
import { MatCommonModule } from "@angular/material/core";
import { CommonModule } from '@angular/common';
import { AuthService, User } from "../../auth/auth.service";
import { Router, RouterOutlet } from "@angular/router";
import { FlexLayoutModule } from '@angular/flex-layout';


@Component({
    selector: 'logout',
    standalone: true,
    imports: [
        MatButtonModule,
        MatCommonModule,
        CommonModule,
        FlexLayoutModule,
        RouterOutlet

     ],
    templateUrl: './logout.component.html',
    
})
export class LogoutComponent {
    constructor(private authService: AuthService, private router: Router){}

    logout() {
        this.authService.triggerLogout();
        this.router.navigate([`/`])
    }
}