import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TaskItem } from '../../../models/models';

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="list-group list-group-flush">
      @for (task of tasks(); track task.id) {
        <div class="list-group-item list-group-item-action p-3 border-0 border-bottom d-flex align-items-center gap-3" 
             [class.active]="selectedTaskId() === task.id"
             (click)="onSelect.emit(task)">
          <div class="form-check">
            <input class="form-check-input" type="checkbox" [checked]="task.isCompleted" 
                   (change)="onToggle.emit({event: $event, task: task}); $event.stopPropagation()">
          </div>
          <div class="flex-grow-1 overflow-hidden">
            <h6 class="mb-1 text-truncate" [class.text-decoration-line-through]="task.isCompleted">{{ task.title }}</h6>
            <small class="text-muted d-block text-truncate">{{ task.description }}</small>
          </div>
          <div class="text-end flex-shrink-0">
            @if (task.dueDate) {
              <small class="badge rounded-pill" [class.bg-danger]="isOverdue(task.dueDate)" 
                     [class.bg-light]="!isOverdue(task.dueDate)" [class.text-dark]="!isOverdue(task.dueDate)">
                {{ task.dueDate | date:'MMM d' }}
              </small>
            }
            <button class="btn btn-link text-danger btn-sm p-0 ms-2" (click)="onDelete.emit(task.id); $event.stopPropagation()">
              <i class="bi bi-trash"></i>
            </button>
          </div>
        </div>
      }
      @if (tasks().length === 0) {
        <div class="p-5 text-center text-muted">
          <i class="bi bi-journal-check display-4 d-block mb-3 opacity-25"></i>
          No tasks found.
        </div>
      }
    </div>
  `,
  styles: [`
    .list-group-item { cursor: pointer; transition: all 0.2s; }
    .list-group-item:hover { background-color: #f1f4f9; }
    .list-group-item.active { background-color: #e7f1ff; color: #0d6efd; border-right: 4px solid #0d6efd !important; }
    .list-group-item.active h6 { color: #0d6efd; }
  `]
})
export class TaskListComponent {
  tasks = input.required<TaskItem[]>();
  selectedTaskId = input<number | null>(null);
  
  onSelect = output<TaskItem>();
  onToggle = output<{event: any, task: TaskItem}>();
  onDelete = output<number>();

  isOverdue(dueDate: string) {
    return new Date(dueDate) < new Date() && !new Date(dueDate).toDateString().includes(new Date().toDateString());
  }
}
