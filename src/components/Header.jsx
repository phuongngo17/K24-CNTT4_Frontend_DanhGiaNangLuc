import React from 'react';
import { Link } from 'react-router-dom';

export default function Header() {
    return (
        <header className="app-header">
            <div className="header-container">
                <Link to="/products" className="header-logo">
                    Techzone Admin
                </Link>
            </div>
        </header>
    );
}
