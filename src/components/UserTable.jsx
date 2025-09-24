import React from 'react'; 

function UserTable({ 
    users = [], 
    onEdit = () => {}, 
    onDelete = () => {}, 
    deletingId = null,
    onSort = () => {},
    sortBy = 'id',
    sortOrder = 'asc'
}) {

    // helper to render header with sort indicator
    function Header({ columnKey, label }) {
    const active = sortBy === columnKey;
    const symbol = active ? (sortOrder === 'asc' ? ' ▲' : ' ▼') : ' (sort) ';
    return (
      <th style={{ cursor: 'pointer', color: active ? 'blue' : 'black', fontWeight: active ? 700 : 400 }} onClick={() => { onSort(columnKey); }}>
        {label}{symbol}
      </th>
    );
  }

    return (
        <div style={{ overflowX: 'auto' }}>
            <table className="table table-striped table-bordered">
                <thead>
                    <tr>
                        <Header columnKey="id" label="ID" />
                        <Header columnKey="firstName" label="First Name" />
                        <Header columnKey="lastName" label="Last Name" />
                        <Header columnKey="email" label="Email" />
                        <Header columnKey="department" label="Department" />
                        <th className="text-center">Actions</th>
                    </tr>
                </thead>
            <tbody>
            {users.length === 0 ? (
                    <tr>
                        <td colSpan={5} className="text-center py-4">No users to display</td>
                    </tr>
            ) : (
                users.map(u => (
                    <tr key={u.id}>
                        <td>{u.id}</td>
                        <td>{u.firstName}</td>
                        <td>{u.lastName}</td>
                        <td>{u.email}</td>
                        <td>{u.department}</td>
                        <td className="text-center">
                            <button className="btn btn-sm btn-outline-primary me-2" onClick={() => onEdit(u)}>Edit</button>
                            <button
                                className="btn btn-sm btn-outline-danger"
                                onClick={() => onDelete(u)}
                                disabled={deletingId === u.id}
                            >
                              {deletingId === u.id ? 'Deleting...' : 'Delete'}
                            </button>
                        </td>
                    </tr>
                ))
            )}
            </tbody>
            </table>
        </div>
    );
} 

export default UserTable