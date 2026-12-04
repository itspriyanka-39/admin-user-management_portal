
import { useState } from 'react';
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
  X
} from 'lucide-react';

function SupportRequests() {
  const { requests, setRequests, notify } = useAppContext();

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [statusChange, setStatusChange] = useState(null);

  const debouncedLocalSearch = useDebounce(search);
  const activeSearch = debouncedLocalSearch.trim().toLowerCase();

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
        request.id === statusChange.id
          ? { ...request, status: statusChange.status }
          : request
      )
    );

    // Keep the details modal updated if it is open
    setSelectedRequest(previous =>
      previous?.id === statusChange.id
        ? { ...previous, status: statusChange.status }
        : previous
    );

    notify('Support request status updated.');
    setStatusChange(null);
  }

  return (
    <div className="page-content">

      {/* Page Header */}
      <div className="users-header">
        <div>
          <h1>Support Requests</h1>
          <p>Manage and track all user support requests.</p>
        </div>
      </div>

      {/* Request Summary */}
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
              {requests.filter(r => r.status === 'Pending').length}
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
              {requests.filter(r => r.status === 'In Progress').length}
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
              {requests.filter(r => r.status === 'Resolved').length}
            </h2>
          </div>

          <div className="stat-icon resolved-requests-icon">
            <CheckCircle size={22} />
          </div>
        </div>

      </div>

      {/* Requests Table */}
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

                    {/* Only one status dropdown */}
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
                      <button
                        className="edit-btn"
                        title="View Details"
                        onClick={() => setSelectedRequest(request)}
                      >
                        <Eye size={17} />
                      </button>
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

      {/* Request Details Modal */}
      {selectedRequest && (
        <div className="modal-overlay">

          <div className="user-modal">

            <div className="modal-header">
              <div>
                <h2>Request Details</h2>
                <p>Complete support request information.</p>
              </div>

              <button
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

      {/* Status Confirmation */}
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

    </div>
  );
}

export default SupportRequests;

