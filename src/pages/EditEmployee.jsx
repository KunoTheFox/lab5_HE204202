import axios from 'axios';
import React, { useEffect, useState } from 'react';
import { Button, Card, Container, Form } from 'react-bootstrap';
import { useNavigate, useParams } from 'react-router-dom';

const API_URL = 'http://localhost:9999';

function EditEmployee() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [existingEmp, setExistingEmp] = useState(null);
  const [departments, setDepartments] = useState([]);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [salary, setSalary] = useState('');
  const [depId, setDepId] = useState('');
  const [gender, setGender] = useState('Male');
  const [birthdate, setBirthdate] = useState('');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    Promise.all([
      axios.get(`${API_URL}/employees/${id}`),
      axios.get(`${API_URL}/departments`),
    ]).then(([empRes, depRes]) => {
      const emp = empRes.data;
      setExistingEmp(emp);
      setDepartments(depRes.data);
      setFirstName(emp.empName.firstName);
      setLastName(emp.empName.lastName);
      setSalary(emp.empSalary);
      setDepId(String(emp.depId));
      setGender(emp.empGender || 'Male');
      setBirthdate(emp.empBirthdate || '');
    });
  }, [id]);

  const validate = () => {
    const err = {};
    if (!firstName.trim()) err.firstName = 'First Name is required'
    if (!lastName.trim()) err.lastName = 'Last Name is required'
    if (!salary || Number(salary) <= 0) err.salary = 'Salary must be greater than 0'
    if (!depId) err.depId = 'Department is required'
    setErrors(err);
    return Object.keys(err).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate() || !existingEmp) return;

    const updatedEmp = {...existingEmp,
      empName: {
        firstName: firstName,
        lastName: lastName,
      },
      empSalary: Number(salary),
      depId: Number(depId),
      empGender: gender,
      empBirthdate: birthdate,
    };

    await axios.put(`${API_URL}/employees/${id}`, updatedEmp);
    alert('Employee profile updated successfully');
    navigate('/');
  };

  return (
    <Container className="my-4" style={{ maxWidth: '550px' }}>
      <Card>
        <Card.Header>
          Edit Employee Profile
        </Card.Header>
        <Card.Body>
          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>First Name</Form.Label>
              <Form.Control
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
              />
              {errors.firstName && <div className="text-danger small">{errors.firstName}</div>}
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Last Name</Form.Label>
              <Form.Control
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
              />
              {errors.lastName && <div className="text-danger small">{errors.lastName}</div>}
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Salary (VND)</Form.Label>
              <Form.Control
                type="number"
                value={salary}
                onChange={(e) => setSalary(e.target.value)}
              />
              {errors.salary && <div className="text-danger small">{errors.salary}</div>}
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Department</Form.Label>
              
              <Form.Select value={depId} onChange={(e) => setDepId(e.target.value)}>
                <option value="">-- Select Department --</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.depName}
                  </option>
                ))}
              </Form.Select>
              {errors.depId && <div className="text-danger small">{errors.depId}</div>}
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Gender</Form.Label>
              <Form.Select value={gender} onChange={(e) => setGender(e.target.value)}>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </Form.Select>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Birth date</Form.Label>
              <Form.Control
                type="date"
                value={birthdate}
                onChange={(e) => setBirthdate(e.target.value)}
              />
            </Form.Group>

            <div className="d-flex justify-content-end">
              <Button variant="secondary" onClick={() => navigate('/')}>
                Cancel
              </Button>
              <Button type="submit">
                Save Changes
              </Button>
            </div>
          </Form>
        </Card.Body>
      </Card>
    </Container>
  );
}

export default EditEmployee;
