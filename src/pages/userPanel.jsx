
import { useAppContext } from '../context/AppContext';

import {
  UserCircle,
  Ticket,
  Clock,
  CheckCircle,
  Loader
} from 'lucide-react';

function UserPanel() {
  const { users, requests, auth } = useAppContext();

  const userId = Number(auth.userId);

  const currentUser = users.find(
    user => user.id === userId
  );

  const userRequests = requests.filter(
    request => Number(request.userId) === userId
  );

  const pending = userRequests.filter(
    request => request.status === 'Pending'
  ).length;

  const inProgress = userRequests.filter(
    request => request.status === 'In Progress'
  ).length;

  const resolved = userRequests.filter(
    request => request.status === 'Resolved'
  ).length;

  if (!currentUser) {
    return <p>User details not found.</p>;
  }

  return (
    <div className="user-panel-page">

      {/* Dashboard Heading */}
      <div className="user-panel-header">
        <div>
          <h1>Dashboard</h1>
          <p>
            Here's an overview of your account and support requests.
          </p>
        </div>
      </div>

      {/* User Profile Card */}
      <div className="user-profile-card">
        <div className="user-avatar">
          <UserCircle size={45} />
        </div>

        <div>
          <h2>{currentUser.name}</h2>
          <p>{currentUser.email}</p>
          <span className="user-role-badge">
            Registered User
          </span>
        </div>
      </div>

      {/* Request Statistics */}
      <div className="user-stats-grid">

        <div className="user-stat-card">
          <div className="user-stat-icon purple">
            <Ticket size={23} />
          </div>

          <div>
            <h3>{userRequests.length}</h3>
            <p>Total Requests</p>
          </div>
        </div>

        <div className="user-stat-card">
          <div className="user-stat-icon orange">
            <Clock size={23} />
          </div>

          <div>
            <h3>{pending}</h3>
            <p>Pending Requests</p>
          </div>
        </div>

        <div className="user-stat-card">
          <div className="user-stat-icon blue">
            <Loader size={23} />
          </div>

          <div>
            <h3>{inProgress}</h3>
            <p>In Progress Requests</p>
          </div>
        </div>

        <div className="user-stat-card">
          <div className="user-stat-icon green">
            <CheckCircle size={23} />
          </div>

          <div>
            <h3>{resolved}</h3>
            <p>Resolved Requests</p>
          </div>
        </div>

      </div>

      {/* My Profile Details */}
      <div className="user-details-card">
        <h2>My Profile</h2>

        <div className="user-info-grid">

          <div>
            <span>Full Name</span>
            <strong>{currentUser.name}</strong>
          </div>

          <div>
            <span>Email Address</span>
            <strong>{currentUser.email}</strong>
          </div>

          <div>
            <span>Phone Number</span>
            <strong>{currentUser.phone}</strong>
          </div>

        </div>
      </div>

      {/* My Support Requests */}
      <div className="user-requests-card">

        <div className="user-requests-heading">
          <div>
            <h2>My Support Requests</h2>
            <p>
              Track the progress of your submitted requests.
            </p>
          </div>
        </div>

        {userRequests.length === 0 ? (
          <p className="no-user-requests">
            No support requests found.
          </p>
        ) : (

          <div className="table-container">

            <table>
              <thead>
                <tr>
                  <th>Subject</th>
                  <th>Category</th>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {userRequests.map(request => (
                  <tr key={request.id}>
                    <td>{request.subject}</td>
                    <td>{request.category}</td>
                    <td>{request.date}</td>

                    <td>
                      <span
                        className={`user-status ${String(
                          request.status || ''
                        ).toLowerCase().replace(/\s+/g, '-')}`}
                      >
                        {request.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

          </div>
        )}

      </div>

    </div>
  );
}

export default UserPanel;
