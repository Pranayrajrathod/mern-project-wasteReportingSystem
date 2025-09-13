import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import {SignedIn, SignedOut } from '@clerk/clerk-react';
import AdminDashboard from './components/AdminDashboard';
import WorkerDashboard from './components/WorkerDashboard';
import ComplaintForm from './components/ComplaintForm';
import Home from './components/Home';
import Signup from './components/Signup';
import Signin from './components/Signin';
import Rewards from './components/Rewards';
import UserDashboard from './components/UserDashboard';
import TrackIssue from './components/TrackIssue';

function App() {
  return (
    <>
      <Navbar/>
      <Routes>
        <Route path="/" element={<Home/>} />
        
        {/* Sign-in and Sign-up Pages */}
        <Route path="/sign-in" element={<Signin/>} />
        <Route path="/sign-up" element={<Signup/>} />
        
        {/* Protected Routes - Accessible only when signed in */}
        <Route
          path="/admin"
          element={
            <SignedIn>
              <AdminDashboard />
            </SignedIn>
          }
        />
        <Route
          path="/worker"
          element={
            <SignedIn>
              <WorkerDashboard />
            </SignedIn>
          }
        />
        <Route
          path="/complaint"
          element={
            <div>
              <ComplaintForm />
            </div>
          }
        />
        <Route
          path="/rewards"
          element={
            <SignedIn>
              <Rewards />
            </SignedIn>
          }
        />
        <Route
          path="/user-dashboard"
          element={
            <SignedIn>
              <UserDashboard />
            </SignedIn>
          }
        />
        <Route
          path="/track-issue/:id"
          element={
            <SignedIn>
              <TrackIssue />
            </SignedIn>
          }
        />
      </Routes>

      {/* Show a message when signed out */}
      <SignedOut>
        <></>
      </SignedOut>
    </>
  );
}

export default App;



