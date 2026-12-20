document.addEventListener('DOMContentLoaded', () => {
  const signinBtn = document.querySelector('.signin .arrow');
  const nameInput = document.querySelector('.bottom input[type="text"]');
  const emailInput = document.querySelector('.bottom input[type="email"]');
  const passwordInput = document.querySelector('.bottom input[type="password"]');

  // Create popup element
  const popup = document.createElement('div');
  popup.className = 'popup';
  popup.textContent = 'Your account is created!';
  document.body.appendChild(popup);

  signinBtn.addEventListener('click', (e) => {
    e.preventDefault();

    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const password = passwordInput.value.trim();

    // Validations
    if(name === '' || email === '' || password === ''){
      alert('Please fill all fields!');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if(!emailRegex.test(email)){
      alert('Please enter a valid email address!');
      return;
    }

    if(password.length < 4){
      alert('Password must be at least 4 characters long');
      return;
    }

    // Save user
    localStorage.setItem('userName', name);
    localStorage.setItem('userEmail', email);

    // Show popup
    popup.classList.add('popup-show');

    // Hide popup after 2 seconds and redirect
    setTimeout(() => {
      popup.classList.remove('popup-show');
      window.location.href = 'index.html';
    }, 2000);
  });
});
