import axios from 'axios';
import React, { useEffect, useState } from 'react';
import { Alert, Badge, Button, Col, Container, Form, Row, Table } from 'react-bootstrap';
import { Link } from 'react-router-dom';

const API_URL = 'http://localhost:9999';

function HomePage() {
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [projects, setProjects] = useState([]);
  const [workons, setWorkons] = useState([]);
  const [error, setError] = useState('');
  const [selectedDeps, setSelectedDeps] = useState([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    Promise.all([
      axios.get(`${API_URL}/employees`),
      axios.get(`${API_URL}/departments`),
      axios.get(`${API_URL}/projects`),
      axios.get(`${API_URL}/workons`),
    ])
      .then(([empRes, depRes, projectRes, workonRes]) => {
        setEmployees(empRes.data);
        setDepartments(depRes.data);
        setProjects(projectRes.data);
        setWorkons(workonRes.data);
        setError('');
      })
      .catch((err) => {
        console.log('Lỗi tải dữ liệu:', err);
        setError('Không tải được dữ liệu. Hãy chạy JSON Server ở port 9999.');
      });
  }, []);

  const getDepName = (depId) => {
    const dep = departments.find((d) => Number(d.id) === Number(depId));
    return dep ? dep.depName : 'Unknown';
  };

  const getProjectStats = (empId) => {
    const empWorkons = workons.filter((w) => Number(w.empId) === Number(empId));
    if (empWorkons.length === 0) return 'Has not participated';

    const listText = empWorkons
      .map((w) => {
        const pro = projects.find((p) => Number(p.id) === Number(w.proId));
        return `${pro ? pro.proName : 'Unknown'} (${w.workHours} hours)`;
      })
      .join('; ');

    const totalHours = empWorkons.reduce((sum, w) => sum + Number(w.workHours), 0);
    return `${listText} (Total: ${totalHours} hours)`;
  };

  const handleDepToggle = (depId) => {
    const idNum = Number(depId);
    if (selectedDeps.includes(idNum)) {
      setSelectedDeps(selectedDeps.filter((id) => id !== idNum));
    } else {
      setSelectedDeps([...selectedDeps, idNum]);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this employee?')) return;
    try {
      await axios.delete(`${API_URL}/employees/${id}`);
      setEmployees(employees.filter((emp) => emp.id !== id));
      setError('');
    } catch (err) {
      console.log('Lỗi xóa nhân viên:', err);
      setError('Không xóa được nhân viên. Hãy kiểm tra JSON Server.');
    }
  };

  const filteredEmployees = employees
    .filter((emp) => {
      const q = search.toLowerCase();
      const matchName =
        emp.empName.firstName.toLowerCase().includes(q) ||
        emp.empName.lastName.toLowerCase().includes(q);
      const matchDep =
        selectedDeps.length === 0 || selectedDeps.includes(Number(emp.depId));

      return matchName && matchDep;
    })
    .sort((a, b) => b.empSalary - a.empSalary);

  return (
    <Container>
      <Row>
        <Col md={3} className="mb-3">
          <div className="border p-3">
            <h6 className="bg-dark text-white p-2">Departments Filter</h6>
            {departments.map((department) => (
              <Form.Check
                key= {department.id}
                type= "checkbox"
                label= {department.depName}
                checked= {selectedDeps.includes(Number(department.id))}
                onChange= {() => handleDepToggle(department.id)}
                className= "mb-2"
              />
            ))}
          </div>
        </Col>

        <Col md={9}>
          <h3 className="mb-3">Employee Directory</h3>

          <Form.Control
            type="text"
            placeholder="Search by Employee Name"
            value={search}
            onChange={(e) =>setSearch(e.target.value)}
            className="mb-3"
          />

          {error && <Alert variant="danger">{error}</Alert>}

          <Table bordered responsive className="align-middle">
            <thead className="table-dark">
              <tr>
                <th>ID</th>
                <th>Full Name</th>
                <th>Salary</th>
                <th>Department</th>
                <th>Dependents</th>
                <th>Participating Project(Total Hours)</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredEmployees.map((employee) => (
                <tr key={employee.id}>
                  <td>{employee.id}</td>
                  <td>
                    {employee.empName.lastName} {employee.empName.firstName}
                  </td>
                  <td>{Number(employee.empSalary)} VND</td>
                  <td>{getDepName(employee.depId)}</td>
                  <td className="text-center">
                      {employee.dependents ? employee.dependents.length : 0}
                  </td>
                  <td>{getProjectStats(employee.id)}</td>
                  <td>
                    <div>
                      <Link
                        to={`/employee/detail/${employee.id}`}
                        className="btn btn-info"
                      >
                        Detail
                      </Link>
                      <Link
                        to={`/employee/edit/${employee.id}`}
                        className="btn btn-warning"
                      >
                        Edit
                      </Link>
                      <Button
                        variant="danger"
                        onClick={() => handleDelete(employee.id)}
                      >
                        Delete
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Col>
      </Row>
    </Container>
  );
}

export default HomePage;