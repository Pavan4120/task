// todo-form.component.ts
import { Component, OnInit, ChangeDetectorRef, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TodoService } from '../../services/todo.service';
import { NotificationService } from '../../services/notification.service';
import { TodoCreate, TodoUpdate } from '../../models/todo.model';

@Component({
  selector: 'app-todo-form',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './todo-form.html',
  styleUrls: ['./todo-form.scss']
})
export class TodoFormComponent implements OnInit {
  @ViewChild('todoForm') todoFormRef?: NgForm;
  @ViewChild('titleInput') titleInputRef?: ElementRef;

  isEditMode = false;
  todoId?: number;
  originalTodo: TodoCreate = {
    title: '',
    description: '',
    status: 'pending',
    priority: 'medium'
  };

  todo: TodoCreate = { ...this.originalTodo };
  loading = false;
  submitted = false;
  serverErrors: { field: string; message: string }[] = [];
  minDate: string;

  constructor(
    private todoService: TodoService,
    private notificationService: NotificationService,
    private route: ActivatedRoute,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {
    // Set minimum date to current date/time
    const now = new Date();
    this.minDate = now.toISOString().slice(0, 16);
  }

  ngOnInit() {
    this.route.params.subscribe(params => {
      if (params['id']) {
        this.isEditMode = true;
        this.todoId = +params['id'];
        this.loadTodo();
      } else {
        // Set focus to title input for new todos
        setTimeout(() => {
          this.titleInputRef?.nativeElement.focus();
        }, 100);
      }
    });
  }

  loadTodo() {
    if (!this.todoId) return;

    this.loading = true;
    this.cdr.markForCheck();

    this.todoService.getTodo(this.todoId).subscribe({
      next: (response) => {
        if (response.success) {
          const todo = response.data;
          this.todo = {
            title: todo.title,
            description: todo.description || '',
            status: todo.status,
            priority: todo.priority,
            dueDate: todo.dueDate ? new Date(todo.dueDate) : undefined
          };
          this.originalTodo = { ...this.todo };
        }
        this.loading = false;
        this.cdr.detectChanges();
        
        // Set focus to title after loading
        setTimeout(() => {
          this.titleInputRef?.nativeElement.focus();
        }, 100);
      },
      error: (error) => {
        this.notificationService.error('Failed to load todo: ' + error.message);
        this.loading = false;
        this.cdr.detectChanges();
        this.router.navigate(['/']);
      }
    });
  }

  formatDateForInput(date: Date): string {
    const d = new Date(date);
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 16);
  }

  onDueDateChange(value: string) {
    if (value) {
      const selectedDate = new Date(value);
      const now = new Date();
      
      if (selectedDate < now) {
        this.serverErrors.push({ 
          field: 'dueDate', 
          message: 'Due date cannot be in the past' 
        });
        this.cdr.detectChanges();
        return;
      }
      
      this.todo.dueDate = selectedDate;
    } else {
      this.todo.dueDate = undefined;
    }
    this.clearFieldError('dueDate');
    this.cdr.detectChanges();
  }

  clearDueDate() {
    this.todo.dueDate = undefined;
    this.clearFieldError('dueDate');
    this.cdr.detectChanges();
  }

  setDueDate(days: number) {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + days);
    futureDate.setHours(12, 0, 0, 0); // Set to noon
    this.todo.dueDate = futureDate;
    this.clearFieldError('dueDate');
    this.cdr.detectChanges();
  }

  onSubmit() {
    this.submitted = true;
    this.serverErrors = [];
    this.cdr.markForCheck();

    // Client-side validation
    if (!this.todo.title.trim()) {
      this.serverErrors.push({ field: 'title', message: 'Title is required' });
    }

    if (this.todo.title.length < 3) {
      this.serverErrors.push({ 
        field: 'title', 
        message: 'Title must be at least 3 characters' 
      });
    }

    if (this.todo.title.length > 100) {
      this.serverErrors.push({ 
        field: 'title', 
        message: 'Title cannot exceed 100 characters' 
      });
    }

    if (this.todo.description && this.todo.description.length > 500) {
      this.serverErrors.push({ 
        field: 'description', 
        message: 'Description cannot exceed 500 characters' 
      });
    }

    if (!this.todo.status) {
      this.serverErrors.push({ field: 'status', message: 'Status is required' });
    }

    if (!this.todo.priority) {
      this.serverErrors.push({ field: 'priority', message: 'Priority is required' });
    }

    if (this.todo.dueDate && this.todo.dueDate < new Date()) {
      this.serverErrors.push({ 
        field: 'dueDate', 
        message: 'Due date cannot be in the past' 
      });
    }

    if (this.serverErrors.length > 0) {
      this.notificationService.warning('Please fix the validation errors');
      this.cdr.detectChanges();
      return;
    }

    this.loading = true;
    this.cdr.detectChanges();

    if (this.isEditMode && this.todoId) {
      const updateData: TodoUpdate = { 
        title: this.todo.title.trim(),
        description: this.todo.description?.trim() || '',
        status: this.todo.status,
        priority: this.todo.priority,
        dueDate: this.todo.dueDate
      };

      this.todoService.updateTodo(this.todoId, updateData).subscribe({
        next: () => {
          this.notificationService.success('Todo updated successfully!');
          this.originalTodo = { ...this.todo };
          this.router.navigate(['/']);
          this.cdr.detectChanges();
        },
        error: (error) => {
          this.handleError(error);
          this.loading = false;
          this.cdr.detectChanges();
        }
      });

    } else {
      const createData: TodoCreate = {
        title: this.todo.title.trim(),
        description: this.todo.description?.trim() || '',
        status: this.todo.status,
        priority: this.todo.priority,
        dueDate: this.todo.dueDate
      };

      this.todoService.createTodo(createData).subscribe({
        next: () => {
          this.notificationService.success('Todo created successfully!');
          this.resetForm();
          this.router.navigate(['/']);
          this.cdr.detectChanges();
        },
        error: (error) => {
          this.handleError(error);
          this.loading = false;
          this.cdr.detectChanges();
        }
      });
    }
  }

  private handleError(error: any) {
    this.serverErrors = [];
    
    if (error.error && error.error.errors) {
      // Handle server validation errors
      this.serverErrors = error.error.errors.map((err: any) => ({
        field: err.field || 'general',
        message: err.message || 'Validation error'
      }));
      this.notificationService.error('Please fix the validation errors');
    } else if (error.status === 404) {
      this.notificationService.error('Todo not found');
      this.router.navigate(['/']);
    } else if (error.status === 400) {
      this.notificationService.error('Invalid data submitted');
    } else if (error.status === 401) {
      this.notificationService.error('Please login to continue');
      this.router.navigate(['/login']);
    } else {
      this.notificationService.error('Operation failed: ' + (error.message || 'Unknown error'));
    }
    
    this.cdr.detectChanges();
  }

  resetForm() {
    if (this.isEditMode && this.todoId) {
      // Reset to original values for edit mode
      this.todo = { ...this.originalTodo };
    } else {
      // Clear form for create mode
      this.todo = {
        title: '',
        description: '',
        status: 'pending',
        priority: 'medium',
        dueDate: undefined
      };
    }
    
    this.submitted = false;
    this.serverErrors = [];
    this.todoFormRef?.resetForm(this.todo);
    this.cdr.detectChanges();
    
    // Set focus back to title
    setTimeout(() => {
      this.titleInputRef?.nativeElement.focus();
    }, 100);
  }

  clearServerErrors() {
    this.serverErrors = [];
    this.cdr.detectChanges();
  }

  clearFieldError(field: string) {
    this.serverErrors = this.serverErrors.filter(error => error.field !== field);
    this.cdr.detectChanges();
  }

  isFormDirty(): boolean {
    if (this.isEditMode) {
      return JSON.stringify(this.todo) !== JSON.stringify(this.originalTodo);
    }
    return !!this.todo.title || 
           !!this.todo.description || 
           this.todo.status !== 'pending' || 
           this.todo.priority !== 'medium' || 
           !!this.todo.dueDate;
  }

showFormStatus(): boolean {
  return this.submitted && (this.todoFormRef?.valid ?? false) && this.serverErrors.length === 0;
}


  getFormStatus(): string {
    if (this.isEditMode) {
      return `Ready to update "${this.todo.title.substring(0, 30)}${this.todo.title.length > 30 ? '...' : ''}"`;
    }
    return `Ready to create new todo "${this.todo.title.substring(0, 30)}${this.todo.title.length > 30 ? '...' : ''}"`;
  }

  hasError(field: string): boolean {
    return this.serverErrors.some(error => error.field === field);
  }

  getError(field: string): string {
    const error = this.serverErrors.find(e => e.field === field);
    return error ? error.message : '';
  }
}