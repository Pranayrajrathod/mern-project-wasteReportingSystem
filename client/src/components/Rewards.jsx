import React, { useState, useEffect } from 'react';
import { useUser } from '@clerk/clerk-react';
import axios from 'axios';
// Import images from assets folder
import plantImage from '../assets/Plant.jpg';
import paperCupsImage from '../assets/PaperCups.jpg';
import recyclableBagsImage from '../assets/RecyclableBags.jpg';
import bambooToothbrushImage from '../assets/bambooBrush.jpg';

const Rewards = () => {
  const { user } = useUser();
  const [points, setPoints] = useState(0); // Mock value
  const [rewardItems, setRewardItems] = useState([
    {
      id: 1,
      name: 'Plant',
      image: plantImage,
      price: 50,
      description: 'Indoor plant to improve air quality'
    },
    {
      id: 2,
      name: 'Paper Cups',
      image: paperCupsImage,
      price: 30,
      description: 'Eco-friendly paper cups'
    },
    {
      id: 3,
      name: 'Recyclable Bags',
      image: recyclableBagsImage,
      price: 40,
      description: 'Set of 5 recyclable shopping bags'
    },
    {
      id: 4,
      name: 'Bamboo Toothbrush',
      image: bambooToothbrushImage,
      price: 25,
      description: 'Eco-friendly bamboo toothbrush'
    }
  ]);

  useEffect(() => {
    // This would be replaced with an actual API call to get user points
    const fetchUserPoints = async () => {
      try {
        // Mock data for now - would be replaced with actual API call
        // const response = await axios.get('http://localhost:3000/api/user/points');
        // setPoints(response.data.points);
      } catch (error) {
        console.error('Error fetching user points:', error);
      }
    };

    if (user) {
      fetchUserPoints();
    }
  }, [user]);

  const handleRedeem = async (itemId, itemPrice) => {
    if (points < itemPrice) {
      alert('Not enough points to redeem this item');
      return;
    }

    try {
      // This would be replaced with an actual API call to redeem the item
      // await axios.post('http://localhost:3000/api/rewards/redeem', { itemId });
      
      // Update points locally for now
      setPoints(prevPoints => prevPoints - itemPrice);
      alert('Item redeemed successfully!');
    } catch (error) {
      console.error('Error redeeming item:', error);
    }
  };

  return (
    <div className="bg-light py-5" style={{ minHeight: '100vh' }}>
      <div className="container">
        <div className="text-center mb-4">
          <h1 className="text-success">SCRAP FREE</h1>
          <h4>Sustainable Cities and Communities</h4>
          <p>Report scrap issues and earn rewards</p>
        </div>
        
        <div className="d-flex justify-content-end mb-3">
          <div className="d-flex align-items-center">
            <img src="https://png.pngtree.com/png-clipart/20221026/original/pngtree-gold-coin-png-image_8724558.png" alt="Points" width="30" height="30" className="me-2" />
            <span className="fw-bold">{points} Points</span>
          </div>
        </div>
        
        <div className="card mx-auto mb-4">
          <div className="card-body">
            <h3 className="card-title text-center mb-4">Cart Items</h3>
            
            <div className="row">
              {rewardItems.map(item => (
                <div key={item.id} className="col-md-6 mb-4">
                  <div className="card h-100">
                    <div className="text-center pt-3">
                      <img 
                        src={item.image} 
                        alt={item.name} 
                        className="img-fluid" 
                        style={{ height: '150px', objectFit: 'contain' }}
                      />
                    </div>
                    <div className="card-body text-center">
                      <h5 className="card-title">{item.name}</h5>
                      <p className="card-text">Price: {item.price} points</p>
                      <p className="card-text small text-muted">{item.description}</p>
                      <button 
                        className="btn btn-success" 
                        onClick={() => handleRedeem(item.id, item.price)}
                        disabled={points < item.price}
                      >
                        Redeem
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Rewards;

