import { useNavigate } from "react-router";

function LoginForm({ setUser }) {
  const navigate = useNavigate();

  async function submitHandler(e) {
    e.preventDefault();
    const user = {
      login: e.target.login.value,
      password: e.target.password.value,
    }
    const result = await window.api.authorize(user);
    if (!result || result === 'error') {
      alert('Неверный логин или пароль');
      return;
    }
    const { role, fullname } = result;
    setUser({ role, fullname });
    navigate('/main');
  }

  return (
    <>
    <h1>Приветствие</h1>
    <p>Введите логин и пароль, чтобы войти</p>
    <form className="form" onSubmit={(e) => submitHandler(e)}>
      <label htmlFor="login">Логин: </label>
      <input id="login" type="text" required />
      <label htmlFor="password">Пароль: </label>
      <input id="password" type="text" required />
      <button className="button" type="submit">Войти</button>
    </form>
    <p>Посмотреть товары без авторизации</p>
    <button onClick={() => {
      setUser({ role: 'Гость'});
      navigate('/main');
    }}>Посмотреть товары</button>
    </>
  )
}

export default LoginForm;
