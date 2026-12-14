import axios from 'axios';
import React, { useEffect, useState } from 'react';
import { Alert, Button, Card, Container, Table } from 'react-bootstrap';
import { useNavigate, useParams } from 'react-router-dom';

const API_URL = 'http://localhost:9999';

function EmployeeDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [employee, setEmployee] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [projects, setProjects] = useState([]);
  const [workons, setWorkons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadDetail() {
      try {
        const [empRes, depRes, proRes, workRes] = await Promise.all([
          axios.get(`${API_URL}/employees/${id}`),
          axios.get(`${API_URL}/departments`),
          axios.get(`${API_URL}/projects`),
          axios.get(`${API_URL}/workons`),
        ]);
        setEmployee(empRes.data);
        setDepartments(depRes.data);
        setProjects(proRes.data);
        setWorkons(workRes.data);
      } catch (err) {
        setError('Invalid employee ID! Redirecting to Home Page...');
        setTimeout(() => navigate('/'), 1500);
      } finally {
        setLoading(false);
      }
    }
    loadDetail();
  }, [id, navigate]);

  if (error || !employee) {
    return (
      <Container>
        <Alert variant="danger">{error}</Alert>
      </Container>
    );
  }

  const dep = departments.find((d) => Number(d.id) === Number(employee.depId));
  const empWorkons = workons.filter((w) => Number(w.empId) === Number(employee.id));

  return (
    <Container className="my-4" style={{maxWidth: '750px'}}>
      <Card>
        <Card.Header className="fw-bold">
          Employee Profile: {employee.empName.lastName} {employee.empName.firstName}
        </Card.Header>

        <Card.Body>
          <p><strong>Employee ID:</strong> {employee.id}</p>
          <p>
            <strong>Full Name:</strong> {employee.empName.lastName}{' '}
            {employee.empName.firstName}
          </p>
          <p> <strong>Gender:</strong> {employee.empGender}</p>
          <p> <strong>Date of Birth:</strong> {employee.empBirthdate}</p>
          <p>
            <strong>Salary:</strong>{' '} {employee.empSalary} VND
          </p>
          <p><strong>Department:</strong> {dep ? dep.depName:'Unknown'}</p>

          <h6>Dependents ({employee.dependents ? employee.dependents.length : 0})</h6>
          {!employee.dependents || employee.dependents.length === 0 ? (
            <p>No dependents</p>

          ) : (

            <Table striped bordered size="sm">
              <thead className="table-dark">
                <tr>
                  <th>Full Name</th>
                  <th>Date of Birth</th>
                  <th>Relationship</th>
                </tr>
              </thead>
              <tbody>
                {employee.dependents.map((d, id) => (
                  <tr key={id}>
                    <td>{d.fullName}</td>
                    <td>{d.birthDate}</td>
                    <td>{d.relationship}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}

          <h6>Participating Projects</h6>
          {empWorkons.length === 0 ? (
            <p>Has not participated in any project</p>
          ) : (
            <ul>
              {empWorkons.map((w) => {
                const pro = projects.find((p) => Number(p.id) === Number(w.proId));
                return (
                  <li key={w.id}>
                    {pro ? pro.proName :'Unknown'} - Assigned hours:{w.workHours} hours
                  </li>
                );
              })}
            </ul>
          )}
          <Button onClick={() => navigate('/')}>
            Back to Home
          </Button>
        </Card.Body>
      </Card>
    </Container>
  );
}

export default EmployeeDetail;
