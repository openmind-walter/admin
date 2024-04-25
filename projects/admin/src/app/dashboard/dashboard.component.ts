import { Component } from "@angular/core";
import { RouterOutlet } from '@angular/router';

@Component({
    selector: 'dashboard',
    standalone: true,
    imports: [RouterOutlet
     ],
    templateUrl: './dashboard.component.html',

})
export class DashboardComponent {

}