import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useUser } from '@clerk/clerk-react';
import { Link } from 'react-router-dom';
import Footer from './Footer';

const TrackIssue = () => {
  const { user } = useUser();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showImageModal, setShowImageModal] = useState(false);
  const [previewImage, setPreviewImage] = useState('');

  useEffect(() => {
    if (!user) return;
    
    const fetchComplaints = async () => {
      try {
        // Add timestamp to prevent caching
        const timestamp = new Date().getTime();
        const response = await axios.get(`http://localhost:3000/api/complaints?t=${timestamp}`, {
          headers: {
            'Cache-Control': 'no-cache',
            'Pragma': 'no-cache',
            'Expires': '0',
          }
        });
        
        // Filter complaints for the current user
        const userComplaints = response.data.filter(complaint => complaint.userId === user.id);
        setComplaints(userComplaints);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching complaints:', err);
        setError('Failed to load complaints');
        setLoading(false);
      }
    };

    fetchComplaints();
    
    // Set up interval to refresh data every 30 seconds
    const intervalId = setInterval(() => {
      console.log("Refreshing complaints data...");
      fetchComplaints();
    }, 30000);
    
    // Clean up interval on component unmount
    return () => clearInterval(intervalId);
  }, [user]);

  const openImagePreview = (imagePath) => {
    setPreviewImage(`http://localhost:3000/${imagePath}`);
    setShowImageModal(true);
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'Pending':
        return 'bg-warning text-dark';
      case 'Accepted':
        return 'bg-info text-white';
      case 'Completed':
        return 'bg-success text-white';
      case 'Rejected':
        return 'bg-danger text-white';
      default:
        return 'bg-secondary text-white';
    }
  };

  const getStatusMessage = (status, complaint) => {
    switch (status) {
      case 'Pending':
        return 'Your complaint is pending assignment to a worker.';
      case 'Accepted':
        return 'Your complaint has been accepted and is being processed.';
      case 'Completed':
        return `Your complaint has been resolved! You earned ${complaint.pointsAwarded} points.`;
      case 'Rejected':
        return complaint.rejectionReason 
          ? `Your complaint was rejected. Reason: ${complaint.rejectionReason}`
          : 'Your complaint was rejected. Please submit a new complaint with clearer information.';
      default:
        return 'Status unknown.';
    }
  };

  if (loading) {
    return (
      <div className="container mt-5">
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-2">Loading complaints...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mt-5">
        <div className="alert alert-danger" role="alert">
          <h4 className="alert-heading">Error!</h4>
          <p>{error}</p>
          <hr />
          <Link to="/user-dashboard" className="btn btn-primary">
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  if (complaints.length === 0) {
    return (
      <div className="container mt-5">
        <div className="alert alert-warning" role="alert">
          <h4 className="alert-heading">No Complaints Found</h4>
          <p>You haven't submitted any complaints yet.</p>
          <hr />
          <Link to="/complaint-form" className="btn btn-primary">
            File a Complaint
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="container mt-4" style={{ minHeight: 'calc(100vh - 18vh - 8vh)' }}>
        <div className="row">
          <div className="col-md-12 mb-4">
            <div className="d-flex justify-content-between align-items-center">
              <h2>Track Your Complaints</h2>
              <div>
                <Link to="/complaint-form" className="btn btn-success me-2">
                  File New Complaint
                </Link>
                <Link to="/user-dashboard" className="btn btn-primary">
                  Back to Dashboard
                </Link>
              </div>
            </div>
            <hr />
          </div>
        </div>

        <div className="row">
          {complaints.map(complaint => (
            <div className="col-md-6 mb-4" key={complaint._id}>
              <div className="card h-100">
                <div className="card-header bg-primary text-white d-flex justify-content-between align-items-center">
                  <h5 className="mb-0">Complaint #{complaint._id.slice(-6)}</h5>
                  <span className={`badge ${getStatusBadgeClass(complaint.status)}`}>
                    {complaint.status}
                  </span>
                </div>
                <div className="card-body">
                  <div className="row mb-3">
                    <div className="col-md-6">
                      <p><strong>Waste Type:</strong> {complaint.wasteType}</p>
                      <p><strong>Scrap Size:</strong> {complaint.scrapSize}</p>
                      <p><strong>Location:</strong> {complaint.location}</p>
                      <p><strong>Date Submitted:</strong> {new Date(complaint.createdAt).toLocaleDateString()}</p>
                      {complaint.description && (
                        <p><strong>Description:</strong> {complaint.description}</p>
                      )}
                      {complaint.status === 'Completed' && (
                        <p><strong>Points Awarded:</strong> <span className="badge bg-success">{complaint.pointsAwarded} points</span></p>
                      )}
                      {complaint.status === 'Rejected' && complaint.rejectionReason && (
                        <p><strong>Rejection Reason:</strong> <span className="text-danger">{complaint.rejectionReason}</span></p>
                      )}
                    </div>
                    <div className="col-md-6 text-center">
                      <img 
                        src={`http://localhost:3000/${complaint.image}`} 
                        alt="Waste" 
                        className="img-fluid rounded mb-2" 
                        style={{ 
                          maxHeight: '150px', 
                          cursor: 'pointer' 
                        }} 
                        onClick={() => openImagePreview(complaint.image)}
                        title="Click to enlarge"
                      />
                    </div>
                  </div>
                  
                  {/* Status Tracking */}
                  <div className="mt-3">
                    <h6>Status Tracking:</h6>
                    <div className="position-relative mb-3">
                      <div className="progress" style={{ height: '4px' }}>
                        <div 
                          className={`progress-bar ${
                            complaint.status === 'Rejected' ? 'bg-danger' : 'bg-success'
                          }`} 
                          role="progressbar" 
                          style={{ 
                            width: 
                              complaint.status === 'Pending' ? '25%' : 
                              complaint.status === 'Accepted' ? '50%' : 
                              complaint.status === 'Completed' || complaint.status === 'Rejected' ? '100%' : '0%' 
                          }}
                          aria-valuenow={
                            complaint.status === 'Pending' ? 25 : 
                            complaint.status === 'Accepted' ? 50 : 
                            complaint.status === 'Completed' || complaint.status === 'Rejected' ? 100 : 0
                          }
                          aria-valuemin="0" 
                          aria-valuemax="100"
                        ></div>
                      </div>
                      <div className="d-flex justify-content-between mt-2">
                        <div className="text-center">
                          <div className={`rounded-circle ${complaint.status !== 'Rejected' ? 'bg-success' : 'bg-danger'} text-white d-flex align-items-center justify-content-center mx-auto mb-2`} style={{width: '25px', height: '25px', fontSize: '12px'}}>1</div>
                          <small>Reported</small>
                        </div>
                        <div className="text-center">
                          <div className={`rounded-circle ${complaint.status === 'Accepted' || complaint.status === 'Completed' ? 'bg-success' : complaint.status === 'Rejected' ? 'bg-danger' : 'bg-secondary'} text-white d-flex align-items-center justify-content-center mx-auto mb-2`} style={{width: '25px', height: '25px', fontSize: '12px'}}>2</div>
                          <small>Accepted</small>
                        </div>
                        <div className="text-center">
                          <div className={`rounded-circle ${complaint.status === 'Completed' ? 'bg-success' : complaint.status === 'Rejected' ? 'bg-danger' : 'bg-secondary'} text-white d-flex align-items-center justify-content-center mx-auto mb-2`} style={{width: '25px', height: '25px', fontSize: '12px'}}>3</div>
                          <small>{complaint.status === 'Rejected' ? 'Rejected' : 'Completed'}</small>
                        </div>
                      </div>
                    </div>
                    <div className="alert alert-info py-2">
                      <small>{getStatusMessage(complaint.status, complaint)}</small>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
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

      <Footer />
    </div>
  );
};

export default TrackIssue;


