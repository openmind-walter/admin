import { AfterViewChecked, AfterViewInit, Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { MaterialModule } from '../../../../material.module';
import { CommonModule } from '@angular/common';
import { ServicesConfig, Setting } from '../services-config.component';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../../../../../shared/src/lib/services/api.service';




@Component({
  selector: 'service-settings',
  standalone: true,
  imports: [MaterialModule, CommonModule, FormsModule],
  templateUrl: './service-settings.component.html',
  styles: [`
    mat-form-field {
      width: 35%; 
    }
 `]

})
export class ServiceSettingsComponent implements OnChanges{

  @Input() data: ServicesConfig | null = null;
  @Output()  refreshServicesConfig = new EventEmitter<ServicesConfig>();

  newSetting = { key: '', value: '' };

  editedSettings: { [key: string]: string } = {};

  initialSettings: Setting[] = [] 

  constructor(private apiService: ApiService) { }


  ngOnChanges(changes: SimpleChanges): void {
    if (this.data && changes['data'] && changes['data'].firstChange)  
      this.initialSettings = this.data.SETTINGS;
    
  }



  addSetting() {
    if (this.newSetting.key.trim() && this.newSetting.value.trim()) {
      const value = this.newSetting.value.trim();
      const key = this.newSetting.key.trim().replace(/\s+/g, '-').toUpperCase();
      const ID = this.data?.ID;

      const body = {
        ID,
        SETTING: [{ key, value }]
      };

      this.apiService.send2ServerRelative(`append_service_config_setting`, true, body)
        .subscribe((data) => {
          if (data.status == 'ok')
            this.fetchServiceSettings();
          this.newSetting = { key: '', value: '' };
        });


      this.newSetting = { key: '', value: '' };
    }
  }
  editSetting(settingKey: string, newValue: Event) {
    const inputElement = newValue.target as HTMLInputElement;
    const value = inputElement.value;
    if (this.data) {
      const originalValue = this.initialSettings.find(s => s.key == settingKey)?.value;  
      if (originalValue !== value) {
        this.editedSettings[settingKey] = value;
      } else {
        delete this.editedSettings[settingKey];
      }
    }
  }

  saveSetting(KEY: string) {
    if (this.editedSettings[KEY]) {
      const newValue = this.editedSettings[KEY];

      const VALUE = newValue.trim();
      const ID = this.data?.ID;
      const body = {
        ID,
        KEY,
        VALUE
      };


      this.apiService.send2ServerRelative(`update_service_config_setting_value`, true, body)
        .subscribe((data) => {
          if (data.status == 'ok') {
            this.fetchServiceSettings();
            delete this.editedSettings[KEY];
          }
        });
    }
  }

  deleteSetting(KEY: string) {
    const ID = this.data?.ID;
    const body = {
      ID,
     KEY
    };
    this.apiService.send2ServerRelative(`delete_service_config_setting_value`, true, body)
      .subscribe((data) => {
        if (data.status == 'ok')
          this.fetchServiceSettings();
      });
  }


  fetchServiceSettings() {
    this.apiService.send2ServerRelative(`service_config/${this.data?.ID}`, false)
      .subscribe({
        next: data => {
          if (data.status == 'ok') {
            this.data= data.result[0];
            if( this.data?.SETTINGS)
            this.initialSettings = this.data.SETTINGS;
            this.refreshServicesConfig.emit(data.result[0])
          }

        }
      })
  }

}
