const buttonAuth = document.querySelector('.button-auth');
const buttonOut = document.querySelector('.button-out');
const userName = document.querySelector('.user-name');
const modalAuth = document.querySelector('.modal-auth');
const closeAuth = document.querySelector('.close-auth');
const logInForm = document.querySelector('#logInForm');
const loginInput = document.querySelector('#login');

let login = localStorage.getItem('deliveryLogin');

// відкриття і закриття вікна авторизації
function toggleModalAuth() {
    loginInput.style.border = '';
    modalAuth.classList.toggle('is-open');
}

// зміна кнопок залежно від авторизації
function checkAuth() {
    if (login) {
        userName.textContent = login;
        userName.style.display = 'inline';
        buttonAuth.style.display = 'none';
        buttonOut.style.display = 'flex';
    } else {
        userName.textContent = '';
        userName.style.display = 'none';
        buttonAuth.style.display = 'flex';
        buttonOut.style.display = 'none';
    }
}

function logIn(event) {
    event.preventDefault();

    if (loginInput.value.trim() === '') {
        loginInput.style.border = '2px solid red';
        return;
    }

    login = loginInput.value.trim();
    localStorage.setItem('deliveryLogin', login);
    toggleModalAuth();
    checkAuth();
}

function logOut() {
    login = '';
    localStorage.removeItem('deliveryLogin');
    logInForm.reset();
    checkAuth();
}

buttonAuth.addEventListener('click', toggleModalAuth);
closeAuth.addEventListener('click', toggleModalAuth);
logInForm.addEventListener('submit', logIn);
buttonOut.addEventListener('click', logOut);

checkAuth();
