import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useUser } from '@clerk/clerk-react';
import Footer from './Footer';
import { Link } from 'react-router-dom';

const UserDashboard = () => {
  const { user } = useUser();
  const [myComplaints, setMyComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showImageModal, setShowImageModal] = useState(false);
  const [previewImage, setPreviewImage] = useState('');

  useEffect(() => {
    if (user) {
      fetchMyComplaints();
      
      // Set up interval to refresh data every 5 seconds
      const intervalId = setInterval(fetchMyComplaints, 5000);
      
      // Clean up interval on component unmount
      return () => clearInterval(intervalId);
    }
  }, [user]);

  const fetchMyComplaints = async () => {
    if (!user) return;
    
    try {
      // Add timestamp to prevent caching
      const timestamp = new Date().getTime();
      const res = await axios.get(`http://localhost:3000/api/complaints?t=${timestamp}`);
      
      // Filter complaints for the current user
      const userComplaints = res.data.filter(complaint => complaint.userId === user.id);
      setMyComplaints(userComplaints);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching complaints', err);
      setLoading(false);
    }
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
    <div className="container mt-5" style={{ minHeight: 'calc(100vh - 18vh - 8vh)' }}>
      <h2 className="text-center text-primary mb-4">My Complaints</h2>
      
      {myComplaints.length === 0 ? (
        <div className="text-center py-5">
          <h4 className="text-muted">You haven't submitted any complaints yet</h4>
          <p>Go to the File Complaint page to report waste issues</p>
        </div>
      ) : (
        <div className="row">
          {myComplaints.map(complaint => (
            <div className="col-md-6 mb-4" key={complaint._id}>
              <div className="card h-100">
                <div className="card-header bg-light d-flex justify-content-between align-items-center">
                  <h5 className="mb-0">Type: {complaint.wasteType}</h5>
                  <span className={`badge ${getStatusBadgeClass(complaint.status)}`}>
                    {complaint.status}
                  </span>
                </div>
                <div className="card-body">
                  <div className="text-center mb-3">
                    <img 
                      src={`http://localhost:3000/${complaint.image}`} 
                      alt="Scrap" 
                      className="img-fluid" 
                      style={{ 
                        maxHeight: '200px', 
                        objectFit: 'cover',
                        cursor: 'pointer' 
                      }}
                      onClick={() => openImagePreview(complaint.image)}
                      title="Click to enlarge" 
                    />
                  </div>
                  <p><strong>Location:</strong> {complaint.location}</p>
                  {complaint.description && (
                    <p><strong>Description:</strong> {complaint.description}</p>
                  )}
                  {complaint.scrapSize && (
                    <p><strong>Size:</strong> {complaint.scrapSize}</p>
                  )}
                  <p><strong>Reported:</strong> {new Date(complaint.createdAt).toLocaleDateString()}</p>
                  
                  {/* Status tracking information */}
                  <div className="mt-3 p-3 bg-light rounded">
                    <h6 className="mb-3">Status Tracking:</h6>
                    <div className="d-flex justify-content-between position-relative">
                      <div className="text-center">
                        <div className={`rounded-circle ${complaint.status === 'Pending' || complaint.status === 'Accepted' || complaint.status === 'Completed' ? 'bg-success' : 'bg-danger'} text-white d-flex align-items-center justify-content-center mx-auto mb-2`} style={{width: '30px', height: '30px'}}>1</div>
                        <small>Reported</small>
                      </div>
                      <div className="text-center">
                        <div className={`rounded-circle ${complaint.status === 'Accepted' || complaint.status === 'Completed' ? 'bg-success' : complaint.status === 'Rejected' ? 'bg-danger' : 'bg-secondary'} text-white d-flex align-items-center justify-content-center mx-auto mb-2`} style={{width: '30px', height: '30px'}}>2</div>
                        <small>Accepted</small>
                      </div>
                      <div className="text-center">
                        <div className={`rounded-circle ${complaint.status === 'Completed' ? 'bg-success' : complaint.status === 'Rejected' ? 'bg-danger' : 'bg-secondary'} text-white d-flex align-items-center justify-content-center mx-auto mb-2`} style={{width: '30px', height: '30px'}}>3</div>
                        <small>Completed</small>
                      </div>
                      {/* Progress bar connecting the circles */}
                      <div className="position-absolute" style={{top: '15px', left: '15%', width: '70%', height: '2px', backgroundColor: '#dee2e6', zIndex: '0'}}></div>
                      <div className="position-absolute" style={{
                        top: '15px', 
                        left: '15%', 
                        width: complaint.status === 'Pending' ? '0%' : 
                               complaint.status === 'Accepted' ? '35%' : 
                               complaint.status === 'Completed' ? '70%' : '0%', 
                        height: '2px', 
                        backgroundColor: '#28a745', 
                        zIndex: '1'
                      }}></div>
                    </div>
                    
                    {/* Status message */}
                    <div className="mt-3 text-center">
                      {complaint.status === 'Pending' && (
                        <p className="text-warning mb-0">Your complaint is pending assignment to a worker.</p>
                      )}
                      {complaint.status === 'Accepted' && (
                        <p className="text-info mb-0">Your complaint has been accepted and is being processed.</p>
                      )}
                      {complaint.status === 'Completed' && (
                        <p className="text-success mb-0">
                          Your complaint has been resolved! You earned {complaint.pointsAwarded} points.
                        </p>
                      )}
                      {complaint.status === 'Rejected' && (
                        <p className="text-danger mb-0">Your complaint was rejected. Please submit a new complaint with clearer information.</p>
                      )}
                    </div>
                  </div>
                  <div className="mt-3">
                    <Link 
                      to={`/track-issue/${complaint._id}`} 
                      className="btn btn-primary w-100"
                    >
                      Track This Issue
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      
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

export default UserDashboard;
