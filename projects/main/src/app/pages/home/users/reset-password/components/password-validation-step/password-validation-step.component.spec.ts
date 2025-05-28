import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing'
import { IonicModule } from '@ionic/angular'

import { PasswordValidationStepComponent } from './password-validation-step.component'

describe('PasswordValidationStepsComponent', () => {
	let component: PasswordValidationStepComponent
	let fixture: ComponentFixture<PasswordValidationStepComponent>

	beforeEach(waitForAsync(() => {
		TestBed.configureTestingModule({
			declarations: [PasswordValidationStepComponent],
			imports: [IonicModule.forRoot()],
		}).compileComponents()

		fixture = TestBed.createComponent(PasswordValidationStepComponent)
		component = fixture.componentInstance
		fixture.detectChanges()
	}))

	it('should create', () => {
		expect(component).toBeTruthy()
	})
})
