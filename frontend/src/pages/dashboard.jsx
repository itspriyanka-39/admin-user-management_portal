
import { useEffect, useState } from 'react';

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
import StatusBadge from '../components/StatusBadge';
import { useAppContext } from '../hooks/useAppContext';
import { getAllUsers } from '../services/authService';

function Dashboard() {
  const { auth, requests } = useAppContext();

  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [userError, setUserError] = useState('');

  const isAdmin = auth?.role === 'admin';

  // FETCH LIVE USERS FROM MONGODB
  useEffect(() => {
    if (!isAdmin) return;

    let isMounted = true;

    const fetchDashboardUsers = async () => {
      const token = localStorage.getItem('token');

      if (!token) {
        if (isMounted) {
          setUserError('Please login again.');
          setLoadingUsers(false);
        }
        return;
      }

      try {
        setLoadingUsers(true);
        setUserError('');

        const data = await getAllUsers(token);

        if (isMounted) {
          setUsers(Array.isArray(data) ? data : []);
        }
      } catch (error) {
        if (isMounted) {
          setUserError(
            error.message || 'Unable to fetch users.'
          );
        }
      } finally {
        if (isMounted) {
          setLoadingUsers(false);
        }
      }
    };

    fetchDashboardUsers();

    return () => {
      isMounted = false;
    };
  }, [isAdmin]);

  // USER COUNTS
  const totalUsers = users.length;

  const activeUsers = users.filter(
    user => user.status === 'Active'
  ).length;

  const inactiveUsers = users.filter(
    user => user.status === 'Inactive'
  ).length;

  // SUPPORT REQUEST COUNTS
  const supportRequests = requests || [];

  const totalRequests = supportRequests.length;

  const pendingRequests = supportRequests.filter(
    request => request.status === 'Pending'
  ).length;

  const inProgressRequests = supportRequests.filter(
    request => request.status === 'In Progress'
  ).length;

  const resolvedRequests = supportRequests.filter(
    request => request.status === 'Resolved'
  ).length;

  // RECENT USERS
  const recentUsers = [...users]
    .sort(
      (a, b) =>
        new Date(b.createdAt || 0) -
        new Date(a.createdAt || 0)
    )
    .slice(0, 4);

  // RECENT SUPPORT REQUESTS
  const recentRequests = [...supportRequests]
    .reverse()
    .slice(0, 3);

  return (
    <div className="page-content">

      {/* DASHBOARD HEADING */}
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p>Here's your overview.</p>
        </div>
      </div>

      {/* USER STATISTICS */}
      <div className="stats-grid">

        <StatCard
          title="Total Users"
          value={!isAdmin ? '—' : loadingUsers ? '...' : totalUsers}
          icon={<Users />}
          color="#eee9ff"
          description="All registered users"
        />

        <StatCard
          title="Active Users"
          value={!isAdmin ? '—' : loadingUsers ? '...' : activeUsers}
          icon={<UserCheck />}
          color="#e3f8ed"
          description="Currently active users"
        />

        <StatCard
          title="Inactive Users"
          value={!isAdmin ? '—' : loadingUsers ? '...' : inactiveUsers}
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

      {/* USER API ERROR */}
      {userError && (
        <p className="error-message" role="alert">
          {userError}
        </p>
      )}

      {/* SUPPORT REQUEST OVERVIEW */}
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

      {/* RECENT USERS AND REQUESTS */}
      <div className="dashboard-tables">

        {/* RECENT USERS */}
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
              {!isAdmin ? (
                <tr>
                  <td colSpan="3">Admin access required.</td>
                </tr>
              ) : loadingUsers ? (
                <tr>
                  <td colSpan="3">Loading users...</td>
                </tr>
              ) : userError ? (
                <tr>
                  <td colSpan="3">Unable to load users.</td>
                </tr>
              ) : recentUsers.length > 0 ? (
                recentUsers.map(user => (
                  <tr key={user._id || user.id}>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td>
                      <StatusBadge status={user.status} />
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

        {/* RECENT SUPPORT REQUESTS */}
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
                  <tr key={request._id || request.id}>
                    <td>{request.subject}</td>
                    <td>{request.category}</td>
                    <td>
                      <StatusBadge status={request.status} />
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
