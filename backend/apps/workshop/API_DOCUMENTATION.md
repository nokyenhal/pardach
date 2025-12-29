# Workshop API Documentation - Phase 1

## Overview
This document describes the enhanced Workshop API endpoints for Phase 1 implementation, including new models for structured order management, print processes, and business relationships.

## Models

### Business
Represents a business/organization that can have multiple users with different roles.

**Fields:**
- `name`: Business name (CharField, max_length=200)
- `code`: Unique business code (SlugField, max_length=60)
- `description`: Business description (TextField, optional)
- `address`: Business address (TextField, optional)
- `phone`: Business phone (CharField, max_length=20, optional)
- `email`: Business email (EmailField, optional)
- `is_active`: Active status (BooleanField, default=True)

### BusinessUser
Represents the relationship between users and businesses with specific roles.

**Fields:**
- `business`: ForeignKey to Business
- `user`: ForeignKey to User
- `role`: Role choice (set_designer, printer, heat_press_operator, laser_operator, qc_inspector, packer, courier, manager)
- `payment_type`: Payment type (percent, monthly, per_task)
- `payment_rate`: Payment rate (DecimalField, optional)
- `is_active`: Active status (BooleanField, default=True)

### WorkOrder (Enhanced)
Enhanced work order with new fields for better order management.

**New Fields:**
- `order_type`: Order type (print, sublimation, embroidery, laser_engrave, custom)
- `customer`: Individual customer (ForeignKey to User, optional)
- `business_customer`: Business customer (ForeignKey to Business, optional)
- `notes`: Structured JSON data for wizard data (JSONField)

**Notes Structure:**
```json
{
  "measurements": {
    "width": 60,
    "length": 100,
    "sleeve_length": 60
  },
  "selections": [
    {
      "piece": "front",
      "section": "zih",
      "familyId": 12,
      "designId": 345,
      "repeat": 3,
      "gap_mm": 10
    }
  ],
  "options": {
    "rekab": "inside",
    "cutting_required": true
  }
}
```

### PrintProcess (New)
Represents individual print stages and processes for a work order.

**Fields:**
- `work_order`: ForeignKey to WorkOrder
- `stage`: Process stage (setdesign, paper_print, heat_press, manual_print, laser_engrave, qc, pack)
- `business_responsible`: Business responsible for this stage (ForeignKey to Business, optional)
- `assigned_to`: User assigned to this stage (ForeignKey to User, optional)
- `status`: Process status (pending, in_progress, completed, failed, cancelled)
- `input_file`: Input file (FileField, optional)
- `output_file`: Output file (FileField, optional)
- `meta`: Stage parameters (JSONField)
- `order_index`: Process order (PositiveIntegerField)
- `started_at`: Start time (DateTimeField, optional)
- `completed_at`: Completion time (DateTimeField, optional)

### Task (Enhanced)
Enhanced task model with new fields.

**New Fields:**
- `stage`: Aligned with PRINT_STAGE_CHOICES
- `meta`: Additional task data (JSONField)

### TaskFile (Enhanced)
Enhanced task file model with structured file types.

**New Fields:**
- `kind`: File type choices (input, output, preview, qc_photo, document, template)

## API Endpoints

### Business Management

#### GET /api/workshop/businesses/
List all businesses.

**Response:**
```json
[
  {
    "id": 1,
    "name": "کارگاه چاپ پارس",
    "code": "pars-print",
    "description": "کارگاه تخصصی چاپ و سابلیمیشن",
    "address": "تهران، خیابان ولیعصر",
    "phone": "02112345678",
    "email": "info@parsprint.com",
    "is_active": true,
    "created_at": "2025-01-11T10:00:00Z",
    "updated_at": "2025-01-11T10:00:00Z"
  }
]
```

#### POST /api/workshop/businesses/
Create a new business.

**Request Body:**
```json
{
  "name": "کارگاه چاپ پارس",
  "code": "pars-print",
  "description": "کارگاه تخصصی چاپ و سابلیمیشن",
  "address": "تهران، خیابان ولیعصر",
  "phone": "02112345678",
  "email": "info@parsprint.com"
}
```

### Business User Management

#### GET /api/workshop/business-users/
List all business user relationships.

**Response:**
```json
[
  {
    "id": 1,
    "business": 1,
    "business_name": "کارگاه چاپ پارس",
    "user": 1,
    "user_username": "designer1",
    "role": "set_designer",
    "payment_type": "percent",
    "payment_rate": "15.00",
    "is_active": true,
    "joined_at": "2025-01-11T10:00:00Z"
  }
]
```

#### POST /api/workshop/business-users/
Create a new business user relationship.

**Request Body:**
```json
{
  "business": 1,
  "user": 1,
  "role": "set_designer",
  "payment_type": "percent",
  "payment_rate": 15.0
}
```

### Work Order Management

#### GET /api/workshop/work-orders/
List all work orders with related data.

**Response:**
```json
[
  {
    "id": 1,
    "workshop": 1,
    "workshop_name": "کارگاه اصلی",
    "set_design": null,
    "order_type": "sublimation",
    "customer": 1,
    "customer_username": "customer1",
    "business_customer": 1,
    "business_customer_name": "کارگاه چاپ پارس",
    "title": "سفارش چاپ تیشرت",
    "status": "queued",
    "priority": 50,
    "due_date": "2025-01-18",
    "notes": {
      "measurements": {"width": 60, "length": 100},
      "selections": [{"piece": "front", "designId": 123, "repeat": 3}],
      "options": {"rekab": "inside"}
    },
    "created_by": 1,
    "created_at": "2025-01-11T10:00:00Z",
    "updated_at": "2025-01-11T10:00:00Z",
    "tasks": [],
    "processes": []
  }
]
```

#### POST /api/workshop/work-orders/
Create a new work order.

**Request Body:**
```json
{
  "workshop": 1,
  "order_type": "sublimation",
  "customer": 1,
  "business_customer": 1,
  "title": "سفارش چاپ تیشرت",
  "priority": 50,
  "due_date": "2025-01-18",
  "notes": {
    "measurements": {
      "dress_width": 60,
      "dress_length": 100,
      "sleeve_length": 60
    },
    "selections": [
      {
        "piece": "front",
        "section": "zih",
        "familyId": 12,
        "designId": 345,
        "repeat": 3,
        "gap_mm": 10
      },
      {
        "piece": "sleeve_left",
        "section": "border",
        "designId": 222,
        "repeat": 10
      }
    ],
    "options": {
      "rekab": "inside",
      "cutting_required": true
    }
  }
}
```

### Print Process Management

#### GET /api/workshop/processes/
List all print processes.

**Response:**
```json
[
  {
    "id": 1,
    "work_order": 1,
    "stage": "paper_print",
    "business_responsible": 1,
    "business_name": "کارگاه چاپ پارس",
    "assigned_to": 1,
    "assigned_username": "printer1",
    "status": "pending",
    "input_file": null,
    "output_file": null,
    "meta": {
      "paper_width_mm": 1050,
      "density": "high"
    },
    "order_index": 1,
    "started_at": null,
    "completed_at": null,
    "notes": ""
  }
]
```

#### POST /api/workshop/processes/
Create a new print process.

**Request Body:**
```json
{
  "work_order": 1,
  "stage": "paper_print",
  "business_responsible": 1,
  "assigned_to": 1,
  "order_index": 1,
  "meta": {
    "paper_width_mm": 1050,
    "density": "high"
  }
}
```

#### POST /api/workshop/processes/{id}/start/
Start a print process.

**Response:**
```json
{
  "id": 1,
  "status": "in_progress",
  "started_at": "2025-01-11T10:30:00Z"
}
```

#### POST /api/workshop/processes/{id}/complete/
Complete a print process.

**Response:**
```json
{
  "id": 1,
  "status": "completed",
  "completed_at": "2025-01-11T11:00:00Z"
}
```

#### POST /api/workshop/processes/{id}/fail/
Mark a print process as failed.

**Response:**
```json
{
  "id": 1,
  "status": "failed"
}
```

### Task Management

#### GET /api/workshop/tasks/
List all tasks with related data.

**Response:**
```json
[
  {
    "id": 1,
    "work_order": 1,
    "name": "چاپ تیشرت",
    "stage": "manual_print",
    "status": "todo",
    "assigned_to": 1,
    "order_index": 1,
    "started_at": null,
    "finished_at": null,
    "notes": "",
    "meta": {
      "ink_type": "water_based",
      "temperature": 180
    },
    "files": [],
    "reports": []
  }
]
```

#### POST /api/workshop/tasks/
Create a new task.

**Request Body:**
```json
{
  "work_order": 1,
  "name": "چاپ تیشرت",
  "stage": "manual_print",
  "assigned_to": 1,
  "order_index": 1,
  "meta": {
    "ink_type": "water_based",
    "temperature": 180
  }
}
```

#### POST /api/workshop/tasks/{id}/begin/
Start a task.

#### POST /api/workshop/tasks/{id}/done/
Complete a task.

#### POST /api/workshop/tasks/{id}/hold/
Hold a task.

### Task File Management

#### GET /api/workshop/task-files/
List all task files.

#### POST /api/workshop/task-files/
Upload a task file.

**Request Body (multipart/form-data):**
```
task: 1
kind: output
file: [binary file data]
note: فایل خروجی چاپ
```

## Validation Rules

### Process Sequence Validation
- `heat_press` can only start after `paper_print` is completed
- `qc` can only start after at least one production stage is completed
- `pack` can only start after `qc` is completed

### Stage Assignment Validation
- `setdesign` must be assigned to a user with `set_designer` role
- `paper_print` and `manual_print` must be assigned to a user with `printer` role
- `heat_press` must be assigned to a user with `heat_press_operator` role
- `laser_engrave` must be assigned to a user with `laser_operator` role
- `qc` must be assigned to a user with `qc_inspector` role
- `pack` must be assigned to a user with `packer` role

### Work Order Notes Validation
- Must contain `measurements`, `selections`, and `options` fields
- `selections` must be an array of objects with `piece` and `designId` fields
- `options.rekab` must be either "inside" or "outside"

### Process Meta Validation
- `paper_print`: `paper_width_mm` must be positive, `density` must be low/medium/high
- `heat_press`: `temperature` must be between 100-300, `pressure` and `time_seconds` must be positive
- `laser_engrave`: `power` must be between 0-100, `speed` must be positive

### Task Meta Validation
- `manual_print`: `ink_type` must be water_based/plastisol/discharge, `temperature` must be 150-200
- `qc`: `passed` must be boolean, `defects` must be array

## Automatic Process Creation

When a WorkOrder is created, PrintProcesses are automatically created based on the order type:

### Sublimation Process Sequence:
1. setdesign
2. paper_print
3. heat_press
4. qc
5. pack

### Laser Engrave Process Sequence:
1. setdesign
2. laser_engrave
3. qc
4. pack

### Regular Print Process Sequence:
1. setdesign
2. manual_print
3. qc
4. pack

## Notifications

The system automatically creates notifications for:
- Task completion
- Process completion/failure
- Work order status changes

## Permissions

### IsBusinessMember
Allows editing only for members of the business responsible for the stage/order.

### IsAssignedOperator
Allows operators to only PATCH their own assigned tasks.

### IsCustomerOrOwner
Allows customers to only view their own work orders.

## Example Usage

### Creating a Sublimation Order
```bash
curl -X POST http://localhost:8000/api/workshop/work-orders/ \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "workshop": 1,
    "order_type": "sublimation",
    "customer": 1,
    "title": "سفارش چاپ تیشرت",
    "priority": 50,
    "due_date": "2025-01-18",
    "notes": {
      "measurements": {"width": 60, "length": 100},
      "selections": [{"piece": "front", "designId": 123, "repeat": 3}],
      "options": {"rekab": "inside"}
    }
  }'
```

### Starting a Print Process
```bash
curl -X POST http://localhost:8000/api/workshop/processes/1/start/ \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Uploading Task File
```bash
curl -X POST http://localhost:8000/api/workshop/task-files/ \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "task=1" \
  -F "kind=output" \
  -F "file=@output_file.pdf" \
  -F "note=فایل خروجی چاپ"
```
