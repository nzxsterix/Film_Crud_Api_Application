//faccio le operazioni crud : create read update delete
//le richiamo come funzione ai bottoni dentro alla function di fetch associati al click

//create : aggiungo i valori e creo l oggetto in formato json con il metodo stringify con POST

//update : riprendo l oggetto con ...spreadOperators e gli passo i nuovi valori con PUT
//come riprendo i valori? passadoli e modificandoli


document.addEventListener('DOMContentLoaded', () => {

    //dobbiamo prendere l endpoint
    const API_URL = 'https://690a1fce1a446bb9cc2172cd.mockapi.io/films/films';

    //attivare un API o l altra per deploy su Vercel 
    //const API_URL = 'http://localhost:3000/films';
    


    //prendere tutti gli id con il .getElementById() e salvarli in una costante 
    const newFilmInput = document.getElementById('new-film');
    const newDirectorInput = document.getElementById('new-director');
    const newRatingInput = document.getElementById('new-rating');
    const newDateInput = document.getElementById('new-date');
    const newTimeInput = document.getElementById('new-time');
    const filmList = document.getElementById('film-list');
    const addFilmBtn = document.getElementById('add-film');

    const newComment = document.getElementById('new-comment');

    let myChart = null;
    let currentFilm = null; // Variabile per tracciare il film da modificare
    let deleteFilmId = null; // Variabile per tracciare l'ID del film da eliminare
    const deleteFilmTitle = document.getElementById('deleteFilmTitle'); // Per mostrare il titolo nel modal di delete

    //prendo i dati per il modale di modifica

    const editModal = new bootstrap.Modal(document.getElementById('editModal'));
    const editForm = document.getElementById('editForm');
    
    //prendo i dati per il modale di eliminazione

    const deleteModal = new bootstrap.Modal(document.getElementById('deleteModal'));
    const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');

    // prendo i dati per i commenti offcanvas
    const commentOffcanvas = new bootstrap.Offcanvas(document.getElementById('commentOffcanvas'));
    const offcanvasCommentText = document.getElementById('offcanvasCommentText');

    //prendo input del cerca film
    const searchFilmInput = document.getElementById('searchFilm');
    let allFilms = []; //variabile globale per salvare tutti i film
    
    const searchRegistaInput = document.getElementById('searchRegista');

    //evento di input per il campo di ricerca regista
    searchRegistaInput.addEventListener('input', () => {
    const searchTermR = searchRegistaInput.value.trim();
    // Filtro i film in base al valore di ricerca
    const filteredFilmsR = allFilms.filter(film => 
        film.regista.toLowerCase().includes(searchTermR.toLowerCase())
    );
    // Passa i film filtrati alla funzione di renderizzazione
    renderFilterFilms(filteredFilmsR);

}); 

    //evento di input per il campo di ricerca
    searchFilmInput.addEventListener('input', () => {
    const searchTerm = searchFilmInput.value.trim();

    // Filtro i film in base al valore di ricerca
    const filteredFilms = allFilms.filter(film => 
        film.title.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Passa i film filtrati alla funzione di renderizzazione
    renderFilterFilms(filteredFilms);
});



  //renderizza a chart a schermo 
    function renderChart(films){

        const ctx = document.getElementById('myChart');
        const labels = films.map(f => f.title);
        const data = films.map(f => Number(f.voto) || 0);


        if(!ctx) return;

        if(myChart){

            myChart.data.labels = labels;
            myChart.data.datasets[0].data = data;
            myChart.update();
        }else {

            myChart = new Chart(ctx, {
                                        type: 'line',
                                        data: {

                                            labels: labels,
                                            datasets: [{
                                                label: 'Voto',
                                                data: data,
                                                borderWidth: 3,
                                                backgroundColor: 'rgba(255, 193, 7, 0.5)',
                                                borderColor: 'rgba(255, 193, 7, 1)'
                                            }]

                                        },
                                        options: {
                                            responsive: true,
                                            maintainAspectRatio: true,
                                            plugins: {
                                                legend: { display: false },
                                                title: { display: true, text: 'Voti per Film', color: '#ffc107', font: { size: 20,weight: 'bold'}},
                                                tooltip: {
                                                callbacks: {
                                                    label: (context) => `Voto: ${context.parsed.y}`
                                                }
                                                }
                                            },
                                            scales: {
                                                y: {
                                                beginAtZero: true,
                                                suggestedMax: 10,
                                                ticks: { stepSize: 1, color: '#ffc107', //valori asse Y gialli
                                                font: {
                                                    size: 14,
                                                    weight: 'bold'
                                                }
                                                },
                                                grid: {
                                                color: 'rgba(255, 255, 255, 0.1)' //linee griglia leggere
                                                }
                                            },
                                            x: {
                                                ticks: {
                                                color: '#ffffff', //nomi film bianchi
                                                font: {
                                                    size: 13
                                                }
                                                },
                                                grid: {
                                                display: false //niente linee verticali
                                                }
                                            }
                                            }
                                        }
                                        });
        }
    }

    
  function fetchFilms(){

    fetch(API_URL)

     .then(res => {

        if(!res.ok) throw new Error('Errore nel recupero dei dati');

        return res.json();
    })

     .then(data => {

        allFilms = data; //salvo tutti i dati

        //filtro i film in base al valore di ricerca prendendo la funzione renderFilterFilms
            renderFilterFilms(data);
        })
        .catch(err => console.error('Errore nel fetch dei film: ', err));
    }

    function renderFilterFilms(data){

                //pulisco la lista la svuoto
                filmList.innerHTML = '';

                //se non ci sono dati, quindi la lunghezza dei dati è uguale a 0, 
                //mostra un template literals che mostra un <p> di notifica
                if (data.length === 0){

                    //template literals e questi : `` si chiamano "backtick"
                    filmList.innerHTML = `<p class="text-center text-muted mt-4">Nessun film presente.</p>`;
                    return;

                }

                //ciclo su ogni film di data
                data.forEach(film => {

                    const li = document.createElement('li');
                    li.classList.add(

                        'film-card',
                        'd-flex',
                        'justify-content-between', // Spinge i bottoni a destra
                        'align-items-center', // Allinea al centro verticalmente
                        'flex-wrap' // Permette al contenuto di andare a capo in caso di spazio insufficiente
                    );

                    // CREAZIONE BOTTONI:
                    const btnGroup = document.createElement('div');
                    // Uso di flex-shrink-0 e ms-auto per tenere i bottoni compatti e a destra
                    btnGroup.classList.add('film-action', 'mt-2', 'd-flex', 'flex-shrink-0', 'ms-auto'); 

                    //EDIT BUTTON
                    const editBtn = document.createElement('button');
                    editBtn.classList.add('btn', 'btn-warning', 'btn-sm', 'm-1'); 
                    editBtn.innerHTML = `<i class="bi bi-pencil"></i>`;
                    editBtn.onclick = () => editFilm(film);

                    //DELETE BUTTON
                    const deleteBtn = document.createElement('button'); 
                    deleteBtn.classList.add('btn', 'btn-danger', 'btn-sm', 'm-1'); 
                    deleteBtn.innerHTML = `<i class="bi bi-trash"></i>`;
                    deleteBtn.onclick = () => deleteFilm(film.id);

                    //Raggruppo i bottoni 
                    btnGroup.append(editBtn, deleteBtn);
                    
                    // Condizione ternaria che controlla se esiste un commento (Offcanvas)
                    const commentoFilm = film.comment 
                    ? `<i class="bi bi-chat-text-fill comment-icon ms-2" 
                                title="Visualizza commento" 
                                data-comment="${film.comment}">
                        </i>`
                    : '';

                    // CREAZIONE DEL CONTENITORE INFO
                    const infoContainer = document.createElement('div');
                    infoContainer.classList.add('film-info', 'flex-grow-1', 'me-3', 'd-flex', 'flex-column'); 
                    
                    infoContainer.innerHTML = `
                        <div class="film-title fw-bold mb-1">
                            <i class="bi bi-person-video3 text-warning"></i> 
                            ${film.title}
                            ${commentoFilm}
                        </div>
                          <div class="film-details small d-flex align-items-start flex-wrap">
                            	<span class="me-2 text-nowrap">🎬 <strong>Regista:</strong> ${film.regista}</span> 
                            	<span class="me-2 d-none d-sm-inline">|</span>
                            	<span class="me-2 text-nowrap">⭐ <strong>Voto:</strong> ${film.voto}</span> 
                            	<span class="me-2 d-none d-sm-inline">|</span>
                            	<span class="me-2 text-nowrap">📅 <strong>Data:</strong> ${film.date}</span> 
                            	<span class="me-2 d-none d-sm-inline">|</span>
                            	<span class="me-2 text-nowrap">⏰ <strong>Orario:</strong> ${film.time}</span> 
                          </div>
                        </div>
                    `;

                    
                    li.appendChild(infoContainer);
                    li.appendChild(btnGroup);
                    filmList.appendChild(li);


                });

                //OFFCANVAS COMMENTO
                document.querySelectorAll('.comment-icon').forEach(icon => {

                    icon.addEventListener('click', () => {

                        const commentText = icon.getAttribute('data-comment');
                        offcanvasCommentText.textContent = commentText;

                        // Mostra l'Offcanvas
                        commentOffcanvas.show();
                    });
                });
                renderChart(data);
    }

    //filtro di ricerca per i titoli dei film

    function filterFilms(searchTitle){

        const filteredFilms = allFilms.filter(film =>
         
            film.title.toLowerCase().includes(searchTitle.toLowerCase())
        );
        
    }



    //funzione CREATE
    addFilmBtn.addEventListener('click', () => {

        //creo la const per ogni input prendendo il valore e tolgo gli spazi con .trim()
        const title = newFilmInput.value.trim(); // valore titolo
        const regista = newDirectorInput.value.trim(); // valore regista
        const voto = newRatingInput.value.trim(); // voto
        const date = newDateInput.value.trim(); //data
        const time = newTimeInput.value.trim(); // orario
        const comment = newComment.value.trim(); // commento

        //se non ho il title OPPURE non ho il regista
        if(!title || !regista) {

            alert('Inserisci almeno un titolo o un regista');
            return;

        }

        //Costruisco l oggetto Film:
        const nuovoFilm = { title, regista, voto, date, time, comment };

        //per inviare il nuovo oggetto creato 
        //con i dati presi in input devo eseguire il metodo POST!

        fetch(API_URL, {

            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify(nuovoFilm),
        })
        .then(res => {

            if(!res.ok) throw new Error('Errore nella creazione del film!');

            //reset dei campi, svuoto il campo di inserimento
            newDateInput.value = '';
            newDirectorInput.value = '';
            newFilmInput.value = '';
            newRatingInput.value = '';
            newTimeInput.value = '';
            newComment.value = '';
            fetchFilms();
            //alert("film aggiunto alla lista!");
        })

        .catch(err => console.log('Errore nel POST', err));
    });

    
    //funzione UPDATE / "EDIT"
    window.editFilm = function(film){

        currentFilm = film;

        document.getElementById('editTitle').value = film.title;
        document.getElementById('editRegista').value = film.regista;
        document.getElementById('editVoto').value = film.voto;
        document.getElementById('editDate').value = film.date;
        document.getElementById('editTime').value = film.time;
        document.getElementById('editComment').value = film.comment; 

        editModal.show();

    };

    editForm.addEventListener('submit', (e) => {
        e.preventDefault(); 
        if(!currentFilm) return;

        //ci construiamo l oggetto

        const filmAggiornato = {

            ...currentFilm, //prendo l oggetto film

            //passo i nuovi valori per la costruzione del nuovo oggetto
            title: document.getElementById('editTitle').value.trim(),
            regista: document.getElementById('editRegista').value.trim(),
            voto: document.getElementById('editVoto').value.trim(),
            date: document.getElementById('editDate').value.trim(),
            time: document.getElementById('editTime').value.trim(),
            comment: document.getElementById('editComment').value.trim(),

        };

        fetch(`${API_URL}/${currentFilm.id}`, {

            method: 'PUT',
            headers: {'Content-Type':'application/json'},
            body: JSON.stringify(filmAggiornato)
        }).then(res => {
            if(!res.ok) throw new Error('Errore aggiornamento');
            editModal.hide();
            fetchFilms();
            alert('Film aggiunto alla lista');
        })

        .catch(err => console.error('Errore nel metodo PUT', err));
    });


    //funzione delete del modale

    window.deleteFilm = function(id){

        deleteFilmId = id;

        fetch(`${API_URL}/${id}`)
            
            .then(res => res.json())

            .then(film => {

                deleteFilmTitle.textContent = film.title;
                deleteModal.show();
            })

    };


    confirmDeleteBtn.addEventListener('click', () => {
        if(!deleteFilmId) return;

        fetch(`${API_URL}/${deleteFilmId}`, {

            method: 'DELETE'

        }).then(res => {

            if(!res.ok) throw new Error('Errore eliminazione');
            deleteModal.hide();
            fetchFilms();
        })

        .catch(err => console.error('Errore nel metodo DELETE : ', err));

    });
    
    fetchFilms();
});