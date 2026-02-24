import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function conditionalRequiredValidator(dependencyControlName: string, dependencyValue: any): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const formGroup = control.parent;
    if (!formGroup) return null;

    const dependencyControl = formGroup.get(dependencyControlName);
    if (!dependencyControl) return null;

    if (dependencyControl.value === dependencyValue) {
      return control.value ? null : { required: true };
    }

    return null;
  };
}