import { Component, input, output, model } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="card shadow-sm border-0 rounded-4 sticky-top" style="top: 1rem;">
      <div class="card-header bg-white py-3 border-0 rounded-top-4">
        <h5 class="mb-0 fw-bold">{{ isUpdate() ? 'Update Task' : 'New Task' }}</h5>
      </div>
      <div class="card-body">
        <form (ngSubmit)="onSave.emit()">
          <div class="mb-3">
            <label class="form-label small fw-bold">Title</label>
            <input type="text" class="form-control rounded-3" [(ngModel)]="form().title" name="title" required placeholder="What needs to be done?">
          </div>
          <div class="mb-3">
            <label class="form-label small fw-bold">Description</label>
            <textarea class="form-control rounded-3" rows="3" [(ngModel)]="form().description" name="description" placeholder="Add more details..."></textarea>
          </div>
          <div class="mb-4">
            <label class="form-label small fw-bold">Due Date</label>
            <input type="date" class="form-control rounded-3" [(ngModel)]="form().dueDate" name="dueDate">
          </div>
          
          <div class="d-flex gap-2">
            <button type="submit" class="btn btn-primary rounded-3 flex-grow-1" [disabled]="!form().title">
              {{ isUpdate() ? 'Update Task' : 'Create Task' }}
            </button>
            @if (isUpdate()) {
              <button type="button" class="btn btn-light rounded-3" (click)="onCancel.emit()">Cancel</button>
            }
          </div>
        </form>
      </div>
    </div>
  `
})
export class TaskFormComponent {
  form = model.required<{title: string, description: string, dueDate: string}>();
  isUpdate = input<boolean>(false);
  
  onSave = output<void>();
  onCancel = output<void>();
}
