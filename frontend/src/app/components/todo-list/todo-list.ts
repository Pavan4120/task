import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { TodoService } from '../../services/todo.service';
import { NotificationService } from '../../services/notification.service';
import { Todo } from '../../models/todo.model';

@Component({
  selector: 'app-todo-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './todo-list.html',
  styleUrls: ['./todo-list.scss']
})
export class TodoListComponent implements OnInit {
  todos: Todo[] = [];
  loading = false;
  currentPage = 1;
  itemsPerPage = 10;
  totalItems = 0;
  totalPages = 0;

  statusFilter: string = '';
  priorityFilter: string = '';
  searchTerm: string = '';

  stats = {
    total: 0,
    today: 0,
    byStatus: {} as { [key: string]: number }
  };

  constructor(
    private todoService: TodoService,
    private notificationService: NotificationService,
    private cdr: ChangeDetectorRef   // ⭐ REQUIRED for Zoneless mode
  ) {}

  ngOnInit() {
    this.loadTodos();
    this.loadStats();
  }

  loadTodos() {
    this.loading = true;
    this.cdr.markForCheck();

    const filters: any = {};
    if (this.statusFilter) filters.status = this.statusFilter;
    if (this.priorityFilter) filters.priority = this.priorityFilter;
    if (this.searchTerm) filters.search = this.searchTerm;

    this.todoService.getTodos(this.currentPage, this.itemsPerPage, filters).subscribe({
      next: (response) => {
        this.todos = response.data;
        this.totalItems = response.pagination.total;
        this.totalPages = response.pagination.pages;
        this.loading = false;

        this.cdr.detectChanges();  // ⭐ force UI update
      },
      error: (error) => {
        this.notificationService.error('Failed to load todos: ' + error.message);
        this.loading = false;

        this.cdr.detectChanges();
      }
    });
  }

  loadStats() {
    this.todoService.getStats().subscribe({
      next: (response) => {
        this.stats = response.data;

        this.cdr.detectChanges(); // ⭐ update UI
      },
      error: (error) => {
        console.error('Failed to load stats:', error);
        this.cdr.detectChanges();
      }
    });
  }

  onPageChange(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.loadTodos();
    }
  }

  onFilterChange() {
    this.currentPage = 1;
    this.loadTodos();
  }

  onSearch() {
    this.currentPage = 1;
    this.loadTodos();
  }

  clearFilters() {
    this.statusFilter = '';
    this.priorityFilter = '';
    this.searchTerm = '';
    this.currentPage = 1;

    this.loadTodos();
    this.cdr.detectChanges();
  }

  deleteTodo(id: number) {
    if (confirm('Are you sure you want to delete this todo?')) {
      this.todoService.deleteTodo(id).subscribe({
        next: () => {
          this.notificationService.success('Todo deleted successfully');
          this.loadTodos();
          this.loadStats();
          this.cdr.detectChanges();
        },
        error: (error) => {
          this.notificationService.error('Failed to delete todo: ' + error.message);
          this.cdr.detectChanges();
        }
      });
    }
  }

  getPriorityClass(priority: string): string {
    switch (priority) {
      case 'high': return 'priority-high';
      case 'medium': return 'priority-medium';
      case 'low': return 'priority-low';
      default: return '';
    }
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'pending': return 'status-pending';
      case 'in-progress': return 'status-in-progress';
      case 'completed': return 'status-completed';
      default: return '';
    }
  }

  formatDate(dateInput: string | Date): string {
    const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
    return date.toLocaleDateString() + ' ' +
      date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  getEndIndex(): number {
    const end = this.currentPage * this.itemsPerPage;
    return Math.min(end, this.totalItems);
  }

  getPriorityBadge(priority: string): string {
    switch (priority) {
      case 'high': return 'danger';
      case 'medium': return 'warning';
      case 'low': return 'success';
      default: return 'secondary';
    }
  }

  getStatusCount(status: string): number {
    return this.stats.byStatus[status] || 0;
  }

  getPagesArray(): number[] {
    return Array(this.totalPages).fill(0).map((x, i) => i + 1);
  }
}
