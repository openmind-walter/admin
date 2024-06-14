import { Component, ViewChild, AfterViewInit, OnInit } from '@angular/core';
import { ApiService } from '../../../../../../shared/src/lib/services/api.service';
import { Router, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ReactiveFormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatButton } from '@angular/material/button';
import { TablerIconsModule } from 'angular-tabler-icons';


@Component({
    selector: '',
    standalone: true,
    imports: [
      MatCardModule,
      MatFormFieldModule,
      ReactiveFormsModule,
      MatInputModule,
      MatButton,
      TablerIconsModule,
      RouterLink
    ],
    providers: [ApiService],
    templateUrl: './commission.component.html',
  })
export class CommissionComponent {

    commission = new FormControl();

    setCommission() {
        
    }

}