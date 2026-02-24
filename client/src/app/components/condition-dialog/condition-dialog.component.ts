import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogActions, MatDialogClose, MatDialogContent, MatDialogRef, MatDialogTitle } from '@angular/material/dialog';

@Component({
    selector: 'app-condition-dialog',
    imports: [MatButtonModule, MatDialogActions, MatDialogClose, MatDialogTitle, MatDialogContent],
    changeDetection: ChangeDetectionStrategy.OnPush,
    templateUrl: './condition-dialog.component.html',
    styleUrl: './condition-dialog.component.css'
})
export class ConditionDialogComponent {
  readonly dialogRef = inject(MatDialogRef<ConditionDialogComponent>);
  readonly data = inject<{ title: string, body: string, reject?: string, accept?: string }>(MAT_DIALOG_DATA);
}
