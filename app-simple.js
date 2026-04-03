// Version simplifiée pour test
console.log('App.js chargé');

document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM Content Loaded');

    // Test simple de connexion
    const accessBtn = document.getElementById('access-btn');
    const accessCode = document.getElementById('access-code');
    const errorMsg = document.getElementById('error-msg');

    console.log('Éléments trouvés:', {
        accessBtn: !!accessBtn,
        accessCode: !!accessCode,
        errorMsg: !!errorMsg
    });

    if (accessBtn) {
        accessBtn.addEventListener('click', function() {
            console.log('Bouton cliqué');
            const code = accessCode ? accessCode.value : '';
            console.log('Code saisi:', code);

            if (code === '9911') {
                console.log('Code correct - redirection...');
                localStorage.setItem('ds_session', 'true');
                window.location.href = 'dashboard.html';
            } else {
                console.log('Code incorrect');
                if (errorMsg) {
                    errorMsg.style.display = 'block';
                    setTimeout(() => errorMsg.style.display = 'none', 3000);
                }
            }
        });
    } else {
        console.error('Bouton non trouvé!');
    }
});