import React, {useEffect, useState, useMemo} from 'react';
import { deleteUser, getUsers } from '../services/apiService';
import UserTable from '../components/UserTable';
import FilterModal from '../components/FilterModal';
import { expandUsers } from '../utils/synthesizeUsers';
import { Button, Form } from 'react-bootstrap';
import useDebounce from '../utils/useDebounce';
import AddEditUserModal from '../components/AddEditUserModal';


function UserPage(){
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [deletingId, setDeletingId] = useState(null);

    // paging state
    const [pageSize, setPageSize] = useState(10); 
    const [currentPage, setCurrentPage] = useState(1); // 1-based

    // search + filter state
    const [searchTerm, setSearchTerm] = useState('');
    const debouncedSearch = useDebounce(searchTerm, 300);
    const [filter, setFilter] = useState({ firstName: '', lastName: '', email: '', department: '' });
    const [showFilter, setShowFilter] = useState(false);

    // sorting state
    const [sortBy, setSortBy] = useState('id'); // default sort column
    const [sortOrder, setSortOrder] = useState('asc'); // 'asc' | 'desc'

    // add-modal-state
    const [showAddModal, setShowAddModal] = useState(false);
    const [editingUser, setEditingUser] = useState(null); // will hold the user object being edited
    const [showEditModal, setShowEditModal] = useState(false);


    useEffect(() => {
        let mounted = true;

        (async () => {
            try{
                const res = await getUsers();
                if (!mounted) return;
                if (!res.ok) {
                    setError(res.error || 'Failed to load Users');
                    setUsers([]);
                } else {
                    const fetched = res.data || [];
                    // Expand to 100 users for testing (you can change 100 -> 50 etc)
                    const expanded = expandUsers(fetched, 100);
                    setUsers(expanded);
                }
            } catch(err) {
                if (!mounted) return;
                setError(String(err));
                setUsers([]);
            } finally {
                if (!mounted) return;
                setLoading(false);
            }
        })();
        return () => { mounted = false; };
    }, []);

    // reset page when filters/search/pageSize change
    useEffect(() => setCurrentPage(1), [debouncedSearch, filter, pageSize]);

    // Filtering logic (apply search and filter before pagination)
    const filteredUsers = useMemo(() => {
    const needle = (debouncedSearch || '').trim().toLowerCase();

    const out = users.filter(u => {
    if (needle) {
      const hay = `${u.firstName} ${u.lastName} ${u.email} ${u.department}`.toLowerCase();
      if (!hay.includes(needle)) return false;
    }
    if (filter.firstName && !u.firstName.toLowerCase().includes(filter.firstName.toLowerCase())) return false;
    if (filter.lastName && !u.lastName.toLowerCase().includes(filter.lastName.toLowerCase())) return false;
    if (filter.email && !u.email.toLowerCase().includes(filter.email.toLowerCase())) return false;
    if (filter.department && !u.department.toLowerCase().includes(filter.department.toLowerCase())) return false;
    return true;
  });
  return out;
}, [users, debouncedSearch, filter]);

    // Sorting: sort the filtered array BEFORE pagination
    const sortedUsers = useMemo(() => {
    // make a shallow copy before sorting to avoid mutating original
    const arr = filteredUsers.slice();
    const direction = sortOrder === 'asc' ? 1 : -1;

    arr.sort((a, b) => {
      const va = (a[sortBy] ?? '').toString().toLowerCase();
      const vb = (b[sortBy] ?? '').toString().toLowerCase();

      // numeric fallback for id
      if (sortBy === 'id') {
        return direction * ((Number(a.id) || 0) - (Number(b.id) || 0));
      }

      if (va < vb) return -1 * direction;
      if (va > vb) return 1 * direction;
      return 0;
    });
    // console.log('sortedUsers computed -> sortBy,sortOrder', sortBy, sortOrder, 'first id:', arr[0]?.id);
    return arr;
  }, [filteredUsers, sortBy, sortOrder]);

    // pagination derived from the sorted list
    const totalItems = sortedUsers.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));

    // If currentPage is out of range after users change or pageSize change, clamp it
    useEffect(() => {
        if (currentPage > totalPages) setCurrentPage(totalPages);
        if (currentPage < 1) setCurrentPage(1);
    }, [currentPage, totalPages]);

    // Visible slice 
    const visibleUsers = useMemo(() => {
        const start = (currentPage - 1) * pageSize;
        return sortedUsers.slice(start, start + pageSize);
    }, [sortedUsers, currentPage, pageSize]);                                                                            

    // Delete handler
    async function handleDelete(user) {
        const ok = window.confirm(`Delete user ${user.firstName} ${user.lastName}?`);
        if (!ok) return;

        try{
            setDeletingId(user.id);
            const res = await deleteUser(user.id);
            if (!res.ok){
                alert('Delete failed: ' + (res.error || 'Unknown error'));
                return;
            }

            // remove from local state (JSONPlaceholder simulates delete)
            setUsers(prev => prev.filter(u => u.id !== user.id));
        }catch (err) {
            console.log(err);
            alert('Delete failed: ' + String(err));
        } finally {
            setDeletingId(null);
        }
    }

    // Edit handler
    function handleEdit(user) {
        setEditingUser(user);
        setShowEditModal(true);
    }

    // Sorting toggle handler passed to UserTable
    function handleSort(column) {
        console.log('handleSort called for', column);
        if (sortBy === column) {
        // toggle order
        setSortOrder(prev => (prev === 'asc' ? 'desc' : 'asc'));
        } else {
        setSortBy(column);
        setSortOrder('asc');
        }
        // reset to page 1 when sorting changes
        setCurrentPage(1);
    }

    if (loading) return <div className='p-4'>Loading Users...</div>
    if (error) return <div className='p-4 text-danger'>Error: {String(error)}</div>


    // Helper to render page numbers 
    function renderPageNumber(){
        // console.log(currentPage, totalPages)
        const items = [];
        for (let p = 1; p <= totalPages; p += 1){
            items.push(
                <li key={p} className={`page-item ${p === currentPage ? 'active' : ''}`}>
                    <button className="page-link" onClick={() => setCurrentPage(p)}>{p}</button>
                </li>
            )
        }
        return items;
    }

    const showingStart = totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1;
    const showingEnd = Math.min(totalItems, (currentPage - 1) * pageSize + pageSize);

    return (
        <div className="p-4 ">
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h3>User List</h3>

                {/* Global search input */}
                <Form.Control
                    placeholder="Search (name, email, department)..."
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    style={{ width: 320 }}
                    className="me-2"
                />

                {/* Filter button */}
                    <Button variant="outline-secondary" onClick={() => setShowFilter(true)}>Filter</Button>
                <div>
                    <Button onClick={() => setShowAddModal(true) } variant="primary">Add User</Button>
                </div>
            </div>
            <div className="d-flex justify-content-between align-items-center mb-2">
                <div>
                    <small className="text-muted">
                        Showing {showingStart}-{showingEnd} of {totalItems}
                    </small>
                </div>
            </div>

            {/* Page size select kept here */}
            <div className="d-flex align-items-center">
                <label className="me-2 mb-0">Rows:</label>
                <select
                    className="form-select form-select-sm me-3"
                    value={pageSize}
                    onChange={e => { setPageSize(Number(e.target.value)); setCurrentPage(1); }}
                    style={{ width: '90px' }}
                >
                    <option value={10}>10</option>
                    <option value={25}>25</option>
                    <option value={50}>50</option>
                    <option value={100}>100</option>
                </select>

                <nav aria-label="Page navigation">
                    <ul className="pagination pagination-sm mb-0">
                        <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                            <button className="page-link" onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}>Prev</button>
                        </li>

                    {renderPageNumber()}

                        <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                            <button className="page-link" onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}>Next</button>
                        </li>
                    </ul>
                </nav>
            </div>

            {/* Table */}
            <UserTable 
                users={visibleUsers} 
                onEdit={handleEdit} 
                onDelete={handleDelete} 
                deletingId={deletingId} 
                onSort={handleSort}
                sortBy={sortBy}
                sortOrder={sortOrder}
            />

            {/* Filter modal */}
            <FilterModal
                show={showFilter}
                onClose={() => setShowFilter(false)}
                onApply={f => setFilter(f) }
                initialFilter={filter}
            />
            <AddEditUserModal
                show={showAddModal}
                onClose={() => setShowAddModal(false)}
                onAdded={(newUser) => {
                    // Prepend the newly created user to the list and show page 1
                    setUsers(prev => [newUser, ...prev]);
                    setCurrentPage(1);
                    setSortBy('id');         
                    setSortOrder('desc');

                    setShowAddModal(false);
                }}
                mode="add"
            />

            <AddEditUserModal
                show={showEditModal}
                onClose={() => { setShowEditModal(false); setEditingUser(null); }}
                mode="edit"
                initial={editingUser}
                onUpdated={(updatedUser) => {
                    // Replace the updated user in local state
                    setUsers(prev => prev.map(u => (u.id === updatedUser.id ? updatedUser : u)));
                    setShowEditModal(false);
                    setEditingUser(null);
                    setCurrentPage(1)
                }}
            />
        </div>
    );
}

export default UserPage;