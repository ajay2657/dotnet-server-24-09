import React, { useState } from 'react';

import { useNavigate } from 'react-router-dom';

import './ForgotPassword';

import { FaEnvelope, FaLock } from 'react-icons/fa';

function ForgotPassword() {

    const [identifier, setIdentifier] = useState('');

    const [newPassword, setNewPassword] = useState('');

    const [confirmPassword, setConfirmPassword] = useState('');

    const [shake, setShake] = useState(false);

    const [success, setSuccess] = useState(false);

    const navigate = useNavigate();

    const handleReset = (e) => {

        e.preventDefault();

        if (newPassword !== confirmPassword) {

            setShake(true);

            setTimeout(() => setShake(false), 500);

            return;

        }

        // Dummy success logic

        setSuccess(true);

    };

    return (
        <div className="forgot-container">
            <form className={`forgot-form ${shake ? 'shake' : ''}`} onSubmit={handleReset}>
                <h1 className="main-heading">Reset Password</h1>

                <div className="input-group">
                    <FaEnvelope />
                    <input

                        type="text"

                        placeholder="Email or Phone Number"

                        value={identifier}

                        onChange={e => setIdentifier(e.target.value)}

                        required

                    />
                </div>

                <div className="input-group">
                    <FaLock />
                    <input

                        type="password"

                        placeholder="New Password"

                        value={newPassword}

                        onChange={e => setNewPassword(e.target.value)}

                        required

                    />
                </div>

                <div className="input-group">
                    <FaLock />
                    <input

                        type="password"

                        placeholder="Confirm New Password"

                        value={confirmPassword}

                        onChange={e => setConfirmPassword(e.target.value)}

                        required

                    />
                </div>

                <button type="submit">Reset Password</button>

                {success && (
                    <div className="success-message">

                        Password reset successful!
                        <br />
                        <span className="link" onClick={() => navigate('/')}>Go to Login</span>
                    </div>

                )}
            </form>
        </div>

    );

}

export default ForgotPassword;

