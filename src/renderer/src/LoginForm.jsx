import { useNavigate } from "react-router";

function LoginForm({ setUser }) {
  console.log(setUser);
  const navigate = useNavigate();

  async function submitHandler(e) {
    e.preventDefault()
    const user = {
      login: e.target.login.value,
      password: e.target.password.value,
    }
    const role = await window.api.authorizeUser(user);
    setUser({ role });
    if (role === 'Администратор') {
      navigate('/main');
    }
    document.querySelector('form').reset();
  }

  return (
    <>
    <h1>Приветствие</h1>
    <p>Введите логин и пароль чтобы войти</p>
    <form onSubmit={(e) => submitHandler(e)}>
      <label htmlFor="login">Логин: </label>
      <input id="login" type="text" required />
      <label htmlFor="password">Пароль: </label>
      <input id="password" type="text" required />
      <button type="submit">Войти</button>
    </form>
    <p>Посмотреть товары без авторизации</p>
    <button>Посмотреть товары</button>
    </>
  )
}

export default LoginForm;
