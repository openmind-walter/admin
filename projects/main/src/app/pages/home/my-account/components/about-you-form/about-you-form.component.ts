import {
  Component,
  EventEmitter,
  inject,
  Input,
  OnInit,
  Output,
} from "@angular/core";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatInputModule } from "@angular/material/input";
import { MatDatepickerModule } from "@angular/material/datepicker";
import { provideNativeDateAdapter } from "@angular/material/core";
import { MatButtonModule } from "@angular/material/button";
import { FormBuilder, FormGroup, ReactiveFormsModule } from "@angular/forms";
import { DatePipe } from "@angular/common";
import { TranslateModule } from "@ngx-translate/core";

@Component({
  selector: "app-about-you-form",
  standalone: true,
  imports: [
    MatFormFieldModule,
    MatDatepickerModule,
    MatInputModule,
    MatButtonModule,
    ReactiveFormsModule,
    DatePipe,
    TranslateModule,
  ],
  providers: [provideNativeDateAdapter(), DatePipe],
  templateUrl: "./about-you-form.component.html",
  styleUrl: "./about-you-form.component.scss",
})
export class AboutYouFormComponent implements OnInit {
  @Output() onToggle: EventEmitter<boolean> = new EventEmitter<boolean>();
  @Output() onChange: EventEmitter<any> = new EventEmitter<any>();
  @Input() initialValue: any;
  datePipe = inject(DatePipe);
  form: FormGroup;

  constructor(private fb: FormBuilder) {
    this.form = this.fb.group({
      FIRST_NAME: [""],
      LAST_NAME: [""],
      DATEOFBIRTH: [""],
    });
  }

  ngOnInit() {
    this.form.setValue({
      FIRST_NAME: this.initialValue?.FIRST_NAME,
      LAST_NAME: this.initialValue?.LAST_NAME,
      DATEOFBIRTH: this.initialValue?.DATEOFBIRTH,
    });
    this.form.valueChanges.subscribe((value) => {
      this.onChange.emit({
        ...value,
        DATEOFBIRTH: this.datePipe.transform(value.DATEOFBIRTH, "yyyy-MM-dd"),
      });
    });
  }
}
