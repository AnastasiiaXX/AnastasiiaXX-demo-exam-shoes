import { useState } from "react";
import { Routes, Route, HashRouter } from 'react-router';
import LoginForm from './LoginForm.jsx';
import AddItem from "./components/AddItem.jsx";
import UpdateItem from "./components/UpdateItem.jsx";
import Store from './Store.jsx';

function App() {
  const [user, setUser] = useState({ role: 'не авторизован', fullname: null });
  const [items, setItems] = useState([]);

  return (
    <>
   
      <HashRouter>
        <Routes>
          <Route path='/' element={ <LoginForm setUser={setUser}/> } />
          <Route path='/main' element={ <Store user={user} setUser={setUser} items={items} setItems={setItems} /> } />
          <Route path='/addItem' element={ <AddItem items={items} /> } />
          <Route path='/updateItem' element={<UpdateItem items={items}/>}/>
        </Routes>
      </HashRouter>
    </>
  )
}

export default App;