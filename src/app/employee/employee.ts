import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {FormArray,FormBuilder, FormGroup,ReactiveFormsModule, Validators} from '@angular/forms';
import { forkJoin } from 'rxjs';
import { Employee } from '../models/employee.model';
import { DropdownOption } from '../models/dropdown-option.model';
import { EmployeeService } from '../services/employee.service';

@Component({
  selector: 'app-employee',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule
  ],
  templateUrl: './employee.html',
  styleUrl: './employee.css'
})
export class EmployeeComponent implements OnInit {

  employees: Employee[] = [];

  departments: DropdownOption[] = [];
  designations: DropdownOption[] = [];
  employmentTypes: DropdownOption[] = [];
  workLocations: DropdownOption[] = [];
  bloodGroups: DropdownOption[] = [];
  genders: DropdownOption[] = [];
  workModes: DropdownOption[] = [];
  maritalStatuses: DropdownOption[] = [];
  skillsList: DropdownOption[] = [];

  showForm = false;

  isEditMode = false;
  editingEmployeeId: string | null = null;

  employeeFormArray: FormArray;

  constructor(
    private fb: FormBuilder,
    private employeeService: EmployeeService
  ) {
    this.employeeFormArray = this.fb.array([]);
  }

  ngOnInit(): void {
    this.loadEmployees();
    this.loadDropdowns();
  }

  loadEmployees(): void {
    this.employeeService.getEmployees().subscribe({
      next: (data) => {
        this.employees = data;
      },
      error: (error) => {
        console.error('Error loading employees:', error);
      }
    });
  }

  loadDropdowns(): void {

    forkJoin({
      departments: this.employeeService.getDepartments(),
      designations: this.employeeService.getDesignations(),
      employmentTypes: this.employeeService.getEmploymentTypes(),
      workLocations: this.employeeService.getWorkLocations(),
      bloodGroups: this.employeeService.getBloodGroups(),
      genders: this.employeeService.getGenders(),
      workModes: this.employeeService.getWorkModes(),
      maritalStatuses: this.employeeService.getMaritalStatuses(),
      skills: this.employeeService.getSkills()
    }).subscribe({
      next: (data) => {

        this.departments = data.departments;
        this.designations = data.designations;
        this.employmentTypes = data.employmentTypes;
        this.workLocations = data.workLocations;
        this.bloodGroups = data.bloodGroups;
        this.genders = data.genders;
        this.workModes = data.workModes;
        this.maritalStatuses = data.maritalStatuses;
        this.skillsList = data.skills;

      },
      error: (error) => {
        console.error('Error loading dropdowns:', error);
      }
    });

  }

  createEmployeeForm(): FormGroup {
    return this.fb.group({
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],

      email: [
        '',
        [
          Validators.required,
          Validators.email
        ]
      ],
      phone: ['', Validators.required],
      dob: [''],
      joiningDate: [''],
      salary: [0],
      experienceYears: [0],
      address: [''],
      zipCode: [''],
      department: ['', Validators.required],
      designation: ['', Validators.required],
      employmentType: ['', Validators.required],
      workLocation: ['', Validators.required],
      bloodGroup: [''],
      gender: [''],
      workMode: [''],
      maritalStatus: [''],
      profilePicture: [''],
      resumeDocument: [''],
      isActive: [true],
      skills: this.fb.array([])

    });

  }

 addEmployeeForm(): void {
  if (this.employeeFormArray.length > 0) {
    return;
  }
  this.showForm = true;
  this.employeeFormArray.push(
    this.createEmployeeForm()
  );
  }

  get employeeForms(): FormGroup[] {
    return this.employeeFormArray.controls as FormGroup[];

  }

  getSkills(index: number): FormArray {
    return this.employeeForms[index]
      .get('skills') as FormArray;

  }

  addSkill(employeeIndex: number): void {
    this.getSkills(employeeIndex).push(
      this.fb.control('')
    );

  }

  removeEmployeeForm(index: number): void {
  this.employeeFormArray.removeAt(index);
  if (this.employeeFormArray.length === 0) {
    this.showForm = false;
  }

  }

  submitEmployee(index: number): void {
  const form = this.employeeForms[index];
  if (form.invalid) {
    form.markAllAsTouched();
    return;
  }

  const employee: Employee = form.value;
  if (this.isEditMode && this.editingEmployeeId) {
    this.employeeService.updateEmployee(this.editingEmployeeId, employee).subscribe({
        next: (updatedEmployee) => {
          const employeeIndex = this.employees.findIndex( e => e.id === this.editingEmployeeId );
          if (employeeIndex !== -1) {
            this.employees[employeeIndex] = updatedEmployee;
          }
          this.employeeFormArray.clear();
          this.showForm = false;
          this.isEditMode = false;
          this.editingEmployeeId = null;
        },

        error: (error) => {
          console.error('Error updating employee:', error);
        }
      });
  } else {
    this.employeeService.addEmployee(employee) .subscribe({
        next: (data) => {
          this.employees.push(data);
          this.employeeFormArray.clear();
          this.showForm = false;
        },

        error: (error) => {
          console.error('Error adding employee:', error);
        }
      });
  }
}

  editEmployee(employee: Employee): void {
  this.isEditMode = true;
  this.editingEmployeeId = employee.id!;
  this.showForm = true;
  this.employeeFormArray.clear();
  const form = this.createEmployeeForm();

  form.patchValue({
    firstName: employee.firstName,
    lastName: employee.lastName,
    email: employee.email,
    phone: employee.phone,
    dob: employee.dob,
    joiningDate: employee.joiningDate,
    salary: employee.salary,
    experienceYears: employee.experienceYears,
    address: employee.address,
    zipCode: employee.zipCode,
    department: employee.department,
    designation: employee.designation,
    employmentType: employee.employmentType,
    workLocation: employee.workLocation,
    bloodGroup: employee.bloodGroup,
    gender: employee.gender,
    workMode: employee.workMode,
    maritalStatus: employee.maritalStatus,
    profilePicture: employee.profilePicture,
    resumeDocument: employee.resumeDocument,
    isActive: employee.isActive
  });

  this.employeeFormArray.push(form);
  }
  
  deleteEmployee(id: string): void {
  this.employeeService.deleteEmployee(id).subscribe({
    next: () => {
      this.employees = this.employees.filter(
        employee => employee.id !== id
      );
    },
    error: (error) => {
      console.error('Error deleting employee:', error);
    }
  });
}

}