import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { Option } from '../../../types';
import { HttpService } from '../../../services/http.service';

@Component({
  selector: 'app-multichoice-input',
  imports: [MatFormFieldModule, MatSelectModule, FormsModule, ReactiveFormsModule],
  templateUrl: './multichoice-input.component.html',
  styleUrl: './multichoice-input.component.css'
})
export class MultichoiceInputComponent implements OnInit {

  @Input() field: any = {};
  @Input() value: any | string[] = [];
  @Output('onUpdate') onUpdate = new EventEmitter<string[]>()

  options: Option[] = []
  control: FormControl

  constructor(private http: HttpService) { }

  ngOnInit(): void {
    if (typeof this.value == "string" && this.value.length && this.value[0] == '[') {
      this.value = JSON.parse(this.value)
    }
    if (!(Array.isArray(this.value))) {
      if (this.value) this.value = [this.value];
      else this.value = []
    }
    this.control = new FormControl({ value: this.value, disabled: this.field.is_auto });

    if (this.field.list_id) {
      this.http.fetch('options', { list_id: this.field.list_id })
        .subscribe(options => {
          this.options = options
        })
    }
  }

  getOptionNameById(id?: string): string {
    return this.options.find(ops => ops.id === id)?.name || ''
  }

  onChange() {
    this.onUpdate.emit(this.control.value)
  }
}
