import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';
import { Todo, TodoCreate, TodoUpdate, PaginatedResponse, StatsResponse } from '../models/todo.model';

@Injectable({
  providedIn: 'root'
})
export class TodoService {
  private apiUrl = 'http://localhost:3000/api/todos';

  constructor(private http: HttpClient) {}

  // Get all todos with pagination and filters
  getTodos(
    page: number = 1,
    limit: number = 10,
    filters?: { status?: string; priority?: string; search?: string }
  ): Observable<PaginatedResponse> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('limit', limit.toString());

    if (filters) {
      if (filters.status) params = params.set('status', filters.status);
      if (filters.priority) params = params.set('priority', filters.priority);
      if (filters.search) params = params.set('search', filters.search);
    }

    return this.http.get<PaginatedResponse>(this.apiUrl, { params }).pipe(
      catchError(this.handleError)
    );
  }

  // Get single todo by ID
  getTodo(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${id}`).pipe(
      catchError(this.handleError)
    );
  }

  // Create new todo
  createTodo(todo: TodoCreate): Observable<any> {
    return this.http.post<any>(this.apiUrl, todo).pipe(
      catchError(this.handleError)
    );
  }

  // Update todo
  updateTodo(id: number, todo: TodoUpdate): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${id}`, todo).pipe(
      catchError(this.handleError)
    );
  }

  // Delete todo
  deleteTodo(id: number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/${id}`).pipe(
      catchError(this.handleError)
    );
  }

  // Get statistics
  getStats(): Observable<StatsResponse> {
    return this.http.get<StatsResponse>(`${this.apiUrl}/stats`).pipe(
      catchError(this.handleError)
    );
  }

  // Error handling
  private handleError(error: any) {
    console.error('API Error:', error);
    let errorMessage = 'An error occurred';
    
    if (error.error && error.error.message) {
      errorMessage = error.error.message;
    } else if (error.status === 0) {
      errorMessage = 'Unable to connect to server';
    } else if (error.status === 404) {
      errorMessage = 'Todo not found';
    } else if (error.status === 400) {
      errorMessage = 'Invalid data provided';
    }
    
    return throwError(() => new Error(errorMessage));
  }
}