import { Component, OnInit } from "@angular/core";
import { RouterOutlet, RouterLink, Router } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { FlexLayoutModule } from '@angular/flex-layout';
import { MatButtonModule } from '@angular/material/button';
import { LogoutComponent } from "../../../../shared/src/lib/logout/logout.component";
import {MatIconModule} from '@angular/material/icon';
import {MatMenuModule} from '@angular/material/menu';
import { AuthService } from "../../../../shared/src/auth/auth.service";

@Component({
    selector: 'dashboard',
    standalone: true,
    imports: [
        RouterOutlet,
        MatToolbarModule,
        FlexLayoutModule,
        RouterLink,
        MatButtonModule,
        LogoutComponent,
        MatIconModule,
        MatMenuModule
     ],
    
    templateUrl: './dashboard.component.html',

})
export class DashboardComponent implements OnInit{

    isLoggedIn = true;
    constructor(private router: Router, private authService: AuthService) {}
    ngOnInit(): void {
        this.authService.onLogout().subscribe(() => {
            this.isLoggedIn = false;
        })
    }
    profile() {
        this.router.navigate(['/profile']);    
    }

}