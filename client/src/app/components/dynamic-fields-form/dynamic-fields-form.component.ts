  import { Component, EventEmitter, Input, Output, inject } from '@angular/core'
  import { MatExpansionModule } from '@angular/material/expansion'
  import { DynamicTypeFieldComponent } from '../dynamic-type-field/dynamic-type-field.component'
  import { PermissionService } from '../../services/permission.service'

  @Component({
    selector: 'app-dynamic-fields-form',
    standalone: true,
    imports: [DynamicTypeFieldComponent, MatExpansionModule],
    templateUrl: './dynamic-fields-form.component.html',
    styleUrl: './dynamic-fields-form.component.css'
  })
  export class DynamicFieldsFormComponent {
    @Input() item: any = {}
    @Input() fields: any[] = []
    @Input() sections: any[] = []
    @Input({ required: false }) disabled = false
    @Output() onUpdate = new EventEmitter<{ id: string; value: any }>()

    private perm = inject(PermissionService)

    isDisabled(field: any): boolean {
      if (this.disabled) return true
      if (field?.disabled !== undefined) return field.disabled
      return !this.perm.canEditPersonSection(field?.section_id ?? null)
    }

    updateField(value: any, id: string, field: any) {
      if (this.isDisabled(field)) return
      this.onUpdate.emit({ id, value })
    }
  }
