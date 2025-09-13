import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useUser } from '@clerk/clerk-react';
import { 
  Chart as ChartJS, 
  ArcElement,
  Tooltip,
  Legend
} from 'chart.js';
import { Pie } from 'react-chartjs-2';
import Footer from './Footer';

// Register only the Chart.js components we need for the pie chart
ChartJS.register(
  ArcElement,
  Tooltip,
  Legend
);

const AdminDashboard = () => {
  const { user } = useUser();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showImageModal, setShowImageModal] = useState(false);
  const [previewImage, setPreviewImage] = useState('');
  const [stats, setStats] = useState({
    pending: 0,
    accepted: 0,
    completed: 0,
    rejected: 0,
    wasteTypes: {}
  });

  useEffect(() => {
    const fetchComplaints = async () => {
      try {
        // Add timestamp to prevent caching
        const timestamp = new Date().getTime();
        const response = await axios.get(`http://localhost:3000/api/complaints?t=${timestamp}`);
        setComplaints(response.data);
        calculateStats(response.data);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching complaints:', error);
        setLoading(false);
      }
    };

    fetchComplaints();
    
    // Set up interval to refresh data every minute
    const intervalId = setInterval(fetchComplaints, 60000);
    
    // Clean up interval on component unmount
    return () => clearInterval(intervalId);
  }, []);

  const calculateStats = (complaintsData) => {
    const newStats = {
      pending: 0,
      accepted: 0,
      completed: 0,
      rejected: 0,
      wasteTypes: {}
    };

    complaintsData.forEach(complaint => {
      // Count by status
      switch (complaint.status) {
        case 'Pending':
          newStats.pending++;
          break;
        case 'Accepted':
          newStats.accepted++;
          break;
        case 'Completed':
          newStats.completed++;
          break;
        case 'Rejected':
          newStats.rejected++;
          break;
        default:
          break;
      }

      // Count by waste type
      if (newStats.wasteTypes[complaint.wasteType]) {
        newStats.wasteTypes[complaint.wasteType]++;
      } else {
        newStats.wasteTypes[complaint.wasteType] = 1;
      }
    });

    setStats(newStats);
  };

  const handleStatusChange = async (complaintId, newStatus) => {
    try {
      const response = await axios.patch(
        `http://localhost:3000/api/complaints/${complaintId}/status`,
        { status: newStatus }
      );
      
      // Update the complaints list with the updated complaint
      const updatedComplaints = complaints.map(complaint => 
        complaint._id === complaintId ? response.data : complaint
      );
      
      setComplaints(updatedComplaints);
      calculateStats(updatedComplaints);
      
      alert(`Complaint status updated to ${newStatus}`);
      
      // If the status is completed, show points awarded
      if (newStatus === 'Completed') {
        alert(`User awarded ${response.data.pointsAwarded} points!`);
      }
    } catch (error) {
      console.error('Error updating complaint status:', error);
      alert('Failed to update complaint status');
    }
  };

  const handleDeleteComplaint = async (complaintId) => {
    try {
      await axios.delete(`http://localhost:3000/api/complaints/${complaintId}`);
      
      // Remove the deleted complaint from the list
      const updatedComplaints = complaints.filter(complaint => complaint._id !== complaintId);
      setComplaints(updatedComplaints);
      calculateStats(updatedComplaints);
      
      alert('Complaint deleted successfully');
    } catch (error) {
      console.error('Error deleting complaint:', error);
      alert('Failed to delete complaint');
    }
  };

  const openImagePreview = (imagePath) => {
    setPreviewImage(`http://localhost:3000/${imagePath}`);
    setShowImageModal(true);
  };

  // Prepare waste type chart data
  const wasteTypeLabels = Object.keys(stats.wasteTypes);
  const wasteTypeData = wasteTypeLabels.map(type => stats.wasteTypes[type]);
  
  const wasteTypeChartData = {
    labels: wasteTypeLabels,
    datasets: [
      {
        label: 'Number of Complaints',
        data: wasteTypeData,
        backgroundColor: [
          'rgba(255, 99, 132, 0.6)',
          'rgba(54, 162, 235, 0.6)',
          'rgba(255, 206, 86, 0.6)',
          'rgba(75, 192, 192, 0.6)',
          'rgba(153, 102, 255, 0.6)',
          'rgba(255, 159, 64, 0.6)',
        ],
        borderColor: [
          'rgba(255, 99, 132, 1)',
          'rgba(54, 162, 235, 1)',
          'rgba(255, 206, 86, 1)',
          'rgba(75, 192, 192, 1)',
          'rgba(153, 102, 255, 1)',
          'rgba(255, 159, 64, 1)',
        ],
        borderWidth: 1,
      },
    ],
  };

  const pieChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'left',
      },
    },
  };

  if (loading) {
    return <div className="text-center mt-5">Loading...</div>;
  }

  return (
    <div>
      <div className="container mt-4" style={{ minHeight: 'calc(100vh - 18vh - 8vh)' }}>
        <h2 className="mb-4">Admin Dashboard</h2>
        
        {/* Statistics Cards */}
        <div className="row mb-4">
          <div className="col-md-3">
            <div className="card bg-warning text-dark">
              <div className="card-body text-center">
                <h5 className="card-title">Pending</h5>
                <h2>{stats.pending}</h2>
              </div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card bg-info text-white">
              <div className="card-body text-center">
                <h5 className="card-title">Accepted</h5>
                <h2>{stats.accepted}</h2>
              </div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card bg-success text-white">
              <div className="card-body text-center">
                <h5 className="card-title">Completed</h5>
                <h2>{stats.completed}</h2>
              </div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card bg-danger text-white">
              <div className="card-body text-center">
                <h5 className="card-title">Rejected</h5>
                <h2>{stats.rejected}</h2>
              </div>
            </div>
          </div>
        </div>
        
        {/* Waste Type Chart */}
        <div className="row mb-4">
          <div className="col-md-12">
            <div className="card">
              <div className="card-header bg-primary text-white">
                <h5 className="mb-0">Complaints by Waste Type</h5>
              </div>
              <div className="card-body">
                <div style={{ height: '250px' }}>
                  <Pie data={wasteTypeChartData} options={pieChartOptions} />
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Complaints Table */}
        <div className="card mb-4">
          <div className="card-header bg-primary text-white">
            <h5 className="mb-0">Complaints Management</h5>
          </div>
          <div className="card-body">
            {complaints.length === 0 ? (
              <p className="text-center">No complaints found</p>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover">
                  <thead>
                    <tr>
                      <th>Waste Type</th>
                      <th>Location</th>
                      <th>Image</th>
                      <th>Status</th>
                      <th>Points Awarded</th>
                      <th>Date</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {complaints.map(complaint => (
                      <tr key={complaint._id}>
                        <td>{complaint.wasteType}</td>
                        <td>{complaint.location}</td>
                        <td>
                          <img 
                            src={`http://localhost:3000/${complaint.image}`} 
                            alt="Waste" 
                            style={{ 
                              width: '100px', 
                              height: '100px', 
                              objectFit: 'cover',
                              cursor: 'pointer' 
                            }} 
                            onClick={() => openImagePreview(complaint.image)}
                            title="Click to enlarge"
                          />
                        </td>
                        <td>
                          <span className={`badge ${
                            complaint.status === 'Pending' ? 'bg-warning' :
                            complaint.status === 'Accepted' ? 'bg-info' :
                            complaint.status === 'Completed' ? 'bg-success' :
                            'bg-danger'
                          }`}>
                            {complaint.status}
                          </span>
                        </td>
                        <td>{complaint.pointsAwarded}</td>
                        <td>{new Date(complaint.createdAt).toLocaleDateString()}</td>
                        <td>
                          <div className="btn-group">
                            <button 
                              className="btn btn-sm btn-outline-primary"
                              onClick={() => handleStatusChange(complaint._id, 'Accepted')}
                              disabled={complaint.status !== 'Pending'}
                            >
                              Accept
                            </button>
                            <button 
                              className="btn btn-sm btn-outline-success"
                              onClick={() => handleStatusChange(complaint._id, 'Completed')}
                              disabled={complaint.status !== 'Accepted'}
                            >
                              Complete
                            </button>
                            <button 
                              className="btn btn-sm btn-outline-danger"
                              onClick={() => handleStatusChange(complaint._id, 'Rejected')}
                              disabled={complaint.status === 'Completed' || complaint.status === 'Rejected'}
                            >
                              Reject
                            </button>
                            <button 
                              className="btn btn-sm btn-danger"
                              onClick={() => handleDeleteComplaint(complaint._id)}
                            >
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

export default AdminDashboard;
