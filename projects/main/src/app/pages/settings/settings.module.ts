import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';

import { SettingsRoutes } from './settings.routing';
import { SupportedCountriesComponent } from './supported-countries/supported-countries.component';
import { SupportedSportsComponent } from './supported-sports/supported-sports.component';
import { RolesComponent } from './roles/roles.component';

@NgModule({
    imports: [
      RouterModule.forChild(SettingsRoutes),
      SupportedCountriesComponent,
      SupportedSportsComponent,
      RolesComponent
    ],
    declarations: [],
  })
export class SettingsModule {

}