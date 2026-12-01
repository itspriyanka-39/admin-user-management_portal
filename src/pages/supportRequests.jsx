
import { useState } from 'react';
import useDebounce from '../hooks/useDebounce';
import ConfirmModal from '../components/ConfirmModal';
import SearchBox from '../components/SearchBox';
import { useAppContext } from '../context/AppContext';
import {   Eye,
  MessageSquare,
  Clock3,
  CheckCircle} from 'lucide-react';
function SupportRequests() {
  const { requests, setRequests, search: globalSearch, notify } = useAppContext();

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [statusChange, setStatusChange] = useState(null);
  const debouncedLocalSearch = useDebounce(search);
  const debouncedGlobalSearch = useDebounce(globalSearch);
const activeSearch = (debouncedLocalSearch || debouncedGlobalSearch).trim().toLowerCase();
  const filteredRequests = requests.filter(request => {
    const matchesSearch = !activeSearch ||
      request.userName.toLowerCase().includes(activeSearch) ||
      request.subject.toLowerCase().includes(activeSearch);
    return matchesSearch && (filter === 'All' || request.status === filter);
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
    notify('Support request status updated.');
    setStatusChange(null);
  }

  return (
    <div className="page-content">
      <div className="users-header">
        <div>
          <h1>Support Requests</h1>
          <p>Manage and track all user support requests.</p>
        </div>
      </div>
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
      <h2>{requests.filter(r => r.status === 'Pending').length}</h2>
    </div>
    <div className="stat-icon">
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
      <h2>{requests.filter(r => r.status === 'Resolved').length}</h2>
    </div>
    <div className="stat-icon">
      <CheckCircle size={22} />
    </div>
  </div>

</div>

      <div className="users-table-card">
        <div className="users-toolbar">
          <SearchBox value={search} onChange={setSearch} placeholder="Search by user or subject..." />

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
                    <td className="user-name">{request.userName}</td>
                    <td>{request.subject}</td>
                    <td>{request.category}</td>
                    <td>{request.date}</td>
                    <td>
                      <select
                        className="request-status-select"
                        value={request.status}
                        onChange={e =>
                          setStatusChange({ id: request.id, status: e.target.value })
                        }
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
              >
                ×
              </button>
            </div>

            <div className="request-details">
              <p><strong>User:</strong> {selectedRequest.userName}</p>
              <p><strong>Subject:</strong> {selectedRequest.subject}</p>
              <p><strong>Category:</strong> {selectedRequest.category}</p>
              <p><strong>Date:</strong> {selectedRequest.date}</p>
              <p><strong>Status:</strong> {selectedRequest.status}</p>
              <p><strong>Description:</strong> {selectedRequest.description}</p>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(statusChange)}
        title="Update request status?"
        message={statusChange ? `Change this request status to ${statusChange.status}?` : ''}
        confirmText="Update"
        onCancel={() => setStatusChange(null)}
        onConfirm={updateStatus}
      />
    </div>
  );
}

export default SupportRequests;
