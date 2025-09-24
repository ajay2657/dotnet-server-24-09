import React from "react";
import { Link } from "react-router-dom";
import "./LandingPage.css";

function LandingPage() {
    return (
        <div className="landing-container">
            {/*Navbar */}



            <nav className="navbar">
                <div className="logo">ASSETTRACKER</div>
                <div className="nav-right">
                    <Link to="/">Home</Link>
                    <Link to="/Login">Login</Link>
                    <Link to="/Register">Register</Link>
                </div>
            </nav>



            {/* Hero Section */}
            <div className="hero">
                <h1>Asset Location Tracker</h1>

                <p>AssetTracker is your personal financial companion, helping you monitor, manage,
                    and grow your assets with ease.Track investments, savings, and expenses through
                    an intuitive dashboard that empowers smarter decisions?all in one secure platform.</p>

                <div className="buttons">
                    <Link to="/Register" className="btn-primary">Get Started</Link>

                </div>
            </div>
        </div>
    );
}

export default LandingPage;
