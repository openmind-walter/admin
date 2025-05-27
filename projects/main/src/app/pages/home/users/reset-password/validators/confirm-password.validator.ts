import { AbstractControl, FormControl, FormGroup, ValidationErrors } from '@angular/forms'

export function confirmPasswordValidator(abstractControl: AbstractControl): ValidationErrors | null {
	const group = abstractControl as FormGroup<{
		newPassword: FormControl<string | null>
		confirmNewPassword: FormControl<string | null>
	}>
	if (group) {
		const newPassword = group.controls.newPassword as FormControl<string>
		const confirmedPassword = group.controls.confirmNewPassword as FormControl<string>

		if ((newPassword && newPassword.value === '') || (newPassword && confirmedPassword && newPassword.value !== confirmedPassword.value)) {
			return { passwordMismatch: true }
		}
	}

	return null
}
