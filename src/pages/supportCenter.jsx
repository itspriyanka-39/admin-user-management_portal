
import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import { useAppContext } from '../context/AppContext';
import FormField from '../components/FormField';
import StatusBadge from '../components/StatusBadge';
import ConfirmModal from '../components/ConfirmModal';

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
  Trash2
} from 'lucide-react';

function SupportCenter() {
  const { users, requests, setRequests, auth, notify } = useAppContext();

  const location = useLocation();
  const navigate = useNavigate();

  const userId = auth.userId;

  const currentUser = users.find(
    user => String(user.id) === String(userId)
  );

  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState('Technical');
  const [description, setDescription] = useState('');

  const [fieldErrors, setFieldErrors] = useState({});
  const [editFieldErrors, setEditFieldErrors] = useState({});

  const [selectedRequest, setSelectedRequest] = useState(null);
  const [editingRequest, setEditingRequest] = useState(null);
  const [deleteRequest, setDeleteRequest] = useState(null);

  const [editSubject, setEditSubject] = useState('');
  const [editCategory, setEditCategory] = useState('Technical');
  const [editDescription, setEditDescription] = useState('');

  const myRequests = requests.filter(
    request => String(request.userId) === String(userId)
  );

  // Open request from Navbar notification
  useEffect(() => {
    const requestId = location.state?.requestId;

    if (requestId == null) return;

    const matchingRequest = requests.find(
      request =>
        String(request.id) === String(requestId) &&
        String(request.userId) === String(userId)
    );

    if (matchingRequest) {
      setSelectedRequest(matchingRequest);
    }

    navigate(location.pathname, {
      replace: true,
      state: null
    });
  }, [location.state, location.pathname, requests, userId, navigate]);

  // Keep selected request details updated
  useEffect(() => {
    if (!selectedRequest) return;

    const updatedRequest = requests.find(
      request => String(request.id) === String(selectedRequest.id)
    );

    if (updatedRequest) {
      setSelectedRequest(updatedRequest);
    }
  }, [requests]);

  const pending = myRequests.filter(
    request => request.status === 'Pending'
  ).length;

  const inProgress = myRequests.filter(
    request => request.status === 'In Progress'
  ).length;

  const resolved = myRequests.filter(
    request => request.status === 'Resolved'
  ).length;

  function handleSubmit(e) {
    e.preventDefault();

    const nextErrors = {
      subject: subject.trim() ? '' : 'Subject is required',
      description: description.trim() ? '' : 'Description is required'
    };

    setFieldErrors(nextErrors);

    if (nextErrors.subject || nextErrors.description) return;

    const today = new Date();

    const date = [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, '0'),
      String(today.getDate()).padStart(2, '0')
    ].join('-');

    const newRequest = {
      id: Date.now(),
      userId: currentUser.id,
      userName: currentUser.name,
      subject: subject.trim(),
      category,
      date,
      status: 'Pending',
      description: description.trim()
    };

    setRequests(previousRequests => [
      newRequest,
      ...previousRequests
    ]);

    setSubject('');
    setCategory('Technical');
    setDescription('');
    setFieldErrors({});

    notify(
      'Your support request has been submitted successfully.',
      'success'
    );
  }

  function openEditForm(request) {
    setEditFieldErrors({});
    setEditingRequest(request);
    setEditSubject(request.subject);
    setEditCategory(request.category);
    setEditDescription(request.description);
  }

  function closeEditForm() {
    setEditingRequest(null);
    setEditFieldErrors({});
  }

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
              description: editDescription.trim()
            }
          : request
      )
    );

    setEditingRequest(null);
    setEditFieldErrors({});

    notify(
      'Your support request has been updated successfully.',
      'success'
    );
  }

  // Delete user's own support request
  function handleDeleteRequest() {
    if (!deleteRequest) return;

    const requestId = String(deleteRequest.id);

    setRequests(previousRequests =>
      previousRequests.filter(
        request =>
          !(
            String(request.id) === requestId &&
            String(request.userId) === String(userId)
          )
      )
    );

    if (
      selectedRequest &&
      String(selectedRequest.id) === requestId
    ) {
      setSelectedRequest(null);
    }

    if (
      editingRequest &&
      String(editingRequest.id) === requestId
    ) {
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

        {/* REQUEST SUMMARY */}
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

        {/* NEW REQUEST FORM */}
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
                    setFieldErrors(prev => ({ ...prev, subject: '' }));
                  }}
                  aria-invalid={Boolean(fieldErrors.subject)}
                />
              </FormField>

              <FormField label="Category *">
                <select
                  value={category}
                  onChange={e => setCategory(e.target.value)}
                >
                  <option value="Technical">Technical</option>
                  <option value="Account">Account</option>
                  <option value="Billing">Billing</option>
                  <option value="Other">Other</option>
                </select>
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
                  setFieldErrors(prev => ({ ...prev, description: '' }));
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

        {/* MY REQUESTS */}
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

            <div className="support-requests-table-wrapper">

              <table className="support-requests-table">

                <thead>
                  <tr>
                    <th>Subject</th>
                    <th>Category</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {myRequests.map(request => (

                    <tr key={request.id}>

                      <td>{request.subject}</td>
                      <td>{request.category}</td>
                      <td>{request.date}</td>

                      <td>
                        <StatusBadge status={request.status} />
                      </td>

                      <td>
                        <div className="support-action-buttons">

                          <button
                            type="button"
                            className="support-view-btn"
                            onClick={() => setSelectedRequest(request)}
                          >
                            <Eye size={16} />
                            View
                          </button>

                          {request.status === 'Pending' && (
                            <button
                              type="button"
                              className="support-edit-btn"
                              onClick={() => openEditForm(request)}
                            >
                              <Pencil size={16} />
                              Edit
                            </button>
                          )}

                          <button
                            type="button"
                            className="support-delete-btn"
                            onClick={() => setDeleteRequest(request)}
                          >
                            <Trash2 size={16} />
                            Delete
                          </button>

                        </div>
                      </td>

                    </tr>

                  ))}
                </tbody>

              </table>

            </div>

          )}

        </div>

        {/* VIEW DETAILS MODAL */}
        {selectedRequest && (

          <div className="modal-overlay">

            <div className="user-modal support-detail-modal">

              <div className="modal-header">
                <div>
                  <h2>Request Details</h2>
                  <p>Information about your support request.</p>
                </div>

                <button
                  type="button"
                  className="close-modal"
                  onClick={() => setSelectedRequest(null)}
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

            </div>

          </div>

        )}

        {/* EDIT REQUEST MODAL */}
        {editingRequest && (

          <div className="modal-overlay">

            <div className="user-modal support-edit-modal">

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
                  <select
                    value={editCategory}
                    onChange={e => setEditCategory(e.target.value)}
                  >
                    <option value="Technical">Technical</option>
                    <option value="Account">Account</option>
                    <option value="Billing">Billing</option>
                    <option value="Other">Other</option>
                  </select>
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
