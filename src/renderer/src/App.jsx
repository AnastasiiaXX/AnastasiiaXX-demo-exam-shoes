import { useState } from "react";
import { Routes, Route, HashRouter } from 'react-router';
import LoginForm from './LoginForm.jsx';
import Store from './Store.jsx';

function App() {
  const [user, setUser] = useState({ role: 'не авторизован', fullname: null });


  return (
    <>
   
      <HashRouter>
        <Routes>
          <Route path='/' element={ <LoginForm setUser={setUser}/> } />
          <Route path='/main' element={ <Store user={user} setUser={setUser} /> } />
        </Routes>
      </HashRouter>
    </>
  )
}

export default App;