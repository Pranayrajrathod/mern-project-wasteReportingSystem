import React, { useState } from 'react';
import axios from 'axios';
import { SignedIn, SignedOut, useUser } from '@clerk/clerk-react';
import { useNavigate } from 'react-router-dom';
import Signin from './Signin';

const ComplaintForm = () => {
  const [wasteType, setWasteType] = useState('');
  const [scrapSize, setScrapSize] = useState('Medium');
  const [image, setImage] = useState(null);
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [consentGiven, setConsentGiven] = useState(false);
  const { user } = useUser();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!consentGiven) {
      alert('Please consent to location access to submit your report');
      return;
    }
    
    const formData = new FormData();
    formData.append('wasteType', wasteType);
    formData.append('scrapSize', scrapSize);
    formData.append('image', image);
    formData.append('location', location);
    formData.append('description', description);
    formData.append('userId', user.id); // Add the user's Clerk ID
    formData.append('status', 'Pending'); // Explicitly set status to Pending
    
    try {
      const response = await axios.post('http://localhost:3000/api/complaints', formData);
      console.log('New complaint created:', response.data);
      alert('Scrap report submitted successfully!');
      
      // Navigate to user dashboard after successful submission
      navigate('/user-dashboard');
      
    } catch (error) {
      console.error('Error submitting the scrap report:', error);
      alert('Failed to submit scrap report');
    }
  };

  const handleTrackIssues = () => {
    navigate('/user-dashboard'); // Navigate to the user dashboard to track issues
  };

  return (
    <div className="bg-light py-5" style={{ minHeight: '100vh' }}>
      <SignedIn>
        <div className="container">
          <div className="text-center mb-4">
            <h1 className="text-success">SCRAP FREE</h1>
            <h4>Sustainable Cities and Communities</h4>
            <p>Report scrap issues and earn rewards</p>
          </div>
          
          <div className="row justify-content-center">
            <div className="col-md-8">
              <div className="card shadow">
                <div className="card-header bg-success text-white">
                  <div className="d-flex justify-content-between align-items-center">
                    <h4 className="mb-0">File a Complaint</h4>
                    <button 
                      className="btn btn-warning" 
                      onClick={handleTrackIssues}
                    >
                      Track My Issues
                    </button>
                  </div>
                </div>
                <div className="card-body">
                  <form onSubmit={handleSubmit}>
                    <div className="mb-3">
                      <label className="form-label">Scarp Type:</label>
                      <select 
                        className="form-select" 
                        value={wasteType}
                        onChange={e => setWasteType(e.target.value)}
                        required
                      >
                        <option value="">Select scrap type</option>
                        <option value="Plastic">Plastic</option>
                        <option value="Metal">Metal</option>
                        <option value="Paper">Paper</option>
                        <option value="Glass">Glass</option>
                        <option value="Electronic">Electronic</option>
                        {/* <option value="Organic">Organic</option> */}
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    
                    <div className="mb-3">
                      <label className="form-label">Scrap Size:</label>
                      <div className="d-flex">
                        <div className="form-check me-3">
                          <input 
                            className="form-check-input" 
                            type="radio" 
                            name="scrapSize" 
                            id="sizeSmall" 
                            value="Small"
                            checked={scrapSize === 'Small'}
                            onChange={() => setScrapSize('Small')}
                          />
                          <label className="form-check-label" htmlFor="sizeSmall">
                            Small
                          </label>
                        </div>
                        <div className="form-check me-3">
                          <input 
                            className="form-check-input" 
                            type="radio" 
                            name="scrapSize" 
                            id="sizeMedium" 
                            value="Medium"
                            checked={scrapSize === 'Medium'}
                            onChange={() => setScrapSize('Medium')}
                          />
                          <label className="form-check-label" htmlFor="sizeMedium">
                            Medium
                          </label>
                        </div>
                        <div className="form-check">
                          <input 
                            className="form-check-input" 
                            type="radio" 
                            name="scrapSize" 
                            id="sizeLarge" 
                            value="Large"
                            checked={scrapSize === 'Large'}
                            onChange={() => setScrapSize('Large')}
                          />
                          <label className="form-check-label" htmlFor="sizeLarge">
                            Large
                          </label>
                        </div>
                      </div>
                    </div>
                    
                    <div className="mb-3">
                      <label className="form-label">Upload Image:</label>
                      <input 
                        type="file" 
                        className="form-control" 
                        accept="image/*"
                        onChange={e => setImage(e.target.files[0])}
                        required
                      />
                      <small className="text-muted">Please upload a clear image of the waste</small>
                    </div>
                    
                    <div className="mb-3">
                      <label className="form-label">Description:</label>
                      <textarea 
                        className="form-control" 
                        rows="3" 
                        placeholder="Describe the scrap"
                        value={description}
                        onChange={e => setDescription(e.target.value)}
                      ></textarea>
                    </div>
                    
                    <div className="mb-3">
                      <label className="form-label">Location:</label>
                      <input 
                        type="text" 
                        className="form-control" 
                        placeholder="Enter location"
                        value={location}
                        onChange={e => setLocation(e.target.value)}
                        required
                      />
                    </div>
                    
                    <div className="mb-3 form-check">
                      <input 
                        type="checkbox" 
                        className="form-check-input" 
                        id="locationConsent"
                        checked={consentGiven}
                        onChange={e => setConsentGiven(e.target.checked)}
                        required
                      />
                      <label className="form-check-label" htmlFor="locationConsent">
                        I consent to share my location for this report
                      </label>
                    </div>
                    
                    <div className="d-grid">
                      <button type="submit" className="btn btn-success btn-lg">
                        Submit Report
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      </SignedIn>
      <SignedOut>
        <Signin />
      </SignedOut>
    </div>
  );
};

export default ComplaintForm;
