import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Employee } from '../models/employee.model';
import { DropdownOption } from '../models/dropdown-option.model';

@Injectable({
  providedIn: 'root'
})
export class EmployeeService {

  private apiUrl = 'http://localhost:3000';

  constructor(private http: HttpClient) {}

  // Employee APIs

  getEmployees(): Observable<Employee[]> {
    return this.http.get<Employee[]>(
      `${this.apiUrl}/employees`
    );
  }

  addEmployee(employee: Employee): Observable<Employee> {
    return this.http.post<Employee>(
      `${this.apiUrl}/employees`,
      employee
    );
  }

  updateEmployee(id: string, employee: Employee): Observable<Employee> {
  return this.http.put<Employee>(
    `${this.apiUrl}/employees/${id}`,
    employee
  );
  }

  deleteEmployee(id: string): Observable<void> {
    return this.http.delete<void>(
      `${this.apiUrl}/employees/${id}`
    );
  }

  // Dropdown APIs

  getDepartments(): Observable<DropdownOption[]> {
    return this.http.get<DropdownOption[]>(
      `${this.apiUrl}/departments`
    );
  }

  getDesignations(): Observable<DropdownOption[]> {
    return this.http.get<DropdownOption[]>(
      `${this.apiUrl}/designations`
    );
  }

  getEmploymentTypes(): Observable<DropdownOption[]> {
    return this.http.get<DropdownOption[]>(
      `${this.apiUrl}/employmentTypes`
    );
  }

  getWorkLocations(): Observable<DropdownOption[]> {
    return this.http.get<DropdownOption[]>(
      `${this.apiUrl}/workLocations`
    );
  }

  getBloodGroups(): Observable<DropdownOption[]> {
    return this.http.get<DropdownOption[]>(
      `${this.apiUrl}/bloodGroups`
    );
  }

  getGenders(): Observable<DropdownOption[]> {
    return this.http.get<DropdownOption[]>(
      `${this.apiUrl}/genders`
    );
  }

  getWorkModes(): Observable<DropdownOption[]> {
    return this.http.get<DropdownOption[]>(
      `${this.apiUrl}/workModes`
    );
  }

  getMaritalStatuses(): Observable<DropdownOption[]> {
    return this.http.get<DropdownOption[]>(
      `${this.apiUrl}/maritalStatuses`
    );
  }

  getSkills(): Observable<DropdownOption[]> {
    return this.http.get<DropdownOption[]>(
      `${this.apiUrl}/skillsList`
    );
  }
}