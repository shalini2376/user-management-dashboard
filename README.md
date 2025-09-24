# User CRUD App (React + Vite + Bootstrap)

A simple web application to **view, add, edit, delete, search, filter, sort, and paginate users**.  
Built as an assignment project to demonstrate CRUD functionality using a mock backend API (`JSONPlaceholder`).

---

## 🚀 Features

- **View Users**: Display a list of users with ID, First Name, Last Name, Email, and Department.
- **Add User**: Add new users via a modal form with validation.
- **Edit User**: Update existing users with prefilled modal forms.
- **Delete User**: Remove users with confirmation prompt.
- **Pagination**: Switch between page sizes of 10, 25, 50, or 100 rows.
- **Search**: Global search across first name, last name, email, and department.
- **Filter**: Open filter modal to apply more specific field-based filters.
- **Sorting**: Sort by any column (ID, first name, last name, email, department).
- **Responsive UI**: Built with React-Bootstrap components for clean layout.
- **Mock Backend**: Integrated with [JSONPlaceholder](https://jsonplaceholder.typicode.com/) `/users` endpoint for simulated REST API calls.

---

## 🛠️ Tech Stack

- [React](https://react.dev/) with [Vite](https://vitejs.dev/) for fast development
- [React-Bootstrap](https://react-bootstrap.github.io/) for styling & responsive UI
- [JSONPlaceholder](https://jsonplaceholder.typicode.com/) as mock REST API
- [Fetch API] for HTTP requests

---

## 📦 Setup Instructions

1. **Clone the repo** (after you push to your GitHub):
   ```bash
   git clone https://github.com/<shalini2376>/user-crud-app.git
   cd user-crud-app

2. Install dependencies:

    npm install

3. Start the dev server:

    npm run dev

4. Open your browser and go to:

    http://localhost:5173/


⚙️ API Notes

The app interacts with https://jsonplaceholder.typicode.com/users.

Important: JSONPlaceholder simulates POST, PUT, and DELETE requests.

Add/Edit/Delete will return success but data is not persisted on server.

The app keeps state updates locally, so changes remain until refresh.


✨ Challenges Faced

1. Controlled inputs resetting:

    Initially, input fields inside the modal weren’t typable because the initial = {} default created a new object on every render, causing the reset useEffect to fire continuously.

    ---> Fixed by adjusting dependencies and handling initial carefully.

2. Sorting vs Pagination order:

    Sorting was applied but not reflected in the visible table slice, since pagination was using filteredUsers instead of sortedUsers.

    ---> Fixed by ensuring the pipeline is: users → filter → sort → paginate.
    
🚀 Possible Improvements (with more time)

Backend persistence: Connect to a real database or a simple Node/Express API for permanent CRUD.

Better UX: Add loading spinners inside the table, toast notifications for success/failure, and inline form validation messages.

Infinite scrolling: Replace pagination with infinite scroll for a modern feel.

Error boundaries: Wrap pages in error boundaries for better crash handling.

Reusable table component: Extract sorting, filtering, and pagination into a generic DataTable component for reusability.


