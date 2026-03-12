import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import EmployeeDashboard  from './pages/EmployeeDashboard';
import PrivateRoutes from './utils/PrivateRoutes';
import RoleBaseRoutes from './utils/RoleBaseRoutes';
import AdminSummary from './components/Dashboard/AdminSummary';
import EmployeeSummary from './components/Dashboard/EmployeeSummary';
import List from './components/user/List';
import Add from './components/user/Add';
import Edit from './components/user/Edit';
import View from './components/user/View';
import ViewOn from './components/user/ViewOn';
import CompetenceList from './components/competence/CompetenceList';
import AddCompetence from './components/competence/AddCompetence';
import ViewCompetence from './components/competence/ViewCompetence';
import EditCompetence from './components/competence/EditCompetence';
import ServiceList from './components/service/ServiceList';
import EmpServiceListPost from './components/service/EmpServiceListPost';
import EmpServiceList from './components/service/EmpServiceList';
import AddService from './components/service/AddService';
import ViewService from './components/service/ViewService';
import EditService from './components/service/EditService';
import Settings from './components/Settings';
import ErrorDashboard from './pages/ErrorDashboard';
import CustomerDashboard from './pages/CustomerDashboard';
import CustomerSummary from './components/Dashboard/CustomerSummary';
import CustomerViewService from './components/service/CustomerViewService';
import CustomerViewServicePost from './components/service/CustomerViewServicePost';
import CustomerSettings from './components/CustomerSettings';
import CustomerSummaryPost from './components/Dashboard/CustomerSummaryPost';
import AdminServiceListPost from './components/service/AdminServiceListPost';
import AdminViewServicePost from './components/service/AdminViewServicePost';
import Inscription from './pages/Inscription';
import EmpViewServicePost from './components/service/EmpViewServicePost';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Redirection par défaut */}
        <Route path="/" element={<Navigate to="/admin-dashboard" />} />
        <Route path="/login" element={<Login />} />

        <Route path="/inscription" element={<Inscription />} />

        {/* Routes Admin */}
        <Route
          path="/admin-dashboard"
          element={
            <PrivateRoutes>
              <RoleBaseRoutes requiredRole="admin">
                <AdminDashboard />
              </RoleBaseRoutes>
            </PrivateRoutes>
          }
        >
          <Route index element={<AdminSummary />} />
          <Route path="/admin-dashboard/users" element={<List />} />
          <Route path="/admin-dashboard/add-user" element={<Add />} />
          <Route path="/admin-dashboard/users/edit/:id" element={<Edit />} />
          <Route path="/admin-dashboard/users/:id" element={<View />} />

          <Route path="/admin-dashboard/competence" element={<CompetenceList />} />
          <Route path="/admin-dashboard/add-competence" element={<AddCompetence />} />
          <Route path="/admin-dashboard/competence/:id" element={<ViewCompetence />} />
          <Route path="/admin-dashboard/competences/edit/:id" element={<EditCompetence />} />

          <Route path="/admin-dashboard/service" element={<ServiceList />} />
          <Route path="/admin-dashboard/add-service" element={<AddService />} />
          <Route path="/admin-dashboard/service/:id" element={<ViewService />} />
          <Route path="/admin-dashboard/service/edit/:id" element={<EditService />} />
          <Route path="/admin-dashboard/tache" element={<AdminServiceListPost/>} />
          <Route path="/admin-dashboard/tache/:id" element={<AdminViewServicePost/>} />

          <Route path="/admin-dashboard/settings" element={<Settings />} />
        </Route>


        {/* Routes Employee */}
        <Route
          path="/employee-dashboard"
          element={
            <PrivateRoutes>
              <RoleBaseRoutes requiredRole="employee">
                <EmployeeDashboard />
              </RoleBaseRoutes>
            </PrivateRoutes>
          }
        >
            
            <Route index element={<EmployeeSummary />} />
            <Route path="/employee-dashboard/settings" element={<Settings />} />
            <Route path="/employee-dashboard/service" element={<EmpServiceList/>} />
            <Route path="/employee-dashboard/servicepost" element={<EmpServiceListPost/>} />
            <Route path="/employee-dashboard/service/:id" element={<ViewService />} />
            <Route path="/employee-dashboard/tache/:id" element={<EmpViewServicePost/>} />

        </Route>
{/* Routes Customer */}
<Route
          path="/customer-dashboard"
          element={
            <PrivateRoutes>
              <RoleBaseRoutes requiredRole="customer">
                <CustomerDashboard/>
              </RoleBaseRoutes>
            </PrivateRoutes>
          }
        >
            
            <Route index element={<CustomerSummary />} />
            <Route path="/customer-dashboard/servicepost" element={<CustomerSummaryPost/>} />
            <Route path="/customer-dashboard/service/:id" element={<CustomerViewService />} />
            <Route path="/customer-dashboard/servicepost/:id" element={<CustomerViewServicePost />} />
            <Route path="/customer-dashboard/service/user/:id" element={<ViewOn />} />
            <Route path="/customer-dashboard/settings" element={<CustomerSettings />} />

        </Route>


        <Route path="/unautorized-dashboard" element={<ErrorDashboard />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
