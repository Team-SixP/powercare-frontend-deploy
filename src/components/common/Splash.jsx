
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import logo from '../../assets/powercare-logo.svg';
import './Splash.css';

function Splash() {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => {
      navigate('/home');
    }, 2500);

    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="splash-screen">
      <div className="splash-content">
        <img
          src={logo}
          alt="PowerCare NG lightning logo"
          className="splash-logo"
        />

        <h1>Powercare NG</h1>

        <p>Know the fault. Spot the danger. Prevent the repeat.</p>
      </div>
    </div>
  );
}

export default Splash;
