import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useUser } from '@clerk/clerk-react';
import Footer from './Footer';

const WorkerDashboard = () => {
  const { user } = useUser();
  const [availableTasks, setAvailableTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastRefresh, setLastRefresh] = useState(new Date());
  const [showImageModal, setShowImageModal] = useState(false);
  const [previewImage, setPreviewImage] = useState('');
  const [rejectReason, setRejectReason] = useState('');
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState(null);

  const fetchTasks = async () => {
    if (!user) return;
    
    try {
      // Use a timestamp parameter to prevent caching
      const timestamp = new Date().getTime();
      const response = await axios.get(`http://localhost:3000/api/complaints?t=${timestamp}`, {
        headers: {
          'Cache-Control': 'no-cache',
          'Pragma': 'no-cache',
          'Expires': '0',
        }
      });
      
      // Show all complaints instead of just pending ones
      const availableTasks = response.data;
      setAvailableTasks(availableTasks);
      
      setLastRefresh(new Date());
      setLoading(false);
      console.log("Tasks refreshed:", new Date().toLocaleTimeString(), 
                  "Available tasks:", availableTasks.length);
    } catch (error) {
      console.error('Error fetching tasks:', error);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
    
    // Set up interval to refresh data every minute
    const intervalId = setInterval(fetchTasks, 60000);
    
    // Clean up interval on component unmount
    return () => clearInterval(intervalId);
  }, [user]);

  const acceptTask = async (taskId) => {
    try {
      console.log(`Accepting task ${taskId} for worker ${user.id}`);
      
      // Try the direct endpoint without /status suffix
      await axios.patch(
        `http://localhost:3000/api/complaints/${taskId}`,
        { 
          status: 'Accepted',
          workerId: user.id,
          assignedWorker: user.id // Add this field to match the model
        }
      );
      
      // Update the task status in the UI immediately
      setAvailableTasks(prevTasks => 
        prevTasks.filter(task => task._id !== taskId)
      );
      
      // Add to my tasks
      setMyTasks(prevTasks => [
        ...prevTasks,
        {
          ...availableTasks.find(task => task._id === taskId),
          status: 'Accepted',
          workerId: user.id,
          assignedWorker: user.id
        }
      ]);
      
      alert('Task accepted successfully!');
    } catch (error) {
      console.error('Error accepting task:', error);
      alert(`Failed to accept task: ${error.message}`);
    }
  };

  const openRejectModal = (taskId) => {
    setSelectedTaskId(taskId);
    setRejectReason('');
    setShowRejectModal(true);
  };

  const rejectTask = async () => {
    if (!selectedTaskId || !rejectReason.trim()) {
      alert('Please provide a reason for rejection');
      return;
    }
    
    try {
      console.log(`Rejecting task ${selectedTaskId} by worker ${user.id} with reason: ${rejectReason}`);
      
      // Try the direct endpoint without /status suffix
      await axios.patch(
        `http://localhost:3000/api/complaints/${selectedTaskId}`,
        { 
          status: 'Rejected',
          workerId: user.id,
          assignedWorker: user.id, // Add this field to match the model
          rejectionReason: rejectReason
        }
      );
      
      // Remove from available tasks
      setAvailableTasks(prevTasks => 
        prevTasks.filter(task => task._id !== selectedTaskId)
      );
      
      setShowRejectModal(false);
      setSelectedTaskId(null);
      setRejectReason('');
      
      alert('Task rejected successfully!');
    } catch (error) {
      console.error('Error rejecting task:', error);
      alert(`Failed to reject task: ${error.message}`);
    }
  };

  const handleManualRefresh = () => {
    setLoading(true);
    fetchTasks();
  };

  const openImagePreview = (imagePath) => {
    setPreviewImage(`http://localhost:3000/${imagePath}`);
    setShowImageModal(true);
  };

  const getStatusBadgeClass = (status) => {
    switch(status) {
      case 'Pending': return 'bg-warning';
      case 'Accepted': return 'bg-info';
      case 'Completed': return 'bg-success';
      case 'Rejected': return 'bg-danger';
      default: return 'bg-secondary';
    }
  };

  if (loading) {
    return <div className="text-center mt-5">Loading...</div>;
  }

  return (
    <div>
      <div className="container mt-4" style={{ minHeight: 'calc(100vh - 18vh - 8vh)' }}>
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2>Worker Dashboard</h2>
          <div>
            <button 
              className="btn btn-primary" 
              onClick={handleManualRefresh}
            >
              Refresh Data
            </button>
            <span className="ms-3 text-muted">
              Last updated: {lastRefresh.toLocaleTimeString()}
            </span>
          </div>
        </div>
        
        {/* Available Tasks Section */}
        <div className="card mb-4">
          <div className="card-header bg-warning text-dark">
            <h3 className="mb-0">Available Tasks ({availableTasks.length})</h3>
          </div>
          <div className="card-body">
            {availableTasks.length === 0 ? (
              <div className="text-center py-5">
                <h4 className="text-muted">No tasks available</h4>
                <p>Check back later for new assignments</p>
              </div>
            ) : (
              <div className="row">
                {availableTasks.map(task => (
                  <div className="col-md-6 mb-4" key={task._id}>
                    <div className="card h-100">
                      <div className="card-header bg-light d-flex justify-content-between align-items-center">
                        <h5 className="mb-0">Type: {task.wasteType}</h5>
                        <span className={`badge ${getStatusBadgeClass(task.status)}`}>
                          {task.status}
                        </span>
                      </div>
                      <div className="card-body">
                        <div className="mb-3">
                          <strong>Location:</strong> {task.location}
                        </div>
                        <div className="mb-3">
                          <strong>Size:</strong> {task.scrapSize}
                        </div>
                        <div className="mb-3">
                          <strong>Description:</strong> {task.description || 'No description provided'}
                        </div>
                        <div className="mb-3">
                          <strong>Reported:</strong> {new Date(task.createdAt).toLocaleString()}
                        </div>
                        <div className="mb-3 text-center">
                          <img 
                            src={`http://localhost:3000/${task.image}`} 
                            alt="Waste" 
                            style={{ 
                              maxWidth: '100%', 
                              maxHeight: '200px', 
                              objectFit: 'cover',
                              cursor: 'pointer' 
                            }} 
                            onClick={() => openImagePreview(task.image)}
                            title="Click to enlarge"
                          />
                        </div>
                        
                        <div className="d-grid gap-2">
                          <div className="d-flex gap-2">
                            <button 
                              onClick={() => acceptTask(task._id)} 
                              className="btn btn-success flex-grow-1"
                            >
                              Accept Task
                            </button>
                            <button 
                              onClick={() => openRejectModal(task._id)} 
                              className="btn btn-danger flex-grow-1"
                            >
                              Reject Task
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      
      {/* Image Preview Modal */}
      {showImageModal && (
        <div className="modal show d-block" tabIndex="-1">
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Image Preview</h5>
                <button type="button" className="btn-close" onClick={() => setShowImageModal(false)}></button>
              </div>
              <div className="modal-body text-center">
                <img 
                  src={previewImage} 
                  alt="Waste Preview" 
                  className="img-fluid" 
                  style={{ maxHeight: '70vh' }} 
                />
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowImageModal(false)}>Close</button>
              </div>
            </div>
          </div>
          <div className="modal-backdrop show"></div>
        </div>
      )}
      
      {/* Reject Task Modal */}
      {showRejectModal && (
        <div className="modal show d-block" tabIndex="-1" style={{backgroundColor: 'rgba(0,0,0,0.5)'}}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Reject Task</h5>
                <button type="button" className="btn-close" onClick={() => setShowRejectModal(false)}></button>
              </div>
              <div className="modal-body">
                <div className="form-group">
                  <label htmlFor="rejectReason" className="form-label">Reason for Rejection:</label>
                  <textarea 
                    id="rejectReason"
                    className="form-control" 
                    rows="4" 
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                    placeholder="Please provide a detailed reason for rejecting this task"
                    required
                  ></textarea>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowRejectModal(false)}>Cancel</button>
                <button 
                  type="button" 
                  className="btn btn-danger" 
                  onClick={rejectTask}
                  disabled={!rejectReason.trim()}
                >
                  Reject Task
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      
      <Footer />
    </div>
  );
};

export default WorkerDashboard;
