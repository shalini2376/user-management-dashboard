import React, { useEffect, useState } from 'react';
import { Modal, Button, Form, Spinner, Alert } from 'react-bootstrap';
import { addUser as apiAddUser, updateUser as apiUpdateUser } from '../services/apiService';

export default function AddEditUserModal({ 
    show, 
    onClose, 
    onAdded = () => {}, 
    onUpdated = () => {},
    mode = 'add', 
    initial
}) {

  const [firstName, setFirstName] = useState(initial?.firstName || '');
  const [lastName, setLastName] = useState(initial?.lastName || '');
  const [email, setEmail] = useState(initial?.email || '');
  const [department, setDepartment] = useState(initial?.department || '');

  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  // Reset fields when modal opens for Add mode
  useEffect(() => {
    if (!show) return; 
    if (mode === 'add') {
        setFirstName('');
        setLastName('');
        setEmail('');
        setDepartment('');
        setServerError('');
    } else {
        setFirstName(initial?.firstName || '');
        setLastName(initial?.lastName || '');
        setEmail(initial?.email || '');
        setDepartment(initial?.department || '');
        setServerError('');
      }
    
  }, [show, mode, initial?.id]);

  function validateEmail(v) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  }

  const firstNameValid = firstName.trim().length > 0;
  const lastNameValid = lastName.trim().length > 0;
  const emailValid = validateEmail(email.trim());
  const formValid = firstNameValid && lastNameValid && emailValid;

  async function handleSubmit(e) {
    e.preventDefault();
    if (!formValid) return;

    setSubmitting(true);
    setServerError('');

    const payload = {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.trim(),
      department: department.trim(),
    };

    try {
      if (mode === 'add') {
        // Add flow
        const res = await apiAddUser(payload);
        if (!res.ok) {
          const msg = res.error || res.statusText || 'Failed to add user';
          setServerError(typeof msg === 'string' ? msg : JSON.stringify(msg));
          return;
        }
        const newUser = res.data;
        onAdded(newUser);
        onClose();
      } else {
        // Edit flow
        const id = initial?.id;
        if (id == null) {
          setServerError('Missing user id for update');
          return;
        }
        const res = await apiUpdateUser(id, payload);
        if (!res.ok) {
          const msg = res.error || res.statusText || 'Failed to update user';
          setServerError(typeof msg === 'string' ? msg : JSON.stringify(msg));
          return;
        }
        const updatedUser = res.data;
        onUpdated(updatedUser);
        onClose();
      }
    } catch (err) {
      console.error(err);
      setServerError(err?.message || String(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal show={show} onHide={onClose} centered>
      <Form onSubmit={handleSubmit}>
        <Modal.Header closeButton>
          <Modal.Title>{mode === 'add' ? 'Add User' : 'Edit User'}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {serverError && <Alert variant="danger">{serverError}</Alert>}

          <Form.Group className="mb-2">
            <Form.Label>First Name *</Form.Label>
            <Form.Control
              type="text"
              placeholder='first name'
              value={firstName}
              onChange={e => setFirstName(e.target.value)}
              autoFocus
              isInvalid={!firstNameValid && firstName.length > 0}
            />
            {!firstNameValid && <Form.Text className="text-danger">First name is required</Form.Text>}
          </Form.Group>

          <Form.Group className="mb-2">
            <Form.Label>Last Name *</Form.Label>
            <Form.Control value={lastName} onChange={e => setLastName(e.target.value)} isInvalid={!lastNameValid && lastName.length > 0} />
            {!lastNameValid && <Form.Text className="text-danger">Last name is required</Form.Text>}
          </Form.Group>

          <Form.Group className="mb-2">
            <Form.Label>Email *</Form.Label>
            <Form.Control value={email} onChange={e => setEmail(e.target.value)} isInvalid={!emailValid && email.length > 0} />
            {!emailValid && <Form.Text className="text-danger">Please enter a valid email</Form.Text>}
          </Form.Group>

          <Form.Group className="mb-2">
            <Form.Label>Department</Form.Label>
            <Form.Control value={department} onChange={e => setDepartment(e.target.value)} />
          </Form.Group>
        </Modal.Body>

        <Modal.Footer>
          <Button variant="secondary" onClick={onClose} disabled={submitting}>Cancel</Button>
          <Button variant="primary" type="submit" disabled={!formValid || submitting}>
            {submitting ? (
              <><Spinner as="span" animation="border" size="sm" role="status" aria-hidden="true" /> Saving...</>
            ) : (
              mode === 'add' ? 'Add User' : 'Save Changes'
            )}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}

