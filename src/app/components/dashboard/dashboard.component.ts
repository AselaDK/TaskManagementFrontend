import { Component, signal, effect, computed, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { TaskService } from '../../services/task.service';
import { AuthService } from '../../services/auth.service';
import { TaskItem } from '../../models/models';
import { Subject, debounceTime, distinctUntilChanged } from 'rxjs';

import { TaskListComponent } from './task-list/task-list.component';
import { TaskFormComponent } from './task-form/task-form.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, TaskListComponent, TaskFormComponent],
  template: `
    <nav class="navbar navbar-expand-lg navbar-dark bg-primary shadow-sm mb-4">
      <div class="container">
        <a class="navbar-brand fw-bold" href="#">TaskMaster</a>
        <div class="d-flex align-items-center">
          <span class="text-white me-3">Welcome, {{ authService.currentUser()?.username }}</span>
          <button class="btn btn-outline-light btn-sm" (click)="onLogout()">Logout</button>
        </div>
      </div>
    </nav>

    <div class="container">
      <div class="row g-4">
        <!-- Task List (Left Side) - Smart Container Logic -->
        <div class="col-md-7">
          <div class="card shadow-sm border-0 rounded-4 h-100">
            <div class="card-header bg-white py-3 d-flex justify-content-between align-items-center border-0 rounded-top-4">
              <h5 class="mb-0 fw-bold">My Tasks</h5>
              <div class="d-flex gap-2">
                <input type="text" class="form-control form-control-sm rounded-pill" placeholder="Filter tasks..." 
                       (input)="onFilterChange($event)">
                <select class="form-select form-select-sm rounded-pill w-auto" 
                        (change)="onSortChange($event)">
                  <option value="createdAt">Newest</option>
                  <option value="dueDate">Due Date</option>
                  <option value="title">Title</option>
                </select>
              </div>
            </div>
            
            <div class="card-body p-0">
               <app-task-list 
                [tasks]="tasks()" 
                [selectedTaskId]="selectedTask()?.id ?? null"
                (onSelect)="selectTask($event)"
                (onToggle)="toggleComplete($event.event, $event.task)"
                (onDelete)="deleteTask($event)">
               </app-task-list>
            </div>

            <!-- Pagination Footer -->
            <div class="card-footer bg-white py-3 border-0 rounded-bottom-4 d-flex justify-content-between align-items-center">
              <small class="text-muted">Showing {{ startIndex() }}-{{ endIndex() }} of {{ totalCount() }} tasks</small>
              <nav>
                <ul class="pagination pagination-sm mb-0">
                  <li class="page-item" [class.disabled]="pageNumber() === 1" (click)="changePage(pageNumber() - 1)">
                    <button class="page-link">Previous</button>
                  </li>
                  <li class="page-item active"><span class="page-link">{{ pageNumber() }}</span></li>
                  <li class="page-item" [class.disabled]="pageNumber() * pageSize >= totalCount()" (click)="changePage(pageNumber() + 1)">
                    <button class="page-link">Next</button>
                  </li>
                </ul>
              </nav>
            </div>
          </div>
        </div>

        <!-- Task Form (Right Side) -->
        <div class="col-md-5">
          <app-task-form 
            [(form)]="taskForm"
            [isUpdate]="!!selectedTask()"
            (onSave)="saveTask()"
            (onCancel)="resetForm()">
          </app-task-form>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page-item { cursor: pointer; }
  `]
})
export class DashboardComponent implements OnDestroy {
  tasks = signal<TaskItem[]>([]);
  selectedTask = signal<TaskItem | null>(null);
  
  filterText = signal('');
  sortBy = signal('createdAt');
  
  private filterSubject = new Subject<string>();

  // Pagination
  pageNumber = signal(1);
  pageSize = 5;
  totalCount = signal(0);
  
  startIndex = computed(() => this.totalCount() === 0 ? 0 : (this.pageNumber() - 1) * this.pageSize + 1);
  endIndex = computed(() => Math.min(this.pageNumber() * this.pageSize, this.totalCount()));

  taskForm = signal({
    title: '',
    description: '',
    dueDate: ''
  });

  constructor(
    public authService: AuthService,
    private taskService: TaskService,
    private router: Router
  ) {
    this.filterSubject.pipe(
      debounceTime(300),
      distinctUntilChanged()
    ).subscribe(term => {
      this.filterText.set(term);
      this.pageNumber.set(1);
      this.loadTasks();
    });

    effect(() => {
      const user = this.authService.currentUser();
      if (!user) {
        this.router.navigate(['/login']);
      } else {
        this.loadTasks();
      }
    }, { allowSignalWrites: true });
  }

  loadTasks() {
    const user = this.authService.currentUser();
    if (user) {
      this.taskService.getTasksByUserId(
        user.id, 
        this.pageNumber(), 
        this.pageSize,
        this.filterText(),
        this.sortBy()
      ).subscribe(result => {
        this.tasks.set(result.items);
        this.totalCount.set(result.totalCount);
      });
    }
  }

  onFilterChange(event: any) {
    this.filterSubject.next(event.target.value);
  }

  onSortChange(event: any) {
    this.sortBy.set(event.target.value);
    this.pageNumber.set(1);
    this.loadTasks();
  }

  changePage(newPage: number) {
    if (newPage > 0 && (newPage - 1) * this.pageSize < this.totalCount()) {
      this.pageNumber.set(newPage);
      this.loadTasks();
    }
  }

  selectTask(task: TaskItem) {
    this.selectedTask.set(task);
    this.taskForm.set({
      title: task.title,
      description: task.description,
      dueDate: task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : ''
    });
  }

  resetForm() {
    this.selectedTask.set(null);
    this.taskForm.set({ title: '', description: '', dueDate: '' });
  }

  saveTask() {
    const user = this.authService.currentUser();
    if (!user) return;

    const currentForm = this.taskForm();

    if (this.selectedTask()) {
      this.taskService.updateTask(this.selectedTask()!.id, {
        id: this.selectedTask()!.id,
        ...currentForm,
        userId: user.id,
        isCompleted: this.selectedTask()!.isCompleted
      }).subscribe(() => {
        this.loadTasks();
        this.resetForm();
      });
    } else {
      this.taskService.createTask({
        ...currentForm,
        userId: user.id
      }).subscribe(() => {
        this.loadTasks();
        this.resetForm();
      });
    }
  }

  toggleComplete(event: any, task: TaskItem) {
    task.isCompleted = event.target.checked;
    this.taskService.updateTask(task.id, {
        id: task.id,
        title: task.title,
        description: task.description,
        dueDate: task.dueDate,
        userId: this.authService.currentUser()!.id,
        isCompleted: task.isCompleted
    }).subscribe();
  }

  deleteTask(id: number) {
    if (confirm('Are you sure you want to delete this task?')) {
      this.taskService.deleteTask(id).subscribe(() => {
        this.loadTasks();
        if (this.selectedTask()?.id === id) this.resetForm();
      });
    }
  }

  onLogout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  ngOnDestroy() {
    this.filterSubject.complete();
  }
}
