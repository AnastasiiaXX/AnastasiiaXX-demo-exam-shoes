import { useState } from "react";
import { Routes, Route, HashRouter } from 'react-router';
import LoginForm from './LoginForm.jsx';
import Store from './Store.jsx';

function App() {
  const [user, setUser] = useState({ role: 'не авторизован' });


  return (
    <>
      <>Магазин</>
      <HashRouter>
        <Routes>
          <Route path='/' element={ <LoginForm setUser={setUser}/> } />
          <Route path='/main' element={ <Store user={user}/> } />
        </Routes>
      </HashRouter>
    </>
  )
}

export default App;