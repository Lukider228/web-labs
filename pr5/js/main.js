const buttonAuth = document.querySelector('.button-auth');
const buttonOut = document.querySelector('.button-out');
const userName = document.querySelector('.user-name');
const modalAuth = document.querySelector('.modal-auth');
const closeAuth = document.querySelector('.close-auth');
const logInForm = document.querySelector('#logInForm');
const loginInput = document.querySelector('#login');
const passwordInput = document.querySelector('#password');

let login = localStorage.getItem('deliveryLogin');

// відкриття і закриття вікна авторизації
function toggleModalAuth() {
    loginInput.style.border = '';
    passwordInput.style.border = '';
    modalAuth.classList.toggle('is-open');

    if (modalAuth.classList.contains('is-open')) {
        disableScroll();
    } else {
        enableScroll();
    }
}

// червона рамка, якщо поле не заповнене
function checkInput(input) {
    if (input.value.trim() === '') {
        input.style.border = '2px solid red';
        return false;
    }
    input.style.border = '';
    return true;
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

    const isLogin = checkInput(loginInput);
    const isPassword = checkInput(passwordInput);
    if (!isLogin || !isPassword) {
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
modalAuth.addEventListener('click', function (event) {
    // клік поза вікном
    if (event.target.classList.contains('is-open')) {
        toggleModalAuth();
    }
});
logInForm.addEventListener('submit', logIn);
buttonOut.addEventListener('click', logOut);

checkAuth();
