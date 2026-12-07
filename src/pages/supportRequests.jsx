
import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import useDebounce from '../hooks/useDebounce';
import ConfirmModal from '../components/ConfirmModal';
import SearchBox from '../components/SearchBox';
import StatusBadge from '../components/StatusBadge';

import { useAppContext } from '../context/AppContext';

import {
  Eye,
  MessageSquare,
  Clock3,
  CheckCircle,
  X,
  Trash2
} from 'lucide-react';

function SupportRequests() {
  const { requests, setRequests, notify } = useAppContext();

  const location = useLocation();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [statusChange, setStatusChange] = useState(null);
  const [deleteRequest, setDeleteRequest] = useState(null);

  const debouncedLocalSearch = useDebounce(search);
  const activeSearch = debouncedLocalSearch.trim().toLowerCase();

  // Open request from Navbar notification
  useEffect(() => {
    const requestId = location.state?.requestId;

    if (requestId == null) return;

    const matchingRequest = requests.find(
      request => String(request.id) === String(requestId)
    );

    if (matchingRequest) {
      setSelectedRequest(matchingRequest);

      navigate(location.pathname, {
        replace: true,
        state: null
      });
    }
  }, [location.state, location.pathname, requests, navigate]);

  const filteredRequests = requests.filter(request => {
    const userName = String(request.userName || '').toLowerCase();
    const subject = String(request.subject || '').toLowerCase();

    const matchesSearch =
      !activeSearch ||
      userName.includes(activeSearch) ||
      subject.includes(activeSearch);

    return (
      matchesSearch &&
      (filter === 'All' || request.status === filter)
    );
  });

  function updateStatus() {
    if (!statusChange) return;

    setRequests(previousRequests =>
      previousRequests.map(request =>
        String(request.id) === String(statusChange.id)
          ? {
              ...request,
              status: statusChange.status
            }
          : request
      )
    );

    setSelectedRequest(previous =>
      previous &&
      String(previous.id) === String(statusChange.id)
        ? {
            ...previous,
            status: statusChange.status
          }
        : previous
    );

    notify('Support request status updated.');

    setStatusChange(null);
  }

  // Delete support request from Admin Panel
  function handleDeleteRequest() {
    if (!deleteRequest) return;

    const requestId = String(deleteRequest.id);

    setRequests(previousRequests =>
      previousRequests.filter(
        request => String(request.id) !== requestId
      )
    );

    if (
      selectedRequest &&
      String(selectedRequest.id) === requestId
    ) {
      setSelectedRequest(null);
    }

    if (
      statusChange &&
      String(statusChange.id) === requestId
    ) {
      setStatusChange(null);
    }

    setDeleteRequest(null);

    notify('Support request deleted successfully.', 'success');
  }

  return (
    <div className="page-content">

      {/* PAGE HEADER */}
      <div className="users-header">
        <div>
          <h1>Support Requests</h1>
          <p>Manage and track all user support requests.</p>
        </div>
      </div>

      {/* REQUEST SUMMARY */}
      <div className="user-summary">

        <div>
          <div>
            <span>Total Requests</span>
            <h2>{requests.length}</h2>
          </div>

          <div className="stat-icon">
            <MessageSquare size={22} />
          </div>
        </div>

        <div>
          <div>
            <span>Pending</span>
            <h2>
              {requests.filter(
                request => request.status === 'Pending'
              ).length}
            </h2>
          </div>

          <div className="stat-icon pending-requests-icon">
            <Clock3 size={22} />
          </div>
        </div>

        <div>
          <div>
            <span>In Progress</span>
            <h2>
              {requests.filter(
                request => request.status === 'In Progress'
              ).length}
            </h2>
          </div>

          <div className="stat-icon in-progress-requests-icon">
            <Clock3 size={22} />
          </div>
        </div>

        <div>
          <div>
            <span>Resolved</span>
            <h2>
              {requests.filter(
                request => request.status === 'Resolved'
              ).length}
            </h2>
          </div>

          <div className="stat-icon resolved-requests-icon">
            <CheckCircle size={22} />
          </div>
        </div>

      </div>

      {/* REQUESTS TABLE */}
      <div className="users-table-card">

        <div className="users-toolbar">

          <SearchBox
            value={search}
            onChange={setSearch}
            placeholder="Search by user or subject..."
          />

          <select
            value={filter}
            onChange={e => setFilter(e.target.value)}
          >
            <option value="All">All Status</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
          </select>

        </div>

        <div className="table-scroll">

          <table className="users-table">

            <thead>
              <tr>
                <th>USER NAME</th>
                <th>SUBJECT</th>
                <th>CATEGORY</th>
                <th>DATE</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>

              {filteredRequests.length > 0 ? (
                filteredRequests.map(request => (
                  <tr key={request.id}>

                    <td className="user-name">
                      {request.userName}
                    </td>

                    <td>{request.subject}</td>

                    <td>{request.category}</td>

                    <td>{request.date}</td>

                    <td>
                      <select
                        className={`request-status-select ${
                          request.status === 'Pending'
                            ? 'pending'
                            : request.status === 'In Progress'
                            ? 'in-progress'
                            : 'resolved'
                        }`}
                        value={request.status}
                        onChange={e =>
                          setStatusChange({
                            id: request.id,
                            status: e.target.value
                          })
                        }
                        aria-label={`Change status for ${request.subject}`}
                      >
                        <option value="Pending">Pending</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Resolved">Resolved</option>
                      </select>
                    </td>

                    <td>
                      <div className="support-action-buttons">

                        <button
                          type="button"
                          className="edit-btn"
                          title="View Details"
                          onClick={() => setSelectedRequest(request)}
                        >
                          <Eye size={17} />
                        </button>

                        <button
                          type="button"
                          className="request-delete-btn"
                          title="Delete Request"
                          onClick={() => setDeleteRequest(request)}
                        >
                          <Trash2 size={17} />
                        </button>

                      </div>
                    </td>

                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="no-users">
                    No support requests found.
                  </td>
                </tr>
              )}

            </tbody>

          </table>

        </div>
      </div>

      {/* REQUEST DETAILS MODAL */}
      {selectedRequest && (
        <div className="modal-overlay">

          <div className="user-modal">

            <div className="modal-header">

              <div>
                <h2>Request Details</h2>
                <p>Complete support request information.</p>
              </div>

              <button
                type="button"
                className="close-modal"
                onClick={() => setSelectedRequest(null)}
                aria-label="Close request details"
              >
                <X size={20} />
              </button>

            </div>

            <div className="request-details">

              <p>
                <strong>User:</strong> {selectedRequest.userName}
              </p>

              <p>
                <strong>Subject:</strong> {selectedRequest.subject}
              </p>

              <p>
                <strong>Category:</strong> {selectedRequest.category}
              </p>

              <p>
                <strong>Date:</strong> {selectedRequest.date}
              </p>

              <p>
                <strong>Status:</strong>{' '}
                <StatusBadge status={selectedRequest.status} />
              </p>

              <p>
                <strong>Description:</strong>{' '}
                {selectedRequest.description}
              </p>

            </div>

          </div>

        </div>
      )}

      {/* STATUS CONFIRMATION */}
      <ConfirmModal
        open={Boolean(statusChange)}
        title="Update request status?"
        message={
          statusChange
            ? `Change this request status to ${statusChange.status}?`
            : ''
        }
        confirmText="Update"
        onCancel={() => setStatusChange(null)}
        onConfirm={updateStatus}
      />

      {/* DELETE CONFIRMATION */}
      <ConfirmModal
        open={Boolean(deleteRequest)}
        title="Delete Support Request?"
        message={
          deleteRequest
            ? `Are you sure you want to delete "${deleteRequest.subject}"? This action cannot be undone.`
            : ''
        }
        confirmText="Yes, Delete"
        onCancel={() => setDeleteRequest(null)}
        onConfirm={handleDeleteRequest}
        danger
      />

    </div>
  );
}

export default SupportRequests;
