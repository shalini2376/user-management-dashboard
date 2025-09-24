import React, { useState, useEffect } from 'react';
import { Modal, Button, Form } from 'react-bootstrap';

export default function FilterModal({ show, onClose, onApply, initialFilter = {} }) {
  const [firstName, setFirstName] = useState(initialFilter.firstName || '');
  const [lastName, setLastName] = useState(initialFilter.lastName || '');
  const [email, setEmail] = useState(initialFilter.email || '');
  const [department, setDepartment] = useState(initialFilter.department || '');

  useEffect(() => {
    setFirstName(initialFilter.firstName || '');
    setLastName(initialFilter.lastName || '');
    setEmail(initialFilter.email || '');
    setDepartment(initialFilter.department || '');
  }, [initialFilter, show]);

  function handleApply() {
    const payload = {             
    firstName: firstName.trim(),
    lastName: lastName.trim(),
    email: email.trim(),
    department: department.trim(),
  };
  // console.log('FilterModal.handleApply payload ->', payload);
    onApply(payload);
    onClose();
  }

  function handleReset() {
    setFirstName('');
    setLastName('');
    setEmail('');
    setDepartment('');
  }

  return (
    <Modal show={show} onHide={onClose} centered>
      <Modal.Header closeButton>
        <Modal.Title>Filter Users</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Form>
          <Form.Group className="mb-2">
            <Form.Label>First Name</Form.Label>
            <Form.Control
              value={firstName}
              onChange={e => setFirstName(e.target.value)}
              placeholder="Filter by first name"
            />
          </Form.Group>

          <Form.Group className="mb-2">
            <Form.Label>Last Name</Form.Label>
            <Form.Control
              value={lastName}
              onChange={e => setLastName(e.target.value)}
              placeholder="Filter by last name"
            />
          </Form.Group>

          <Form.Group className="mb-2">
            <Form.Label>Email</Form.Label>
            <Form.Control
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="Filter by email"
            />
          </Form.Group>

          <Form.Group className="mb-2">
            <Form.Label>Department</Form.Label>
            <Form.Control
              value={department}
              onChange={e => setDepartment(e.target.value)}
              placeholder="Filter by department"
            />
          </Form.Group>
        </Form>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={handleReset}>Reset</Button>
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button variant="primary" onClick={handleApply}>Apply</Button>
      </Modal.Footer>
    </Modal>
  );
}
