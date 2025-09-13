import React from 'react'
import { SignUp } from '@clerk/clerk-react';

function Signup() {
  return (
    <div className=' d-flex flex-nowrap mx-5 my-5'>
        <SignUp/>
        <img className='px-4 ' style={{width:"200vh" , height:"77vh"}} src='https://media.istockphoto.com/id/1435661969/photo/close-up-of-children-holding-a-planet-at-the-beach.jpg?s=612x612&w=0&k=20&c=TuZTL8KEdqNQxS5nlsH5i1tTOKNWopj2dHWkm9yk2uo='></img>
    </div>
  )
}

export default Signup