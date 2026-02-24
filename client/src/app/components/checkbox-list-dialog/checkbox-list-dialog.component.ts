import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { FormArray, FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatCheckboxModule } from '@angular/material/checkbox';

@Component({
    selector: 'app-checkbox-list-dialog',
    imports: [
        FormsModule,
        ReactiveFormsModule,
        MatCheckboxModule,
        MatDialogModule,
        MatButtonModule
    ],
    templateUrl: './checkbox-list-dialog.component.html',
    styleUrl: './checkbox-list-dialog.component.css',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class CheckboxListDialogComponent implements OnInit {

  readonly data = inject<{ links: string[], list: { id: string, name: string }[], title: string }>(MAT_DIALOG_DATA);
  form: FormGroup

  ngOnInit(): void {
    this.form = new FormGroup({
      types: new FormArray(this.data.list.map(item => new FormControl(this.data.links.includes(item.id))))
    })
  }

  get typeControls() {
    return (this.form.get('types') as FormArray).controls;
  }

  get typeValues(): string[] {
    let values = (this.form.get('types') as FormArray).value
    let checkedValues: string[] = []
    values.forEach((val: boolean, index: number) => {
      if (val) {
        checkedValues.push(this.data.list[index].id)
      }
    })
    return checkedValues
  }

}
