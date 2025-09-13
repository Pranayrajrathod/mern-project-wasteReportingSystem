import React, { useState, useEffect } from 'react';
import { useUser, SignedIn, SignedOut, useAuth } from '@clerk/clerk-react';
import { Link } from 'react-router-dom';
import './Navbar.css';
import axios from 'axios';

const Navbar = () => {
  const { user } = useUser();
  const { signOut } = useAuth();
  const [points, setPoints] = useState(0);

  // Fetch user points when component mounts
  useEffect(() => {
    const fetchUserPoints = async () => {
      try {
        if (user) {
          const response = await axios.get(`http://localhost:3000/api/users/${user.id}/points`);
          setPoints(response.data.points);
        }
      } catch (error) {
        console.error('Error fetching user points:', error);
        setPoints(0); // Default to 0 if there's an error
      }
    };

    if (user) {
      fetchUserPoints();
    }
  }, [user]);

  const handleSignOut = async () => {
    await signOut();
  };

  return (
    <nav className="navbar px-4 bg-warning d-flex align-items-center justify-content-between" style={{ height: "8vh" }}>
      <ul className="d-flex list-unstyled m-0">
        <li className="nav-item px-3"><Link className="nav-link text-dark fw-bold" to="/">Home</Link></li>
        <li className="nav-item px-3"><Link className="nav-link text-dark fw-bold" to="/complaint">File Complaint</Link></li>
        <SignedIn>
          <li className="nav-item px-3"><Link className="nav-link text-dark fw-bold" to="/admin">Admin Dashboard</Link></li>
          <li className="nav-item px-3"><Link className="nav-link text-dark fw-bold" to="/worker">Worker Dashboard</Link></li>
        </SignedIn>
      </ul>

      <SignedIn>
        <div className="d-flex align-items-center">
          <Link to="/rewards" className="me-4 text-dark fw-bold nav-link   d-flex align-items-center">
            <img src="https://png.pngtree.com/png-clipart/20221026/original/pngtree-gold-coin-png-image_8724558.png" alt="Points" width="30" height="30" className="me-2" />
            <span>{points} Points</span>
          </Link>
          <span className="me-3 text-dark fw-bold">
            {user?.firstName ? `Hello, ${user.firstName}!` : "Hello, Guest!"}
          </span>
          <button className="btn btn-dark btn-sm" onClick={handleSignOut}>Sign Out</button>
        </div>
      </SignedIn>

      <SignedOut>
        <ul className="d-flex list-unstyled m-0">
          <li className="nav-item px-3"><Link className="nav-link text-dark fw-bold" to="/sign-in">Sign In</Link></li>
          <li className="nav-item px-3"><Link className="nav-link text-dark fw-bold" to="/sign-up">Sign Up</Link></li>
        </ul>
      </SignedOut>
    </nav>
  );
};

export default Navbar;
