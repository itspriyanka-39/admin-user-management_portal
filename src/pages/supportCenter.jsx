
import { useState, useEffect, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import { useAppContext } from '../hooks/useAppContext';
import FormField from '../components/FormField';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';
import ConfirmModal from '../components/ConfirmModal';
import CustomSelect from '../components/CustomSelect';

import {
  Send,
  Eye,
  X,
  MessageSquare,
  Clock3,
  CheckCircle,
  Ticket,
  Pencil,
  Save,
  Trash2,
  RotateCcw,
  Search
} from 'lucide-react';

function createRecordId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function SupportCenter() {
  const {
    users,
    requests,
    setRequests,
    auth,
    notify,
    addNotification
  } = useAppContext();

  const location = useLocation();
  const navigate = useNavigate();
const currentUser = auth.user || users.find(
  user =>
    String(user.id) === String(auth.userId)
);

const userId = String(
  currentUser?._id || currentUser?.id || auth.userId || ''
);


  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState('Technical');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('Medium');

  const [fieldErrors, setFieldErrors] = useState({});
  const [editFieldErrors, setEditFieldErrors] = useState({});

  const [replyMessage, setReplyMessage] = useState('');
  const [replyError, setReplyError] = useState('');

  const [localSelectedRequestId, setLocalSelectedRequestId] = useState(null);
  const [editingRequest, setEditingRequest] = useState(null);
  const [deleteRequest, setDeleteRequest] = useState(null);

  const [editSubject, setEditSubject] = useState('');
  const [editCategory, setEditCategory] = useState('Technical');
  const [editDescription, setEditDescription] = useState('');
  const [editPriority, setEditPriority] = useState('Medium');

  // MY REQUESTS FILTERS
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');

  const selectedRequestId =
    localSelectedRequestId ?? location.state?.requestId ?? null;

  const selectedRequest = requests.find(
    request =>
      String(request.id) === String(selectedRequestId) &&
      String(request.userId) === String(userId)
  );

  const myRequests = requests.filter(
    request => String(request.userId) === String(userId)
  );

  // FILTERED USER REQUESTS
  const filteredMyRequests = myRequests.filter(request => {
    const searchText = search.trim().toLowerCase();

    const matchesSearch =
      !searchText ||
      String(request.subject || '').toLowerCase().includes(searchText);

    const matchesStatus =
      statusFilter === 'All' || request.status === statusFilter;

    const matchesPriority =
      priorityFilter === 'All' ||
      (request.priority || 'Medium') === priorityFilter;

    const matchesCategory =
      categoryFilter === 'All' ||
      request.category === categoryFilter;

    return (
      matchesSearch &&
      matchesStatus &&
      matchesPriority &&
      matchesCategory
    );
  });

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

  // CLOSE REQUEST DETAILS MODAL WITH ESCAPE
  useEffect(() => {
    if (!selectedRequest) return;

    const handleEscape = event => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        closeSelectedRequest();
      }
    };

    window.addEventListener('keydown', handleEscape);

    return () => {
      window.removeEventListener('keydown', handleEscape);
    };
  }, [selectedRequest, closeSelectedRequest]);

  const pending = myRequests.filter(
    request => request.status === 'Pending'
  ).length;

  const inProgress = myRequests.filter(
    request => request.status === 'In Progress'
  ).length;

  const resolved = myRequests.filter(
    request => request.status === 'Resolved'
  ).length;

  // SUBMIT NEW SUPPORT REQUEST
  function handleSubmit(e) {
    e.preventDefault();

    const nextErrors = {
      subject: subject.trim() ? '' : 'Subject is required',
      description: description.trim() ? '' : 'Description is required'
    };

    setFieldErrors(nextErrors);

    if (nextErrors.subject || nextErrors.description) return;

    if (!currentUser) {
      notify('User details not found. Please login again.', 'error');
      return;
    }

    const today = new Date();

    const date = [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, '0'),
      String(today.getDate()).padStart(2, '0')
    ].join('-');

    const newRequest = {
      id: createRecordId(),
      userId: currentUser.id,
      userName: currentUser.name,
      subject: subject.trim(),
      category,
      date,
      status: 'Pending',
      priority,
      description: description.trim(),
      replies: []
    };

    setRequests(previousRequests => [
      newRequest,
      ...previousRequests
    ]);

    // NOTIFY ADMIN ABOUT NEW SUPPORT REQUEST
    addNotification({
      recipientRole: 'admin',
      requestId: newRequest.id,
      title: 'New Support Request',
      message: `${currentUser.name} submitted a new support request: "${newRequest.subject}".`
    });

    setSubject('');
    setCategory('Technical');
    setDescription('');
    setPriority('Medium');
    setFieldErrors({});

    notify(
      'Your support request has been submitted successfully.',
      'success'
    );
  }

  // SEND USER REPLY
  function handleSendReply(e) {
    e.preventDefault();

    const message = replyMessage.trim();

    if (!message) {
      setReplyError('Please enter a message.');
      return;
    }

    const latestRequest = requests.find(
      request =>
        String(request.id) === String(selectedRequestId) &&
        String(request.userId) === String(userId)
    );

    if (
      !latestRequest ||
      !['Pending', 'In Progress'].includes(latestRequest.status)
    ) {
      notify('You cannot reply to this ticket.', 'error');
      return;
    }

    const newReply = {
      id: createRecordId(),
      senderRole: 'user',
      senderName: currentUser.name,
      message,
      createdAt: new Date().toISOString()
    };

    setRequests(previousRequests =>
      previousRequests.map(request =>
        String(request.id) === String(selectedRequestId) &&
        String(request.userId) === String(userId) &&
        ['Pending', 'In Progress'].includes(request.status)
          ? {
              ...request,
              replies: [
                ...(Array.isArray(request.replies) ? request.replies : []),
                newReply
              ]
            }
          : request
      )
    );

    addNotification({
      recipientRole: 'admin',
      requestId: selectedRequest.id,
      title: 'New Ticket Reply',
      message: `${currentUser.name} replied to "${selectedRequest.subject}".`
    });

    setReplyMessage('');
    setReplyError('');

    notify('Reply sent successfully.', 'success');
  }

  // REOPEN RESOLVED TICKET
  function handleReopenTicket() {
    if (!selectedRequest) return;

    const latestRequest = requests.find(
      request =>
        String(request.id) === String(selectedRequest.id) &&
        String(request.userId) === String(userId)
    );

    if (!latestRequest || latestRequest.status !== 'Resolved') {
      notify('This ticket cannot be reopened.', 'error');
      return;
    }

    setRequests(previousRequests =>
      previousRequests.map(request =>
        String(request.id) === String(selectedRequest.id) &&
        String(request.userId) === String(userId) &&
        request.status === 'Resolved'
          ? {
              ...request,
              status: 'Pending'
            }
          : request
      )
    );

    addNotification({
      recipientRole: 'admin',
      requestId: selectedRequest.id,
      title: 'Ticket Reopened',
      message: `${currentUser.name} reopened "${selectedRequest.subject}".`
    });

    notify('Ticket reopened successfully.', 'success');
  }

  // OPEN EDIT FORM
  function openEditForm(request) {
    if (request.status !== 'Pending') {
      notify('Only pending requests can be edited.', 'error');
      return;
    }

    setEditFieldErrors({});
    setEditingRequest(request);
    setEditSubject(request.subject);
    setEditCategory(request.category);
    setEditDescription(request.description);
    setEditPriority(request.priority || 'Medium');
  }

  function closeEditForm() {
    setEditingRequest(null);
    setEditFieldErrors({});
  }

  // UPDATE SUPPORT REQUEST
  function handleEditSubmit(e) {
    e.preventDefault();

    const nextErrors = {
      subject: editSubject.trim() ? '' : 'Subject is required',
      description: editDescription.trim() ? '' : 'Description is required'
    };

    setEditFieldErrors(nextErrors);

    if (nextErrors.subject || nextErrors.description) return;

    const latestRequest = requests.find(
      request =>
        String(request.id) === String(editingRequest.id) &&
        String(request.userId) === String(userId)
    );

    if (!latestRequest || latestRequest.status !== 'Pending') {
      notify('This request can no longer be edited.', 'error');
      return;
    }

    setRequests(previousRequests =>
      previousRequests.map(request =>
        String(request.id) === String(editingRequest.id) &&
        String(request.userId) === String(userId) &&
        request.status === 'Pending'
          ? {
              ...request,
              subject: editSubject.trim(),
              category: editCategory,
              description: editDescription.trim(),
              priority: editPriority
            }
          : request
      )
    );

    setEditingRequest(null);
    setEditFieldErrors({});

    notify('Your support request has been updated successfully.', 'success');
  }

  // DELETE SUPPORT REQUEST
  function handleDeleteRequest() {
    if (!deleteRequest) return;

    const requestId = String(deleteRequest.id);

    const latestRequest = requests.find(
      request =>
        String(request.id) === requestId &&
        String(request.userId) === String(userId)
    );

    if (!latestRequest || latestRequest.status !== 'Pending') {
      setDeleteRequest(null);
      notify('Only pending requests can be deleted.', 'error');
      return;
    }

    setRequests(previousRequests =>
      previousRequests.filter(
        request =>
          !(
            String(request.id) === requestId &&
            String(request.userId) === String(userId) &&
            request.status === 'Pending'
          )
      )
    );

    if (String(selectedRequestId) === requestId) {
      setLocalSelectedRequestId(null);
      clearNotificationRouteState();
    }

    if (editingRequest && String(editingRequest.id) === requestId) {
      setEditingRequest(null);
    }

    setDeleteRequest(null);
    notify('Support request deleted successfully.', 'success');
  }

  if (!currentUser) {
    return (
      <div className="support-center-page">
        <p className="support-error">
          User details not found. Please login again.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="support-center-page">

        <div className="support-center-heading">
          <div>
            <h1>Support Center</h1>
            <p>Submit a support request and track its progress.</p>
          </div>
        </div>

        {/* USER REQUEST STATS */}
        <div className="support-user-stats">

          <div className="support-user-stat">
            <div className="support-stat-icon purple">
              <Ticket size={22} />
            </div>
            <div>
              <h3>{myRequests.length}</h3>
              <p>Total Requests</p>
            </div>
          </div>

          <div className="support-user-stat">
            <div className="support-stat-icon orange">
              <Clock3 size={22} />
            </div>
            <div>
              <h3>{pending}</h3>
              <p>Pending</p>
            </div>
          </div>

          <div className="support-user-stat">
            <div className="support-stat-icon blue">
              <MessageSquare size={22} />
            </div>
            <div>
              <h3>{inProgress}</h3>
              <p>In Progress</p>
            </div>
          </div>

          <div className="support-user-stat">
            <div className="support-stat-icon green">
              <CheckCircle size={22} />
            </div>
            <div>
              <h3>{resolved}</h3>
              <p>Resolved</p>
            </div>
          </div>

        </div>

        {/* SUBMIT NEW REQUEST */}
        <div className="support-form-card">

          <div className="support-section-heading">
            <h2>Submit a New Request</h2>
            <p>Tell us about the issue you're facing.</p>
          </div>

          <form onSubmit={handleSubmit} noValidate>

            <div className="support-form-grid">

              <FormField label="Subject *" error={fieldErrors.subject}>
                <input
                  type="text"
                  placeholder="Enter request subject"
                  value={subject}
                  className={fieldErrors.subject ? 'input-error' : ''}
                  onChange={e => {
                    setSubject(e.target.value);
                    setFieldErrors(prev => ({
                      ...prev,
                      subject: ''
                    }));
                  }}
                  aria-invalid={Boolean(fieldErrors.subject)}
                />
              </FormField>

              <FormField label="Category *">
                <CustomSelect
                  value={category}
                  onChange={setCategory}
                  options={[
                    { value: 'Technical', label: 'Technical' },
                    { value: 'Account', label: 'Account' },
                    { value: 'Billing', label: 'Billing' },
                    { value: 'Other', label: 'Other' }
                  ]}
                />
              </FormField>

              <FormField label="Priority *">
                <CustomSelect
                  value={priority}
                  onChange={setPriority}
                  options={[
                    { value: 'Low', label: 'Low' },
                    { value: 'Medium', label: 'Medium' },
                    { value: 'High', label: 'High' }
                  ]}
                />
              </FormField>

            </div>

            <FormField label="Description *" error={fieldErrors.description}>
              <textarea
                rows="5"
                placeholder="Describe your issue in detail..."
                value={description}
                className={fieldErrors.description ? 'input-error' : ''}
                onChange={e => {
                  setDescription(e.target.value);
                  setFieldErrors(prev => ({
                    ...prev,
                    description: ''
                  }));
                }}
                aria-invalid={Boolean(fieldErrors.description)}
              />
            </FormField>

            <button type="submit" className="support-submit-btn">
              <Send size={17} />
              Submit Request
            </button>

          </form>
        </div>

        {/* MY SUPPORT REQUESTS */}
        <div className="my-support-requests-card">

          <div className="support-section-heading">
            <h2>My Support Requests</h2>
            <p>View, edit and track your submitted requests.</p>
          </div>

          {myRequests.length === 0 ? (

            <div className="support-empty-state">
              <MessageSquare size={35} />
              <h3>No Support Requests Yet</h3>
              <p>Your submitted requests will appear here.</p>
            </div>

          ) : (

            <>
              {/* REQUEST FILTERS */}
              <div className="support-user-filters">

                <div className="support-filter-search">
                  <Search size={17} />
                  <input
                    type="text"
                    placeholder="Search by subject..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                  />
                </div>

                <CustomSelect
                  value={statusFilter}
                  onChange={setStatusFilter}
                  options={[
                    { value: 'All', label: 'All Status' },
                    { value: 'Pending', label: 'Pending' },
                    { value: 'In Progress', label: 'In Progress' },
                    { value: 'Resolved', label: 'Resolved' }
                  ]}
                />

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

                <CustomSelect
                  value={categoryFilter}
                  onChange={setCategoryFilter}
                  options={[
                    { value: 'All', label: 'All Categories' },
                    { value: 'Technical', label: 'Technical' },
                    { value: 'Account', label: 'Account' },
                    { value: 'Billing', label: 'Billing' },
                    { value: 'Other', label: 'Other' }
                  ]}
                />

              </div>

              {/* REQUESTS TABLE */}
              <div className="support-requests-table-wrapper">

                <table className="support-requests-table">

                  <thead>
                    <tr>
                      <th>Subject</th>
                      <th>Category</th>
                      <th>Priority</th>
                      <th>Date</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>

                    {filteredMyRequests.length > 0 ? (

                      filteredMyRequests.map(request => (

                        <tr key={request.id}>
                          <td>{request.subject}</td>
                          <td>{request.category}</td>

                          <td>
                            <PriorityBadge priority={request.priority} />
                          </td>

                          <td>{request.date}</td>

                          <td>
                            <StatusBadge status={request.status} />
                          </td>

                          <td>
                            <div className="support-action-buttons">

                              <button
                                type="button"
                                className="support-view-btn"
                                onClick={() => {
                                  setLocalSelectedRequestId(request.id);
                                  setReplyMessage('');
                                  setReplyError('');
                                }}
                              >
                                <Eye size={16} />
                                View
                              </button>

                              {request.status === 'Pending' && (
                                <>
                                  <button
                                    type="button"
                                    className="support-edit-btn"
                                    onClick={() => openEditForm(request)}
                                  >
                                    <Pencil size={16} />
                                    Edit
                                  </button>

                                  <button
                                    type="button"
                                    className="support-delete-btn"
                                    onClick={() => setDeleteRequest(request)}
                                  >
                                    <Trash2 size={16} />
                                    Delete
                                  </button>
                                </>
                              )}

                            </div>
                          </td>
                        </tr>

                      ))

                    ) : (

                      <tr>
                        <td colSpan="6" className="no-users">
                          No matching support requests found.
                        </td>
                      </tr>

                    )}

                  </tbody>

                </table>

              </div>
            </>

          )}

        </div>

        {/* REQUEST DETAILS MODAL */}
        {selectedRequest && (

          <div
            className="user-request-details-overlay"
            onClick={e => {
              if (e.target === e.currentTarget) {
                closeSelectedRequest();
              }
            }}
          >

            <div
              className="user-request-details-modal"
              onClick={e => e.stopPropagation()}
            >

              <div className="modal-header">
                <div>
                  <h2>Request Details</h2>
                  <p>Information about your support request.</p>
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

                <div className="support-section-heading">
                  <h3>Conversation</h3>
                  <p>Communicate with our support team.</p>
                </div>

                <div className="ticket-replies">

                  {(!selectedRequest.replies ||
                    selectedRequest.replies.length === 0) ? (

                    <div className="support-empty-state">
                      <MessageSquare size={25} />
                      <p>No replies yet. Start the conversation!</p>
                    </div>

                  ) : (

                    [...selectedRequest.replies]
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
                            <strong>{reply.senderName || 'Admin'}</strong>

                            <span>
                              {new Date(reply.createdAt).toLocaleString()}
                            </span>
                          </div>

                          <p>{reply.message}</p>

                          <small>
                            {reply.senderRole === 'user' ? 'You' : 'Admin'}
                          </small>

                        </div>
                      ))

                  )}

                </div>

                {/* RESOLVED TICKET / REOPEN */}
                {selectedRequest.status === 'Resolved' ? (

                  <div className="ticket-resolved-message">
                    <CheckCircle size={18} />
                    This ticket is resolved.

                    <button
                      type="button"
                      className="support-reopen-btn"
                      onClick={handleReopenTicket}
                    >
                      <RotateCcw size={16} />
                      Reopen Ticket
                    </button>
                  </div>

                ) : (

                  <form
                    className="ticket-reply-form"
                    onSubmit={handleSendReply}
                    noValidate
                  >

                    <FormField
                      label="Your Reply"
                      error={replyError}
                    >

                      <textarea
                        rows="3"
                        placeholder="Write your message..."
                        value={replyMessage}
                        className={replyError ? 'input-error' : ''}
                        onChange={e => {
                          setReplyMessage(e.target.value);
                          setReplyError('');
                        }}
                        aria-invalid={Boolean(replyError)}
                      />

                    </FormField>

                    <button
                      type="submit"
                      className="support-submit-btn"
                    >
                      <Send size={17} />
                      Send Reply
                    </button>

                  </form>

                )}

              </div>

            </div>

          </div>

        )}

        {/* EDIT REQUEST MODAL */}
        {editingRequest && (

          <div
            className="modal-overlay"
            onClick={e => {
              if (e.target === e.currentTarget) {
                closeEditForm();
              }
            }}
          >

            <div
              className="user-modal support-edit-modal"
              onClick={e => e.stopPropagation()}
            >

              <div className="modal-header">
                <div>
                  <h2>Edit Support Request</h2>
                  <p>Update your request details.</p>
                </div>

                <button
                  type="button"
                  className="close-modal"
                  onClick={closeEditForm}
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleEditSubmit} noValidate>

                <FormField
                  label="Subject *"
                  error={editFieldErrors.subject}
                >
                  <input
                    type="text"
                    value={editSubject}
                    className={editFieldErrors.subject ? 'input-error' : ''}
                    onChange={e => {
                      setEditSubject(e.target.value);
                      setEditFieldErrors(prev => ({
                        ...prev,
                        subject: ''
                      }));
                    }}
                    aria-invalid={Boolean(editFieldErrors.subject)}
                  />
                </FormField>

                <FormField label="Category *">
                  <CustomSelect
                    value={editCategory}
                    onChange={setEditCategory}
                    options={[
                      { value: 'Technical', label: 'Technical' },
                      { value: 'Account', label: 'Account' },
                      { value: 'Billing', label: 'Billing' },
                      { value: 'Other', label: 'Other' }
                    ]}
                  />
                </FormField>

                <FormField label="Priority *">
                  <CustomSelect
                    value={editPriority}
                    onChange={setEditPriority}
                    options={[
                      { value: 'Low', label: 'Low' },
                      { value: 'Medium', label: 'Medium' },
                      { value: 'High', label: 'High' }
                    ]}
                  />
                </FormField>

                <FormField
                  label="Description *"
                  error={editFieldErrors.description}
                >
                  <textarea
                    rows="5"
                    value={editDescription}
                    className={editFieldErrors.description ? 'input-error' : ''}
                    onChange={e => {
                      setEditDescription(e.target.value);
                      setEditFieldErrors(prev => ({
                        ...prev,
                        description: ''
                      }));
                    }}
                    aria-invalid={Boolean(editFieldErrors.description)}
                  />
                </FormField>

                <div className="support-edit-actions">

                  <button
                    type="button"
                    className="support-cancel-btn"
                    onClick={closeEditForm}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="support-submit-btn"
                  >
                    <Save size={17} />
                    Save Changes
                  </button>

                </div>

              </form>

            </div>

          </div>

        )}

      </div>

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

    </>
  );
}

export default SupportCenter;
