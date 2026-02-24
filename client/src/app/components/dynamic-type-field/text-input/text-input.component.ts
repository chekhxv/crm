import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Field } from '../../../types';

@Component({
  selector: 'app-text-input',
  imports: [FormsModule, ReactiveFormsModule, MatFormFieldModule, MatInputModule],
  templateUrl: './text-input.component.html',
  styleUrl: './text-input.component.css'
})
export class TextInputComponent implements OnInit {
  @Input() field: Field;
  @Input() value: string = '';
  @Output('onUpdate') onUpdate = new EventEmitter<string | number>()

  control: FormControl

  ngOnInit(): void {
    if (!this.value) this.value = ''
    this.control = new FormControl({ value: this.value, disabled: this.field.is_auto ?? false });
  }

  onChange() {
    this.onUpdate.emit(this.control.value)
  }
}
