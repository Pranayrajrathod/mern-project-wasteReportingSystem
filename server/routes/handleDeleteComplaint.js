import axios from 'axios';

const handleDeleteComplaint = async (complaintId, setComplaints) => {
  try {
    await axios.delete(`http://localhost:3000/api/complaints/${complaintId}`);

    // Optional: Update complaints list after deletion
    setComplaints(prevComplaints =>
      prevComplaints.filter(complaint => complaint._id !== complaintId)
    );

    alert('Complaint deleted successfully!');
  } catch (error) {
    console.error('Error deleting complaint:', error);
    alert('Failed to delete complaint');
  }
};

export default handleDeleteComplaint;
