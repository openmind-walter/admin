import { Component, EventEmitter, Input, OnInit, Output } from "@angular/core";
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from "@angular/forms";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatInputModule } from "@angular/material/input";
import { MatButtonModule } from "@angular/material/button";
import { TranslateModule } from "@ngx-translate/core";

@Component({
  selector: "app-contact-details-form",
  standalone: true,
  imports: [
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    ReactiveFormsModule,
    TranslateModule,
  ],
  templateUrl: "./contact-details-form.component.html",
  styleUrl: "./contact-details-form.component.scss",
})
export class ContactDetailsFormComponent implements OnInit {
  @Output() onToggle: EventEmitter<boolean> = new EventEmitter<boolean>();
  @Output() onChange: EventEmitter<any> = new EventEmitter<any>();
  @Input() initialValue: any;
  form: FormGroup;

  constructor(private fb: FormBuilder) {
    this.form = this.fb.group({
      PHONE: ["", [Validators.pattern(/^\+?[0-9\s\-]+$/)]],
      EMAIL: ["", []],
    });
  }

  ngOnInit() {
    this.form.patchValue({
      PHONE: this.initialValue?.PHONE,
      EMAIL: this.initialValue?.EMAIL,
    });
    this.form.valueChanges.subscribe((value) => {
      this.onChange.emit(value);
    });
  }
}
