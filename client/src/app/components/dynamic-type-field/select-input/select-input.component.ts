import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Field, Option } from '../../../types';
import { HttpService } from '../../../services/http.service';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { FormControl, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  selector: 'app-select-input',
  imports: [FormsModule, ReactiveFormsModule, MatFormFieldModule, MatSelectModule, MatInputModule],
  templateUrl: './select-input.component.html',
  styleUrl: './select-input.component.css'
})
export class SelectInputComponent implements OnInit {
  @Input() field: Field;
  @Input() value = null;
  @Output('onUpdate') onUpdate = new EventEmitter<string>()
  @Input() options: Option[] = []
  control: FormControl

  constructor(private http: HttpService) { }

  ngOnInit(): void {
    this.control = new FormControl({ value: this.value, disabled: this.field.is_auto ?? false });

    if (this.field.is_required) {
      this.control.addValidators([Validators.required])
    }

    if (this.field.list_id) {
      this.http.fetch('options', { list_id: this.field.list_id })
        .subscribe(options => {
          this.options = options
        })
    }
  }

  onChange() {
    this.onUpdate.emit(this.control.value)
  }
}
