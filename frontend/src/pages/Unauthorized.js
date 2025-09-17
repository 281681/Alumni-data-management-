import React from 'react';
import { Link } from 'react-router-dom';

const Unauthorized = () => {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900">Unauthorized</h1>
        <p className="mt-2 text-gray-600">You do not have permission to view this page.</p>
        <div className="mt-6 space-x-4">
          <Link to="/" className="btn-primary">Go Home</Link>
          <Link to="/login" className="btn-outline">Sign in</Link>
        </div>
      </div>
    </div>
  );
};

export default Unauthorized;
