import { Component, AfterViewInit, } from '@angular/core';
import { ApiService } from '../../../../../../shared/src/lib/services/api.service';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { TablerIconsModule } from 'angular-tabler-icons';
import { MaterialModule } from '../../../material.module';
import { animate, state, style, transition, trigger } from "@angular/animations";
import { ServiceSettingsComponent } from './service-settings/service-settings.component';

@Component({
    selector: 'services-config',
    standalone: true,
    imports: [
        MatCardModule,
        MatProgressSpinnerModule,
        MatCheckboxModule,
        MatFormFieldModule,
        ReactiveFormsModule,
        MatInputModule,
        MaterialModule,
        TablerIconsModule,
        ServiceSettingsComponent
    ],
    providers: [ApiService],
    templateUrl: './services-config.component.html',
    animations: [
        trigger('detailExpand', [
            state('collapsed', style({ height: '0px', minHeight: '0' })),
            state('expanded', style({ height: '*' })),
            transition(
                'expanded <=> collapsed',
                animate('225ms cubic-bezier(0.4, 0.0, 0.2, 1)'),
            ),
        ]),
    ],
})
export class ServicesConfigComponent implements AfterViewInit {

    requestSC = 'service_config';
    data: ServicesConfig[] = [];
    columnsToDisplay = ['NAME'];
    columnsToDisplayWithExpand = [...this.columnsToDisplay, 'expand'];
    expandedElement: Setting[] | [] = [];
    selectedServicesConfig: ServicesConfig | null = null
    isLoadingResults = true;
    isRateLimitReached = false;
    name = new FormControl('');

    noDataFound = false;


    constructor(private apiService: ApiService) { }

    ngAfterViewInit(): void {
        this.fetchServiceConfigs();
    }

    fetchServiceConfigs() {
        this.isLoadingResults = false;
        this.apiService.send2ServerRelative(`service_config`, false)
            .subscribe({
                next: data => {
                    if (data.status == 'ok') {
                        this.data = data.result
                    }

                }
            })
    }

    createServiceConfig() {
        if (this.name.value) {
            let body = {
                NAME: this.name.value.trim().replace(/\s+/g, '-').toLocaleLowerCase(),
            };
            this.apiService.send2ServerRelative(`service_config`, true, body)
                .subscribe((data) => {
                    if (data.status == 'ok')
                        this.fetchServiceConfigs();
                    this.name.setValue('');
                });
        }
    }


    getServiceSettings(selectedServicesConfig: ServicesConfig) {
        this.selectedServicesConfig = selectedServicesConfig
    }

    refreshServicesConfig(newServiceConfig: ServicesConfig) {
        const index = this.data.findIndex(ser => ser.ID == newServiceConfig.ID);

        if (index !== -1) {
            this.data[index] = { ...this.data[index], ...newServiceConfig };

        } else {
            this.data.push(newServiceConfig);
        }
    }


    deleteServiceConfig(ID: number) {
        const body = {
            ID,
        };
        this.apiService.send2ServerRelative(`delete_service_config`, true, body)
            .subscribe((data) => {
                if (data.status == 'ok') {
                    this.data = this.data.filter(ser => ser.ID !== ID)
                }

            });
    }
}
export interface ServicesConfig {
    ID: number;
    NAME: string;
    SETTINGS: Setting[];
    CREATED_AT?: string;
    UPDATED_AT?: string;
}


export interface Setting { key: string, value: string }