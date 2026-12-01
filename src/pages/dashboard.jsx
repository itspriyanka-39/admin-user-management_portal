
import {
  Users,
  UserCheck,
  UserX,
  MessageSquare,
  Clock,
  Loader,
  CheckCircle
} from 'lucide-react';

import StatCard from '../components/statCard';
import { useAppContext } from '../context/AppContext';

function Dashboard() {
  const { users, requests } = useAppContext();

  // User counts
  const totalUsers = users.length;

  const activeUsers = users.filter(
    user => user.status === 'Active'
  ).length;

  const inactiveUsers = users.filter(
    user => user.status === 'Inactive'
  ).length;

  // Support request counts
  const totalRequests = requests.length;

  const pendingRequests = requests.filter(
    request => request.status === 'Pending'
  ).length;

  const inProgressRequests = requests.filter(
    request => request.status === 'In Progress'
  ).length;

  const resolvedRequests = requests.filter(
    request => request.status === 'Resolved'
  ).length;

  // Recent data
  const recentUsers = [...users].reverse().slice(0, 4);
  const recentRequests = [...requests].reverse().slice(0, 3);

  return (
    <div className="page-content">

      {/* Dashboard Heading */}
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p>Here's your overview.</p>
        </div>
      </div>

      {/* User Statistics */}
      <div className="stats-grid">

        <StatCard
          title="Total Users"
          value={totalUsers}
          icon={<Users />}
          color="#eee9ff"
          description="All registered users"
        />

        <StatCard
          title="Active Users"
          value={activeUsers}
          icon={<UserCheck />}
          color="#e3f8ed"
          description="Currently active users"
        />

        <StatCard
          title="Inactive Users"
          value={inactiveUsers}
          icon={<UserX />}
          color="#fff0e5"
          description="Currently inactive users"
        />

        <StatCard
          title="Total Requests"
          value={totalRequests}
          icon={<MessageSquare />}
          color="#e7f1ff"
          description="All support requests"
        />

      </div>

      {/* Support Request Overview */}
      <h2 className="section-title">
        Support Request Overview
      </h2>

      <div className="request-grid">

        <StatCard
          title="Pending"
          value={pendingRequests}
          icon={<Clock />}
          color="#fff4dc"
          description="Waiting for response"
        />

        <StatCard
          title="In Progress"
          value={inProgressRequests}
          icon={<Loader />}
          color="#e7f1ff"
          description="Currently being handled"
        />

        <StatCard
          title="Resolved"
          value={resolvedRequests}
          icon={<CheckCircle />}
          color="#e3f8ed"
          description="Successfully completed"
        />

      </div>

      {/* Recent Users and Requests */}
      <div className="dashboard-tables">

        {/* Recent Users */}
        <div className="dashboard-table-card">

          <div className="table-heading">
            <h3>Recent Users</h3>
            <span>Latest registered users</span>
          </div>

          <table className="dashboard-table">

            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {recentUsers.length > 0 ? (
                recentUsers.map(user => (
                  <tr key={user.id}>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td>
                      <span
                        className={`status-badge ${String(
                          user.status || ''
                        ).toLowerCase()}`}
                      >
                        {user.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="3">No users found.</td>
                </tr>
              )}
            </tbody>

          </table>
        </div>

        {/* Recent Support Requests */}
        <div className="dashboard-table-card">

          <div className="table-heading">
            <h3>Recent Support Requests</h3>
            <span>Latest support activities</span>
          </div>

          <table className="dashboard-table">

            <thead>
              <tr>
                <th>Subject</th>
                <th>Category</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {recentRequests.length > 0 ? (
                recentRequests.map(request => (
                  <tr key={request.id}>
                    <td>{request.subject}</td>
                    <td>{request.category}</td>
                    <td>
                      <span
                        className={`status-badge ${String(
                          request.status || ''
                        ).toLowerCase().replace(/\s+/g, '-')}`}
                      >
                        {request.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="3">
                    No support requests found.
                  </td>
                </tr>
              )}
            </tbody>

          </table>
        </div>

      </div>
    </div>
  );
}

export default Dashboard;
