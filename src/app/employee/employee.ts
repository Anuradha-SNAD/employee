import { ChangeDetectorRef, Component, OnDestroy, OnInit, TemplateRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgbModal, NgbModalRef, NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { forkJoin, Subject, takeUntil } from 'rxjs';
import { Employee } from '../models/employee.model';
import { DropdownOption } from '../models/dropdown-option.model';
import { EmployeeService } from '../services/employee.service';

@Component({
  selector: 'app-employee',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, NgbModule],
  templateUrl: './employee.html',
  styleUrl: './employee.css'
})
export class EmployeeComponent implements OnInit, OnDestroy {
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
  employeeFormArray!: FormArray;
  isEditMode = false;
  editingEmployeeId: string | null = null;
  submitted = false;
  isSaving = false;
  isDeleting = false;
  successMessage = '';
  errorMessage = '';
  private destroy$ = new Subject<void>();
  private modalRef?: NgbModalRef;

  constructor(private fb: FormBuilder, private employeeService: EmployeeService, private modalService: NgbModal, private cdr: ChangeDetectorRef) {

  }

  ngOnInit(): void {
    this.employeeFormArray = this.fb.array([]);
    this.resetForm();
    this.loadEmployees();
    this.loadDropdowns();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  get employeeForms(): FormGroup[] {
    return this.employeeFormArray.controls as FormGroup[];
  }

  getSkills(index: number): FormArray {
    return this.employeeForms[index].get('skills') as FormArray;
  }

  createEmployeeForm(): FormGroup {
    return this.fb.group({
      employeeCode: ['', [Validators.required, Validators.minLength(3)]],
      firstName: ['', [Validators.required, Validators.minLength(2)]],
      lastName: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.required, Validators.pattern(/^[0-9]{10}$/)]],
      dob: ['', Validators.required],
      joiningDate: ['', Validators.required],
      salary: [0, [Validators.required, Validators.min(1)]],
      experienceYears: [0, [Validators.required, Validators.min(0)]],
      address: ['', Validators.required],
      zipCode: ['', [Validators.required, Validators.pattern(/^[0-9]{5,6}$/)]],
      department: ['', Validators.required],
      designation: ['', Validators.required],
      employmentType: ['', Validators.required],
      workLocation: ['', Validators.required],
      bloodGroup: ['', Validators.required],
      gender: ['', Validators.required],
      workMode: ['', Validators.required],
      maritalStatus: ['', Validators.required],
      profilePicture: [''],
      resumeDocument: [''],
      isActive: [true],
      skills: this.fb.array([])
    });
  }

loadEmployees(): void {
  this.employeeService.getEmployees().pipe(takeUntil(this.destroy$)).subscribe({ 
    next: (data) => {
       this.employees = data ?? []; this.cdr.detectChanges();
    }, 
    error: (error) => { 
      console.error('GET /employees error:', error); this.employees = []; this.errorMessage = 'Unable to load employee data.'; this.cdr.detectChanges(); 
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
    }).pipe(takeUntil(this.destroy$)).subscribe({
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
        console.error(error);
        this.errorMessage = 'Unable to load dropdown data.';
      }
    });
  }

  resetForm(): void {
    this.employeeFormArray.clear();
    this.employeeFormArray.push(this.createEmployeeForm());
    this.submitted = false;
    this.isSaving = false;
  }

  openAddModal(content: TemplateRef<unknown>): void {
    this.isEditMode = false;
    this.editingEmployeeId = null;
    this.successMessage = '';
    this.errorMessage = '';
    this.resetForm();
    this.modalRef = this.modalService.open(content, { size: 'xl', centered: true, backdrop: 'static' });
  }

  openEditModal(employee: Employee, content: TemplateRef<unknown>): void {
    this.isEditMode = true;
    this.editingEmployeeId = employee.id ?? null;
    this.successMessage = '';
    this.errorMessage = '';
    this.resetForm();
    const form = this.employeeForms[0];
    form.patchValue({
      employeeCode: employee.employeeCode ?? employee.id ?? '',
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
      profilePicture: employee.profilePicture ?? '',
      resumeDocument: employee.resumeDocument ?? '',
      isActive: employee.isActive
    });
    const skills = this.getSkills(0);
    skills.clear();
    (employee.skills ?? []).forEach(skill => skills.push(this.fb.control(skill)));
    this.modalRef = this.modalService.open(content, { size: 'xl', centered: true, backdrop: 'static' });
  }

  addSkill(index: number): void {
    this.getSkills(index).push(this.fb.control('', Validators.required));
  }

  removeSkill(index: number, skillIndex: number): void {
    this.getSkills(index).removeAt(skillIndex);
  }

  submitEmployee(): void {
    this.submitted = true;
    const form = this.employeeForms[0];
    if (form.invalid) {
      form.markAllAsTouched();
      return;
    }
    this.isSaving = true;
    const employee: Employee = form.getRawValue();
    if (this.isEditMode && this.editingEmployeeId) {
      this.employeeService.updateEmployee(this.editingEmployeeId, employee).pipe(takeUntil(this.destroy$)).subscribe({
        next: () => {
          this.modalRef?.close();
          this.resetForm();
          this.isSaving = false;
          this.isEditMode = false;
          this.editingEmployeeId = null;
          this.successMessage = 'Employee updated successfully.';
          this.loadEmployees();
        },
        error: (error) => {
          console.error(error);
          this.isSaving = false;
          this.errorMessage = 'Unable to update employee.';
        }
      });
    } else {
      this.employeeService.addEmployee(employee).pipe(takeUntil(this.destroy$)).subscribe({
        next: () => {
          this.modalRef?.close();
          this.resetForm();
          this.isSaving = false;
          this.successMessage = 'Employee added successfully.';
          this.loadEmployees();
        },
        error: (error) => {
          console.error(error);
          this.isSaving = false;
          this.errorMessage = 'Unable to add employee.';
        }
      });
    }
  }

  confirmDelete(employee: Employee, content: TemplateRef<unknown>): void {
    this.modalService.open(content, { centered: true });
    this.deleteEmployeeId = employee.id ?? null;
  }

  deleteEmployeeId: string | null = null;

  deleteEmployee(): void {
    if (!this.deleteEmployeeId) {
      return;
    }
    this.isDeleting = true;
    this.employeeService.deleteEmployee(this.deleteEmployeeId).pipe(takeUntil(this.destroy$)).subscribe({
      next: () => {
        this.isDeleting = false;
        this.modalService.dismissAll();
        this.deleteEmployeeId = null;
        this.successMessage = 'Employee deleted successfully.';
        this.loadEmployees();
      },
      error: (error) => {
        console.error(error);
        this.isDeleting = false;
        this.errorMessage = 'Unable to delete employee.';
      }
    });
  }

  getControlError(index: number, controlName: string): string {
    const control = this.employeeForms[index].get(controlName);
    if (!control || (!control.touched && !this.submitted)) {
      return '';
    }
    if (control.hasError('required')) {
      return `${this.getFieldLabel(controlName)} is required.`;
    }
    if (control.hasError('email')) {
      return 'Enter a valid email address.';
    }
    if (control.hasError('pattern')) {
      return controlName === 'phone' ? 'Phone number must contain 10 digits.' : 'Enter a valid value.';
    }
    if (control.hasError('minlength')) {
      return `${this.getFieldLabel(controlName)} is too short.`;
    }
    if (control.hasError('min')) {
      return `${this.getFieldLabel(controlName)} must be greater than zero.`;
    }
    return '';
  }

  getFieldLabel(controlName: string): string {
    const labels: Record<string, string> = { employeeCode: 'Employee code', firstName: 'First name', lastName: 'Last name', email: 'Email', phone: 'Phone', dob: 'Date of birth', joiningDate: 'Joining date', salary: 'Salary', experienceYears: 'Experience', address: 'Address', zipCode: 'Zip code', department: 'Department', designation: 'Designation', employmentType: 'Employment type', workLocation: 'Work location', bloodGroup: 'Blood group', gender: 'Gender', workMode: 'Work mode', maritalStatus: 'Marital status' };
    return labels[controlName] ?? controlName;
  }

  isInvalid(index: number, controlName: string): boolean {
    const control = this.employeeForms[index].get(controlName);
    return !!control && control.invalid && (control.touched || this.submitted);
  }
}