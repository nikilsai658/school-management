# SHANTHINIKETHAN SCHOOL - SchoolHub Management System

A React + TypeScript school management application with role-based access and `json-server` as the local data store.

## Run

```bash
npm install
npm run dev:all
```

This starts both:

- `json-server` at `http://localhost:3500` (data stored in `db.json`)
- Vite app at `http://localhost:5173`

## Account Access

| Role | Username | Password |
| --- | --- | --- |
| Admin | `admin` | `admin123` |
| Teacher | `teacher1` | `teacher123` |
| Teacher | `teacher2` | `teacher123` |
| Student | `student1` | `student123` |
| Student | `student2` | `student123` |

## Access

- **Classes** follow the fixed list: Nursery, LKG, UKG, Class 1, Class 2, Class 3, Class 4, and Class 5.
- **Admin** can manage students, teachers, class-subject mappings, attendance, marks, and announcements.
- **Teachers** can take morning attendance for assigned classes and manage scores only for assigned subjects that are mapped to the student's class.
- **Students** can view only their own profile, attendance, class-based marks, progress report, and announcements.

## Scripts

- `npm run dev:all` - run API + frontend together
- `npm run server` - run only json-server
- `npm run dev` - run only frontend
- `npm run build` - typecheck + production build
- `npm run lint` - run ESLint
