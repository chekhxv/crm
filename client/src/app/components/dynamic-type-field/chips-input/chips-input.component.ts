import { COMMA, ENTER } from '@angular/cdk/keycodes';
import { ChangeDetectionStrategy, Component, EventEmitter, inject, Input, OnInit, Output, signal } from '@angular/core';
import { MatChipEditedEvent, MatChipInputEvent, MatChipsModule } from '@angular/material/chips';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';


@Component({
  selector: 'app-chips-input',
  imports: [MatFormFieldModule, MatChipsModule, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './chips-input.component.html',
  styleUrl: './chips-input.component.css'
})
export class ChipsInputComponent implements OnInit {

  @Input() field: any = {};
  @Input() value: any | string[] = [];
  @Output('onUpdate') onUpdate = new EventEmitter<string[]>()


  readonly addOnBlur = true;
  readonly separatorKeysCodes = [ENTER, COMMA] as const;

  ngOnInit(): void {
    if (typeof this.value == "string" && this.value.length && this.value[0] == '[') {
      this.value = JSON.parse(this.value)
    }
    if (!(Array.isArray(this.value))) {
      if (this.value) this.value = [this.value];
      else this.value = []
    }
  }

  add(event: MatChipInputEvent): void {
    const value = (event.value || '').trim();
    if (value && !this.value.includes(value))
      this.value.push(value);

    event.chipInput!.clear();
  }

  remove(item: string): void {
    const index = this.value.indexOf(item);
    if (index < 0)
      return;

    this.value.splice(index, 1);
  }

  edit(item: string, event: MatChipEditedEvent) {
    const value = event.value.trim();

    if (!value) {
      this.remove(item);
      return;
    }

    const index = this.value.indexOf(item);
    if (index >= 0)
      this.value[index] = value;
  }

  onChange() {
    this.onUpdate.emit(this.value)
  }
}
