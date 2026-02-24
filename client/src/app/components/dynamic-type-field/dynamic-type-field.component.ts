import { Component, Input, Output, EventEmitter } from '@angular/core'
import { FormsModule } from '@angular/forms'
import { MatInputModule } from '@angular/material/input'
import { MatFormFieldModule } from '@angular/material/form-field'
import { ChipsInputComponent } from './chips-input/chips-input.component'
import { TextInputComponent } from './text-input/text-input.component'
import { DateInputComponent } from './date-input/date-input.component'
import { BooleanInputComponent } from './boolean-input/boolean-input.component'
import { SelectInputComponent } from './select-input/select-input.component'
import { MultichoiceInputComponent } from './multichoice-input/multichoice-input.component'
import { Field } from '../../types'

@Component({
  selector: 'app-dynamic-type-field',
  standalone: true,
  imports: [
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    ChipsInputComponent,
    TextInputComponent,
    DateInputComponent,
    BooleanInputComponent,
    SelectInputComponent,
    MultichoiceInputComponent
  ],
  templateUrl: './dynamic-type-field.component.html',
  styleUrl: './dynamic-type-field.component.css'
})
export class DynamicTypeFieldComponent {
  @Input() field!: Field
  @Input() value: any
  @Input() disabled = false
  @Output() onUpdate = new EventEmitter<any>()
  updateData(v: any): void {
    if (this.disabled) return
    this.onUpdate.emit(v)
  }
}
