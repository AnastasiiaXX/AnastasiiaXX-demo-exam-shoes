import { useEffect, useState } from "react";
import { useNavigate } from "react-router";

export default function AddItem({ items }) {
  useEffect(() => { document.title = 'Добавить товар'}, []);

  const navigate = useNavigate();
  const categories = [...new Map(items.map(i => [i.category_id, {id: i.category_id, name: i.category}])).values()];
  const types = [...new Map(items.map(i => [i.type_id, {id: i.type_id, name: i.type}])).values()];
  const suppliers = [...new Map(items.map(i => [i.supplier_id, {id: i.supplier_id, name: i.supplier}])).values()];
  const manufacturers = [...new Map(items.map(i => [i.manufacturer_id, {id: i.manufacturer_id, name: i.manufacturer}])).values()];


  const [preview, setPreview] = useState('assets/picture.png');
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
    let fileName = 'picture.png'

    if (imageFile) {
      fileName = imageFile.name;
      base64Image = await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result.split(',')[1]);
        reader.readAsDataURL(imageFile);
      })
    }

    const newItem = {
      type_id: parseInt(e.target.shoes_type.value),
      category_id: parseInt(e.target.category.value),
      supplier_id: parseInt(e.target.supplier.value),
      manufacturer_id: parseInt(e.target.manufacturer.value),
      description: e.target.description.value,
      unit: e.target.unit.value,
      price: parseFloat(e.target.price.value),
      discount: parseFloat(e.target.discount.value),
      count_left: parseInt(e.target.count.value),
      base64Image,
      fileName
    }

    const res = await window.api.addItem(newItem);
    if (res !== 'error') navigate('/main');
  }

  return (
    <div>
      <button onClick={() => navigate('/main')}>{'<-- Назад'}</button>
      <h1>Добавить товар</h1>

      <form className="form" onSubmit={submitHandler}>
        <img src={preview} alt="" style={{ width: 300, height: 200, objectFit: 'cover'}}/>

        <label htmlFor="image">Фото товара:</label>
        <input id="image" name="image" type="file" accept="image/*" onChange={handleImageChange} />

        <label htmlFor="category">Категория товара:</label>
        <select id="category" name="category" required>
        { categories.map(c => (
          <option key={c.id} value={c.id}>{c.name}</option>
        ))}
        </select>

        <label htmlFor="shoes_type">Наименование товара:</label>
        <select id="shoes_type" name="shoes_type" required>
          { types.map(t => (
          <option key={t.id} value={t.id}>{t.name}</option>
        ))}

        </select>

        <label htmlFor="description">Описание:</label>
        <textarea id="description" name="description"></textarea>

        <label htmlFor="manufacturer">Производитель:</label>
        <select id="manufacturer" name="manufacturer" required>
        { manufacturers.map(m => (
          <option key={m.id} value={m.id}>{m.name}</option>
        ))}
        </select>
        
        <label htmlFor="supplier">Поставщик:</label>
        <select id="supplier" name="supplier" required>
          { suppliers.map(s => (
          <option key={s.id} value={s.id}>{s.name}</option>
        ))}

        </select>

        <label htmlFor="price">Цена:</label>
        <input id="price" name="price" type="number" step="0.01" min="0" required />

        <label htmlFor="unit">Единица измерения:</label>
        <input id="unit" name="unit" type="text" required />

        <label htmlFor="count">Количество на складе:</label>
        <input id="count" name="count" type="number" min="0" required />

        <label htmlFor="discount">Скидка (%):</label>
        <input id="discount" name="discount" type="number" min="0" max="100" step="0" required />

        <button type="submit" className="button">Добавить товар</button>
      </form>
    </div>
  );

}