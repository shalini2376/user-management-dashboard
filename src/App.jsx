import React, { useEffect } from 'react'
import { API_BASE } from './services/config';
import { getUser, addUser, getUsers, updateUser, deleteUser } from './services/apiService';
import './App.css'
import UsersPage from './pages/UsersPage';

// console.log("API Base is:", API_BASE)

function App() {

  return (
    <div className='container'>
      <h2 className="text-success mt-3 text-center">User App Dashboard</h2>
      <UsersPage />
    </div>
  )
}

export default App
