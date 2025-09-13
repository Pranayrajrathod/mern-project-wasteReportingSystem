import React from 'react';
import './Home.css';
import Footer from './Footer';
import { SignedOut } from '@clerk/clerk-react';
function Home() {
  return (
    <div>
    <div
      className='text-center home mx-auto ' style={{height:'100vh'}}>
      WELCOME TO A SUSTAINABLE WORLD !
      <SignedOut>
        <h2>SIGN IN TO REPORT ISSUE</h2>
      </SignedOut>
    </div>
        <Footer/>
    </div>
  );
}

export default Home;
