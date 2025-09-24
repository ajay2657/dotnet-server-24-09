import React, { useState } from 'react';

import { useNavigate } from 'react-router-dom';

import './Login.css';

import { FaEnvelope, FaLock } from 'react-icons/fa';

function Login() {

    const [email, setEmail] = useState('');

    const [password, setPassword] = useState('');

    const [shake, setShake] = useState(false);

    const navigate = useNavigate();

    const handleLogin = (e) => {

        e.preventDefault();

        // Dummy login logic for demo

        if (

            (email === 'admin@example.com' && password === 'admin789') ||

            (email === 'worker@example.com' && password === 'pass123')

        ) {

            navigate('/dashboard');

        } else {

            setShake(true);

            setTimeout(() => setShake(false), 500);

        }

    };

    return (
        <div className="login-container">
            <form className={`login-form ${shake ? 'shake' : ''}`} onSubmit={handleLogin}>
                <h1 className="main-heading">Asset Location Tracker</h1>
                <h2>Login</h2>

                <div className="input-group">
                    <FaEnvelope />
                    <input

                        type="email"

                        placeholder="Email (e.g. admin@example.com)"

                        value={email}

                        onChange={e => setEmail(e.target.value)}

                        required

                    />
                </div>

                <div className="input-group">
                    <FaLock />
                    <input

                        type="password"

                        placeholder="Password"

                        value={password}

                        onChange={e => setPassword(e.target.value)}

                        required

                    />
                </div>

                <button type="submit">Login</button>

                <div className="login-footer">
                    <p>

                        No account?{' '}
                        <span className="link" onClick={() => navigate('/register')}>

                            Create one
                        </span>
                    </p>
                    <p>
                        <span className="link" onClick={() => navigate('/forgot-password')}>

                            Forgot password?
                        </span>
                    </p>
                </div>
            </form>
        </div>

    );

}

export default Login;

