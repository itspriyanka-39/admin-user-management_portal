
import { useMemo, useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { useLocation, useNavigate } from 'react-router-dom';

import useDebounce from '../hooks/useDebounce';
import ConfirmModal from '../components/ConfirmModal';
import SearchBox from '../components/SearchBox';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';
import CustomSelect from '../components/CustomSelect';

import { useAppContext } from '../hooks/useAppContext';

import {
  Eye,
  MessageSquare,
  Clock3,
  CheckCircle,
  X,
  Trash2,
  Send
} from 'lucide-react';

function createRecordId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function SupportRequests() {
  const {
    users = [],
    requests = [],
    setRequests,
    notify,
    addNotification,
    auth
  } = useAppContext();

  const location = useLocation();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [sortBy, setSortBy] = useState('Newest');

  const [localSelectedRequestId, setLocalSelectedRequestId] = useState(null);
  const [statusChange, setStatusChange] = useState(null);
  const [deleteRequest, setDeleteRequest] = useState(null);

  const [replyMessage, setReplyMessage] = useState('');
  const [replyError, setReplyError] = useState('');

  // DEBOUNCED SEARCH
  const debouncedLocalSearch = useDebounce(search, 300);
  const activeSearch = debouncedLocalSearch.trim().toLowerCase();

  const selectedRequestId =
    localSelectedRequestId ?? location.state?.requestId ?? null;

  const selectedRequest = requests.find(
    request => String(request.id) === String(selectedRequestId)
  );

  // GET REQUEST USER NAME
  const getRequestUserName = useCallback((request) => {
    const matchingUser = users.find(
      user => String(user.id) === String(request.userId)
    );

    return matchingUser?.name || request.userName || 'Unknown User';
  }, [users]);

  const clearNotificationRouteState = useCallback(() => {
    if (location.state?.requestId != null) {
      navigate(location.pathname, {
        replace: true,
        state: null
      });
    }
  }, [location.pathname, location.state?.requestId, navigate]);

  const closeSelectedRequest = useCallback(() => {
    setLocalSelectedRequestId(null);
    setReplyMessage('');
    setReplyError('');
    clearNotificationRouteState();
  }, [clearNotificationRouteState]);

  // CLOSE DETAILS MODAL USING ESCAPE
  useEffect(() => {
    if (!selectedRequest) return;

    const handleEscape = event => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeSelectedRequest();
      }
    };

    window.addEventListener('keydown', handleEscape);

    return () => {
      window.removeEventListener('keydown', handleEscape);
    };
  }, [selectedRequest, closeSelectedRequest]);

  // COMBINED SEARCH + FILTERS + SORTING
  const filteredRequests = useMemo(() => {
    const result = requests.filter(request => {
      const userName = getRequestUserName(request).toLowerCase();
      const subject = String(request.subject || '').toLowerCase();

      const matchesSearch =
        !activeSearch ||
        userName.includes(activeSearch) ||
        subject.includes(activeSearch);

      const matchesStatus =
        filter === 'All' || request.status === filter;

      const matchesPriority =
        priorityFilter === 'All' ||
        (request.priority || 'Medium') === priorityFilter;

      return matchesSearch && matchesStatus && matchesPriority;
    });

    const priorityOrder = {
      High: 3,
      Medium: 2,
      Low: 1
    };

    function getRequestTime(request) {
      if (request.createdAt) {
        const createdTime = new Date(request.createdAt).getTime();

        if (!Number.isNaN(createdTime)) {
          return createdTime;
        }
      }

      const numericId = Number(request.id);

      if (Number.isFinite(numericId)) {
        return numericId;
      }

      const dateTime = new Date(request.date).getTime();

      return Number.isNaN(dateTime) ? 0 : dateTime;
    }

    result.sort((a, b) => {
      if (sortBy === 'Highest Priority') {
        const priorityDifference =
          (priorityOrder[b.priority || 'Medium'] || 2) -
          (priorityOrder[a.priority || 'Medium'] || 2);

        return (
          priorityDifference ||
          getRequestTime(b) - getRequestTime(a)
        );
      }

      if (sortBy === 'Oldest') {
        return getRequestTime(a) - getRequestTime(b);
      }

      return getRequestTime(b) - getRequestTime(a);
    });

    return result;
  }, [
    requests,
    activeSearch,
    filter,
    priorityFilter,
    sortBy,
    getRequestUserName
  ]);

  // UPDATE REQUEST STATUS
  function updateStatus() {
    if (!statusChange) return;

    const resolutionNote = statusChange.resolutionNote?.trim() || '';

    if (statusChange.status === 'Resolved' && !resolutionNote) {
      setStatusChange(previous => ({
        ...previous,
        error: 'Please enter a resolution note.'
      }));
      return;
    }

    const currentRequest = requests.find(
      request => String(request.id) === String(statusChange.id)
    );

    if (!currentRequest) return;

    if (currentRequest.status === statusChange.status) {
      setStatusChange(null);
      return;
    }

    const oldStatus = currentRequest.status;
    const newStatus = statusChange.status;

    setRequests(previousRequests =>
      previousRequests.map(request => {
        if (String(request.id) !== String(statusChange.id)) {
          return request;
        }

        const updatedRequest = {
          ...request,
          status: newStatus
        };

        if (newStatus === 'Resolved') {
          updatedRequest.replies = [
            ...(request.replies || []),
            {
              id: createRecordId(),
              senderRole: 'admin',
              senderName: 'Admin',
              message: `Resolution Note: ${resolutionNote}`,
              createdAt: new Date().toISOString()
            }
          ];
        }

        return updatedRequest;
      })
    );

    addNotification({
      recipientRole: 'user',
      recipientUserId: currentRequest.userId,
      requestId: currentRequest.id,
      title: 'Ticket Status Updated',
      message: `Your ticket "${currentRequest.subject}" status changed from ${oldStatus} to ${newStatus}.`
    });

    notify('Support request status updated.');
    setStatusChange(null);
  }

  // SEND ADMIN REPLY
  function handleSendReply() {
    const message = replyMessage.trim();

    if (!message) {
      setReplyError('Please enter a reply.');
      return;
    }

    if (!selectedRequest) return;

    const newReply = {
      id: createRecordId(),
      senderRole: 'admin',
      senderName: 'Admin',
      message,
      createdAt: new Date().toISOString()
    };

    setRequests(previousRequests =>
      previousRequests.map(request =>
        String(request.id) === String(selectedRequest.id)
          ? {
              ...request,
              replies: [...(request.replies || []), newReply]
            }
          : request
      )
    );

    addNotification({
      recipientRole: 'user',
      recipientUserId: selectedRequest.userId,
      requestId: selectedRequest.id,
      title: 'New Admin Reply',
      message: `Admin replied to your ticket "${selectedRequest.subject}".`
    });

    setReplyMessage('');
    setReplyError('');
    notify('Reply sent successfully.');
  }

  // DELETE REQUEST
  function handleDeleteRequest() {
    if (!deleteRequest) return;

    const requestId = String(deleteRequest.id);

    setRequests(previousRequests =>
      previousRequests.filter(
        request => String(request.id) !== requestId
      )
    );

    if (String(selectedRequestId) === requestId) {
      setLocalSelectedRequestId(null);
      clearNotificationRouteState();
    }

    setDeleteRequest(null);
    notify('Support request deleted successfully.', 'success');
  }

  function formatReplyDate(date) {
    if (!date) return '';
    return new Date(date).toLocaleString();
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

      {/* SUMMARY CARDS */}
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
          <div className="stat-icon pending-requests-icon">
            <Clock3 size={22} />
          </div>
        </div>

        <div>
          <div>
            <span>In Progress</span>
            <h2>{requests.filter(r => r.status === 'In Progress').length}</h2>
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

          {/* STATUS FILTER */}
          <CustomSelect
            value={filter}
            onChange={setFilter}
            options={[
              { value: 'All', label: 'All Status' },
              { value: 'Pending', label: 'Pending' },
              { value: 'In Progress', label: 'In Progress' },
              { value: 'Resolved', label: 'Resolved' }
            ]}
          />

          {/* PRIORITY FILTER */}
          <CustomSelect
            value={priorityFilter}
            onChange={setPriorityFilter}
            options={[
              { value: 'All', label: 'All Priorities' },
              { value: 'High', label: 'High Priority' },
              { value: 'Medium', label: 'Medium Priority' },
              { value: 'Low', label: 'Low Priority' }
            ]}
          />

          {/* SORT DROPDOWN */}
          <CustomSelect
            value={sortBy}
            onChange={setSortBy}
            options={[
              { value: 'Newest', label: 'Newest First' },
              { value: 'Oldest', label: 'Oldest First' },
              { value: 'Highest Priority', label: 'Highest Priority' }
            ]}
          />

        </div>

        <div className="table-scroll">
          <table className="users-table">

            <thead>
              <tr>
                <th>USER NAME</th>
                <th>SUBJECT</th>
                <th>CATEGORY</th>
                <th>PRIORITY</th>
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
                      {getRequestUserName(request)}
                    </td>

                    <td>{request.subject}</td>

                    <td>{request.category}</td>

                    <td>
                      <PriorityBadge priority={request.priority} />
                    </td>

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
                            status: e.target.value,
                            resolutionNote: '',
                            error: ''
                          })
                        }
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
                          onClick={() => {
                            setLocalSelectedRequestId(request.id);
                            setReplyMessage('');
                            setReplyError('');
                          }}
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
                  <td colSpan="7" className="no-users">
                    No support requests found.
                  </td>
                </tr>
              )}
            </tbody>

          </table>
        </div>
      </div>

      {/* REQUEST DETAILS MODAL */}
      {selectedRequest && createPortal(
        <div
          className="request-details-overlay"
          onClick={e => {
            if (e.target === e.currentTarget) {
              closeSelectedRequest();
            }
          }}
        >
          <div
            className="request-details-modal"
            onClick={e => e.stopPropagation()}
          >

            <div className="modal-header">
              <div>
                <h2>Request Details</h2>
                <p>Complete support request information.</p>
              </div>

              <button
                type="button"
                className="close-modal"
                onClick={closeSelectedRequest}
                aria-label="Close request details"
              >
                <X size={20} />
              </button>
            </div>

            <div className="request-details">

              <p>
                <strong>User:</strong>{' '}
                {getRequestUserName(selectedRequest)}
              </p>

              <p>
                <strong>Subject:</strong> {selectedRequest.subject}
              </p>

              <p>
                <strong>Category:</strong> {selectedRequest.category}
              </p>

              <p>
                <strong>Priority:</strong>{' '}
                <PriorityBadge priority={selectedRequest.priority} />
              </p>

              <p>
                <strong>Date:</strong> {selectedRequest.date}
              </p>

              <p>
                <strong>Status:</strong>{' '}
                <StatusBadge status={selectedRequest.status} />
              </p>

              <p>
                <strong>Description:</strong> {selectedRequest.description}
              </p>

            </div>

            {/* CONVERSATION */}
            <div className="ticket-conversation">
              <h3>Conversation</h3>

              <div className="ticket-replies">

                {(selectedRequest.replies || [])
                  .slice()
                  .sort(
                    (a, b) =>
                      new Date(a.createdAt) - new Date(b.createdAt)
                  )
                  .map(reply => (
                    <div
                      key={reply.id}
                      className={`ticket-reply ${
                        String(reply.senderRole || '').toLowerCase() ===
                        String(auth?.role || '').toLowerCase()
                          ? 'own-reply'
                          : 'other-reply'
                      }`}
                    >

                      <div className="ticket-reply-header">
                        <strong>
                          {reply.senderName ||
                            (reply.senderRole === 'admin'
                              ? 'Admin'
                              : 'User')}
                        </strong>

                        <span>
                          {formatReplyDate(reply.createdAt)}
                        </span>
                      </div>

                      <p>{reply.message}</p>

                    </div>
                  ))}

                {(!selectedRequest.replies ||
                  selectedRequest.replies.length === 0) && (
                  <p className="no-replies">No replies yet.</p>
                )}

              </div>

              {/* ADMIN REPLY FORM */}
              <form
                className="ticket-reply-form"
                onSubmit={e => {
                  e.preventDefault();
                  handleSendReply();
                }}
              >

                <label htmlFor="adminReply">Write a reply</label>

                <textarea
                  id="adminReply"
                  value={replyMessage}
                  onChange={e => {
                    setReplyMessage(e.target.value);
                    setReplyError('');
                  }}
                  placeholder="Type your reply..."
                  rows="3"
                />

                {replyError && (
                  <p className="input-error">{replyError}</p>
                )}

                <button type="submit" className="primary-btn">
                  <Send size={16} />
                  Send Reply
                </button>

              </form>
            </div>

          </div>
        </div>,
        document.body
      )}

      {/* STATUS UPDATE MODAL */}
      {statusChange && createPortal(
        <div className="modal-overlay">
          <div className="user-modal">

            <div className="modal-header">
              <div>
                <h2>Update Request Status</h2>
                <p>Confirm the new status for this request.</p>
              </div>

              <button
                type="button"
                className="close-modal"
                onClick={() => setStatusChange(null)}
                aria-label="Close status modal"
              >
                <X size={20} />
              </button>
            </div>

            <div className="modal-form">

              <p>
                Change request status to{' '}
                <strong>{statusChange.status}</strong>?
              </p>

              {statusChange.status === 'Resolved' && (
                <div className="form-group">

                  <label htmlFor="resolutionNote">
                    Resolution Note *
                  </label>

                  <textarea
                    id="resolutionNote"
                    rows="4"
                    value={statusChange.resolutionNote}
                    onChange={e =>
                      setStatusChange(previous => ({
                        ...previous,
                        resolutionNote: e.target.value,
                        error: ''
                      }))
                    }
                    placeholder="Explain how this issue was resolved..."
                  />

                  <small>
                    A resolution note is required before resolving a ticket.
                  </small>

                </div>
              )}

              {statusChange.error && (
                <p className="input-error">{statusChange.error}</p>
              )}

              <div className="modal-actions">

                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() => setStatusChange(null)}
                >
                  Cancel
                </button>

                <button
                  type="button"
                  className="primary-btn"
                  onClick={updateStatus}
                >
                  Confirm Update
                </button>

              </div>
            </div>

          </div>
        </div>,
        document.body
      )}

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
