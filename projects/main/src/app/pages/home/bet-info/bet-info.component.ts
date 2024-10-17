import { ChangeDetectionStrategy, Component, viewChild, OnInit } from '@angular/core';
import {MatButtonModule} from '@angular/material/button';
import {provideNativeDateAdapter} from '@angular/material/core';
import {MatDatepickerModule} from '@angular/material/datepicker';
import {MatAccordion, MatExpansionModule} from '@angular/material/expansion';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatIconModule} from '@angular/material/icon';
import {MatInputModule} from '@angular/material/input';
import { MatCardModule } from '@angular/material/card';
import { FormControl } from '@angular/forms';
import { ReactiveFormsModule } from '@angular/forms';
import { BetInfosComponent } from './bet-infos/bet-infos.component';
import { debounceTime } from 'rxjs/operators';

@Component({
  selector: 'bet-info',
  standalone: true,
  providers: [provideNativeDateAdapter()],
  imports: [
    MatButtonModule,
    MatExpansionModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    MatCardModule,
    ReactiveFormsModule,
    BetInfosComponent
],
  templateUrl: './bet-info.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BetInfoComponent {
  accordion = viewChild.required(MatAccordion);
  searchParam = new FormControl('');

    ngOnInit() {
      this.searchParam.valueChanges
        .pipe(debounceTime(1000)) ;// Add a 300ms delay  
  }
}



