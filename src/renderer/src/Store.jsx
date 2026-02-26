import { useNavigate } from "react-router";
import ItemCard from './components/ItemCard';
import { useEffect, useState } from "react";

export default function Store({ user, setUser, items, setItems }) {
 const navigate = useNavigate();
 const [searchText, setSearchText] = useState('');
 const [selectedSupplier, setSelectedSupplier] = useState('Все поставщики');
 const [sortOrder, setSortOrder] = useState(null);

 useEffect(() => {
  (
    async function getItems() {
      const res = await window.api.getItems();
      setItems(res);
    }
  )()
 }, [])

 function handleButton() {
  if (user.role === 'Гость') {
    navigate('/');
  } else {
    setUser({ role: 'Гость', fullname: null});
    navigate('/');
  }
 }

 let displayedItems = [...items];

 if (user.role === 'Менеджер' || user.role === 'Администратор') {
  displayedItems = displayedItems.filter(item => 
    item.type.toLowerCase().includes(searchText.toLowerCase()) ||
    item.category.toLowerCase().includes(searchText.toLowerCase()) ||
    item.supplier.toLowerCase().includes(searchText.toLowerCase()) ||
    item.manufacturer.toLowerCase().includes(searchText.toLowerCase()) ||
    item.description.toLowerCase().includes(searchText.toLowerCase())
  )

  if (selectedSupplier !== 'Все поставщики') {
    displayedItems = displayedItems.filter(item => item.supplier === selectedSupplier);
  }

  if (sortOrder === 'asc') {
    displayedItems.sort((a, b) => Number(a.count) - Number(b.count));
  } else if (sortOrder === 'desc') {
    displayedItems.sort((a, b) => Number(b.count) - Number(a.count));
  }
 }

  return (
    <>
    { user.fullname ? (
    <h2>{`${user.fullname} Роль: ${user.role}`}</h2>
    ) : (<h2>Гость</h2>)
  }
    <h1>Магазин</h1>

    <button onClick={handleButton}>
      {user.role === 'Гость' ? 'На страницу входа' : 'Выйти'}
    </button>

    {(user.role === 'Менеджер' || user.role === 'Администратор') && (
      <>
      <input
      type="text"
      placeholder="Поиск"
      value={searchText}
      onChange={e => setSearchText(e.target.value)}
      />

      <select value={selectedSupplier} onChange={ e => setSelectedSupplier(e.target.value)}>
        {['Все поставщики', ...new Set(items.map(item => item.supplier))].map(s => (
          <option key={s}>{s}</option>
        ))}
      </select>

      <button className="button" onClick={() => setSortOrder(prev =>
        prev === null ? 'asc' : prev === 'asc' ? 'desc' : null
      )}>
        Сортировать по количеству на складе
      </button>

    {user.role === 'Администратор' && (
      <button className="button" onClick={() => navigate('/addItem')}>
        + Добавить товар        
      </button>
    )}
      </>
    )}

    <div className="container">
      {displayedItems.map(item => < ItemCard item={item} key={item.id} user={user} onDelete={
        async () => {
          const updated = await window.api.getItems();
          setItems(updated);
        }
      }/>)}
    </div>
    </>
  )
}
