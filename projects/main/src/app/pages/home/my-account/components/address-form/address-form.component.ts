import {
  Component,
  EventEmitter,
  inject,
  Input,
  OnInit,
  Output,
} from "@angular/core";
import { FormBuilder, FormGroup, ReactiveFormsModule } from "@angular/forms";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatDatepickerModule } from "@angular/material/datepicker";
import { MatInputModule } from "@angular/material/input";
import { MatButtonModule } from "@angular/material/button";
import { MatSelectModule } from "@angular/material/select";
import { JsonPipe } from "@angular/common";
import { TranslateModule } from "@ngx-translate/core";
import {CountryList} from "../../../../settings/supported-countries/countries-table/countries-table.component";

@Component({
  selector: "app-address-form",
  standalone: true,
  imports: [
    MatFormFieldModule,
    MatDatepickerModule,
    MatInputModule,
    MatButtonModule,
    ReactiveFormsModule,
    MatSelectModule,
    JsonPipe,
    TranslateModule,
  ],
  templateUrl: "./address-form.component.html",
  styleUrl: "./address-form.component.scss",
})
export class AddressFormComponent implements OnInit {
  @Output() onToggle: EventEmitter<boolean> = new EventEmitter<boolean>();
  @Output() onChange: EventEmitter<any> = new EventEmitter<any>();
  @Input() initialValue: any;
  @Input() countryList: CountryList[];
  form: FormGroup;

  constructor(private fb: FormBuilder) {
    this.form = this.fb.group({
      COUNTRY: [""],
      CITY: [""],
      STATE: [""],
      POSTCODE: [""],
      ADDRESSLINE1: [""],
      ADDRESSLINE2: [""],
    });
  }

  ngOnInit() {
    this.form.setValue({
      COUNTRY: this.initialValue?.COUNTRY,
      CITY: this.initialValue?.CITY,
      STATE: this.initialValue?.STATE,
      POSTCODE: this.initialValue?.POSTCODE,
      ADDRESSLINE1: this.initialValue?.ADDRESSLINE1,
      ADDRESSLINE2: this.initialValue?.ADDRESSLINE2,
    });
    this.form.valueChanges.subscribe((value) => {
      this.onChange.emit(value);
    });
  }
}
