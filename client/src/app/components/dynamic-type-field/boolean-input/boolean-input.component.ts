import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { Field } from '../../../types';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-boolean-input',
  imports: [FormsModule, ReactiveFormsModule, MatCheckboxModule],
  templateUrl: './boolean-input.component.html',
  styleUrl: './boolean-input.component.css'
})
export class BooleanInputComponent implements OnInit {
  @Input() field: Field;
  @Input() value: boolean = false;
  @Output('onUpdate') onUpdate = new EventEmitter<string | number>()

  control: FormControl

  ngOnInit(): void {
    this.control = new FormControl({ value: this.value, disabled: this.field.is_auto ?? false });
  }

  onChange() {
    this.onUpdate.emit(this.control.value)
  }

}
