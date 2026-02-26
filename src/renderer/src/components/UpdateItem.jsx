import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router";

export default function UpdateItem({ items }) {
  useEffect(() => { document.title = 'Редактировать товар' }, []);

  const navigate = useNavigate();
  const location = useLocation();
  const item = location.state?.item;

  const categories = [...new Map(items.map(i => [i.category_id, {id: i.category_id, name: i.category}])).values()];
  const types = [...new Map(items.map(i => [i.type_id, {id: i.type_id, name: i.type}])).values()];
  const suppliers = [...new Map(items.map(i => [i.supplier_id, {id: i.supplier_id, name: i.supplier}])).values()];
  const manufacturers = [...new Map(items.map(i => [i.manufacturer_id, {id: i.manufacturer_id, name: i.manufacturer}])).values()];

  const [preview, setPreview] = useState(
    item?.photo ? `/assets/products/${item.photo}` : '/assets/picture.png'
  );
  const [imageFile, setImageFile] = useState(null);

  function handleImageChange(e) {
    const file = e.target.files[0];
    if (!file) return;
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = () => setPreview(reader.result);
    reader.readAsDataURL(file);
  }

  async function submitHandler(e) {
    e.preventDefault();

    let base64Image = null;
    let fileName = item.photo || 'picture.png';

    if (imageFile) {
      fileName = imageFile.name;
      base64Image = await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result.split(',')[1]);
        reader.readAsDataURL(imageFile);
      });
    }

    const updatedItem = {
      id: item.id,
      type_id: parseInt(e.target.shoes_type.value),
      category_id: parseInt(e.target.category.value),
      supplier_id: parseInt(e.target.supplier.value),
      manufacturer_id: parseInt(e.target.manufacturer.value),
      description: e.target.description.value,
      unit: e.target.unit.value,
      price: parseFloat(e.target.price.value),
      discount: parseFloat(e.target.discount.value),
      count_left: parseInt(e.target.count.value),
      currentPhoto: item.photo,
      base64Image,
      fileName
    };

    const res = await window.api.updateItem(updatedItem);
    if (res !== 'error') navigate('/main');
  }

  return (
    <div>
      <button onClick={() => navigate('/main')}>{'<-- Назад'}</button>
      <h1>Редактировать товар</h1>
      <p>ID: {item?.id}</p>

      <form className="form" onSubmit={submitHandler}>
        <img src={preview} alt="" style={{ width: 300, height: 200, objectFit: 'cover' }}/>

        <label htmlFor="image">Фото товара:</label>
        <input id="image" name="image" type="file" accept="image/*" onChange={handleImageChange} />

        <label htmlFor="category">Категория товара:</label>
        <select id="category" name="category" required defaultValue={item?.category_id}>
          {categories.map(c => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>

        <label htmlFor="shoes_type">Наименование товара:</label>
        <select id="shoes_type" name="shoes_type" required defaultValue={item?.type_id}>
          {types.map(t => (
            <option key={t.id} value={t.id}>{t.name}</option>
          ))}
        </select>

        <label htmlFor="description">Описание:</label>
        <textarea id="description" name="description" defaultValue={item?.description}></textarea>

        <label htmlFor="manufacturer">Производитель:</label>
        <select id="manufacturer" name="manufacturer" required defaultValue={item?.manufacturer_id}>
          {manufacturers.map(m => (
            <option key={m.id} value={m.id}>{m.name}</option>
          ))}
        </select>

        <label htmlFor="supplier">Поставщик:</label>
        <select id="supplier" name="supplier" required defaultValue={item?.supplier_id}>
          {suppliers.map(s => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>

        <label htmlFor="price">Цена:</label>
        <input id="price" name="price" type="number" step="0.01" min="0" required defaultValue={item?.price}/>

        <label htmlFor="unit">Единица измерения:</label>
        <input id="unit" name="unit" type="text" required defaultValue={item?.unit}/>

        <label htmlFor="count">Количество на складе:</label>
        <input id="count" name="count" type="number" min="0" required defaultValue={item?.count_left}/>

        <label htmlFor="discount">Скидка (%):</label>
        <input id="discount" name="discount" type="number" min="0" max="100" step="0.01" required defaultValue={item?.discount}/>

        <button type="submit" className="button">Сохранить</button>
      </form>
    </div>
  );
}