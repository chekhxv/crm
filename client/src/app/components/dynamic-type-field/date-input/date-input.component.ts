import { ChangeDetectionStrategy, Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { normalizeDate } from '../../../functions/date';

@Component({
    selector: 'app-date-input',
    imports: [FormsModule, ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatDatepickerModule],
    templateUrl: './date-input.component.html',
    styleUrl: './date-input.component.css',
    providers: [DatePipe],
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class DateInputComponent implements OnInit {
  @Input() field: any = {};
  @Input() value: string = '';
  @Output('onUpdate') onUpdate = new EventEmitter<string>()

  control: FormControl

  constructor(private datePipe: DatePipe) { }

  ngOnInit(): void {
    this.control = new FormControl({ value: this.value, disabled: this.field.is_auto });
  }

  onChange() {
    if (this.control.value) {
      this.control.setValue(normalizeDate(this.control.value));
      let date = this.datePipe.transform(this.control.value, 'yyyy-MM-dd')
      this.onUpdate.emit(String(date))
    } else {
      this.onUpdate.emit(this.control.value)
    }
  }
}
