import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { MaterialModule } from '../../../material.module';

@Component({
  selector: 'access-denied',
  standalone: true,
  imports: [RouterModule, MaterialModule],
  templateUrl: './access-denied.component.html',
})
export class AccessDeniedComponent {}
