import { CommonModule } from '@angular/common';
import { Component, ElementRef, ViewChild, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';

type DialogResult = File | null;

@Component({
  selector: 'app-upload-template-file-dialog',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatIconModule],
  templateUrl: './upload-template-file-dialog.component.html',
  styleUrl: './upload-template-file-dialog.component.css',
})
export class UploadTemplateFileDialogComponent {
  private dialogRef = inject(MatDialogRef<UploadTemplateFileDialogComponent, DialogResult>);

  @ViewChild('fileInput') fileInput?: ElementRef<HTMLInputElement>;

  isDragging = false;
  errorText = '';
  accept = '.docx,.pdf';

  close(): void {
    this.dialogRef.close(null);
  }

  openPicker(): void {
    this.errorText = '';
    this.fileInput?.nativeElement.click();
  }

  onDragOver(e: DragEvent): void {
    e.preventDefault();
    e.stopPropagation();
    this.isDragging = true;
  }

  onDragLeave(e: DragEvent): void {
    e.preventDefault();
    e.stopPropagation();
    this.isDragging = false;
  }

  onDrop(e: DragEvent): void {
    e.preventDefault();
    e.stopPropagation();
    this.isDragging = false;

    const file = e.dataTransfer?.files?.[0];
    if (!file) return;
    this.setFileAndClose(file);
  }

  onFileChange(e: Event): void {
    const input = e.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    this.setFileAndClose(file);

    // чтобы можно было выбрать тот же файл повторно
    input.value = '';
  }

  private setFileAndClose(file: File): void {
    if (!this.isAllowed(file)) {
      this.errorText = 'Нужен .docx или .pdf';
      return;
    }

    this.dialogRef.close(file);
  }

  private isAllowed(file: File): boolean {
    const name = (file.name || '').toLowerCase();
    return name.endsWith('.docx') || name.endsWith('.pdf');
  }
}