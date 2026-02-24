import { Component, Input } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectChange, MatSelectModule } from '@angular/material/select';

export interface ActionSelectInterface {
  icon?: string,
  text: string,
  callback: () => void,
}

@Component({
  selector: 'action-select',
  imports: [
    FormsModule,
    MatSelectModule,
    MatIconModule,
  ],
  templateUrl: './action-select.html',
  styleUrl: './action-select.css'
})
export class ActionSelect {
  @Input() name: string = 'Форма'
  @Input() actions: ActionSelectInterface[] = []
  @Input() grey: boolean = false

  callback(e: MatSelectChange) {
    e.source.writeValue(null)
    this.actions.find(asi => asi.text === e.value)?.callback()
  }
}
