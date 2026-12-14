import { BrowserRouter, Link, Route, Routes } from "react-router-dom";
import HomePage from "./pages/HomePage";
import EmployeeDetail from "./pages/EmployeeDetail";
import EditEmployee from "./pages/EditEmployee";
import { Button, Container, Nav, Navbar } from "react-bootstrap";

function App() {
    return (
        <BrowserRouter>
            <Navbar bg="dark" variant="dark" className="mb-4">
                <Container>
                    <Navbar.Brand as={Link} to="/">Employee System</Navbar.Brand>
                    <Nav>
                        <Nav.Link as={Link} to="/">Home Directory</Nav.Link>
                        <Nav.Link as={Button} to="/">Create Employee</Nav.Link>
                    </Nav>
                </Container>
            </Navbar>

            <Routes>
                <Route path="/" element={<HomePage/>}/>
                <Route path="/employee/detail/:id" element={<EmployeeDetail/>}/>
                <Route path="/employee/edit/:id" element={<EditEmployee/>}/>
            </Routes>
        </BrowserRouter>
    )
}

export default App;

