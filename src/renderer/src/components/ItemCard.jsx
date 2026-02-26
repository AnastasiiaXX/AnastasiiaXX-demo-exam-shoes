import { useNavigate } from "react-router";

export default function ItemCard({ item, user, onDelete }) {

  const navigate = useNavigate();
  
  const oldPrice = Number(item.price);
  const finalPrice = item.discount > 0
                      ? Math.round(oldPrice * (1 - item.discount / 100))
                      : oldPrice;
  
  const rowStyle = item.count === 0 
  ? { backgroundColor: 'lightblue'}
  : item.discount > 15
    ? { backgroundColor: '#2e8b57'}
    :{};


  return <>
    <div className="itemCard" style={rowStyle} 
    onClick={user.role === 'Администратор' ? 
    () => navigate('/updateItem', { state: { item } }) 
    : undefined}>
      <div className="itemImage">
        <img src={item.photo ? `/assets/products/${item.photo}` : '/assets/picture.png'}
        alt="" 
        />
      </div>

      <div className="itemInfo">
        <div className="itemHeading">{`${item.category} | ${item.type}`}</div>
        <p>{item.description}</p>
        <p>{item.manufacturer}</p>
        <p>{item.supplier}</p>

        <p>
          {item.discount > 0 ? (
            <>
            <span style={ { color: 'red', textDecoration: 'line-through', marginRight:'10px'}}>
              {oldPrice}Р
            </span>
            <span>{finalPrice}</span>
            </>
          ) : (<span>{ oldPrice }</span>)}
          </p>
        <p>{item.unit}</p>
        <p>{item.count}</p>
      </div>
      <div className="itemDiscount"><h3>{item.discount}%</h3>
      {user.role === 'Администратор' && (
      <button onClick={async (e) => {
        e.stopPropagation();
        const res = await window.api.deleteItem(item.id, item.article);
        if (res === 'success') onDelete();
      }}>Удалить</button>
    )}
      </div>
    </div>
  </>
}