// Get references to all necessary HTML elements
const wordInput = document.getElementById('word-input');
const searchBtn = document.getElementById('search-btn');
const resultsContainer = document.getElementById('results-container');
const messageBox = document.getElementById('message-box');
const apiUrl = 'https://api.dictionaryapi.dev/api/v2/entries/en/';

searchBtn.addEventListener('click', fetchWord);
wordInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        fetchWord();
    }
});

async function fetchWord() {
    const word = wordInput.value.trim();

    if (!word) {
        displayMessage("Please enter a word to search.", 'text-yellow-400');
        resultsContainer.classList.add('hidden');
        return;
    }

    displayMessage("Searching for the meaning...", 'text-blue-400 animate-pulse');
    resultsContainer.classList.add('hidden');
    
    try {
        
        const response = await fetch(`${apiUrl}${word}`);
        const data = await response.json();

        
        if (response.status === 404) {
            throw new Error(data.title || "Word not found.");
        }
        resultsContainer.innerHTML = '';
        displayResults(data);
    } catch (error) {
        // Display a user-friendly error message
        console.error('Error fetching word:', error);
        displayMessage(error.message, 'text-red-400');
        resultsContainer.classList.add('hidden');
    }
}
function displayMessage(message, className) {
    messageBox.textContent = message;
    messageBox.className = `text-center font-medium mb-6 ${className}`;
}
function displayResults(data) {
    messageBox.textContent = '';
    const entry = data[0];
    const word = entry.word;
    const phonetic = entry.phonetic || 'N/A';
    const audioSrc = entry.phonetics.find(p => p.audio)?.audio;
    const wordHeaderHtml = `
        <div class="flex items-center gap-4 mb-4">
            <h2 class="text-4xl font-bold text-white">${word}</h2>
            <span class="text-gray-400 text-lg">${phonetic}</span>
            ${audioSrc ? `<button onclick="playAudio('${audioSrc}')" class="p-2 rounded-full bg-blue-500 text-white hover:bg-blue-600 transition-colors duration-200"><i class="fas fa-volume-up"></i></button>` : ''}
        </div>
        <hr class="border-gray-700" />
    `;
    resultsContainer.innerHTML += wordHeaderHtml;
    entry.meanings.forEach(meaning => {
        const partOfSpeech = meaning.partOfSpeech;
        const definition = meaning.definitions[0]?.definition || 'No definition available.';
        const example = meaning.definitions[0]?.example;
        const partOfSpeechHtml = `
            <div class="bg-gray-900 p-6 rounded-xl border border-gray-700 shadow-lg fade-in">
                <div class="flex items-center gap-4 mb-4">
                    <span class="font-bold text-lg text-purple-400 capitalize">${partOfSpeech}</span>
                    <hr class="flex-grow border-gray-700" />
                </div>
                <p class="text-gray-200 mb-2">${definition}</p>
                ${example ? `<p class="text-gray-400 italic">"${example}"</p>` : ''}
            </div>
        `;
        resultsContainer.innerHTML += partOfSpeechHtml;
    });
    resultsContainer.classList.remove('hidden');
}
function playAudio(audioSrc) {
    const audio = new Audio(audioSrc);
    audio.play();
}
