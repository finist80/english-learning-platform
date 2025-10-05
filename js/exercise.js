// Exercise page for loading and rendering different exercise types
document.addEventListener('DOMContentLoaded', async function() {
    const urlParams = new URLSearchParams(window.location.search);
    const lessonId = urlParams.get('lesson');
    const exerciseId = urlParams.get('exercise');
    
    if (!lessonId || !exerciseId) {
        document.getElementById('exercise-title').textContent = 'Invalid exercise URL';
        return;
    }
    
    // Set back link
    document.getElementById('back-link').href = `lesson.html?lesson=${lessonId}`;
    
    await loadExercise(lessonId, exerciseId);
});

async function loadExercise(lessonId, exerciseId) {
    try {
        // First get the lesson folder from the main lessons config
        const lessonsResponse = await fetch('data/lessons.json');
        const lessonsData = await lessonsResponse.json();
        const lessonConfig = lessonsData.lessons.find(l => l.id === lessonId);
        
        if (!lessonConfig) {
            throw new Error('Lesson not found in configuration');
        }
        
        // Load the lesson details to get exercise info
        const lessonResponse = await fetch(`${lessonConfig.folder}/lesson.json`);
        const lesson = await lessonResponse.json();
        const exercise = lesson.exercises.find(ex => ex.id === exerciseId);
        
        if (!exercise) {
            throw new Error('Exercise not found');
        }
        
        // Load exercise content from the lesson folder
        const exerciseResponse = await fetch(`${lessonConfig.folder}/${exercise.file}`);
        const data = await exerciseResponse.json();
        
        // Update page title and header
        document.getElementById('page-title').textContent = `${data.title} - ${data.subtitle}`;
        document.getElementById('exercise-title').textContent = `${data.title}`;
        
        // Load content based on exercise type
        const contentContainer = document.getElementById('exercise-content');
        
        switch (data.type) {
            case 'dialog':
                renderDialog(contentContainer, data);
                break;
            case 'vocabulary':
                renderVocabulary(contentContainer, data);
                break;
            case 'matching':
                renderMatching(contentContainer, data);
                break;
            case 'fill-blanks':
                renderFillBlanks(contentContainer, data);
                break;
            case 'sentence-building':
                renderSentenceBuilding(contentContainer, data);
                break;
            case 'emoji-quiz':
                renderEmojiQuiz(contentContainer, data);
                break;
            default:
                contentContainer.innerHTML = '<p>Unknown exercise type</p>';
        }
        
        // Load navigation
        await loadNavigation(lessonId, exerciseId, lesson);
        
    } catch (error) {
        console.error('Error loading exercise:', error);
        document.getElementById('exercise-title').textContent = 'Error loading exercise';
        document.getElementById('exercise-content').innerHTML = '<p>Please try again.</p>';
    }
}

function renderDialog(container, data) {
    container.innerHTML = `
        <section class="dialog-container">
            <h2>${data.subtitle}</h2>
            <div class="dialog">
                ${data.content.dialog.map(line => `
                    <div class="dialog-line">
                        <span class="speaker">${line.speaker}:</span>
                        <span class="text">${line.text}</span>
                    </div>
                `).join('')}
            </div>
        </section>
    `;
}

function renderVocabulary(container, data) {
    container.innerHTML = `
        <section class="vocabulary-container">
            <h2>${data.subtitle}</h2>
            <p class="instructions">Click on any word to reveal its definition. Click again to hide it.</p>
            <div class="vocabulary-list">
                ${data.content.vocabulary.map((item, index) => `
                    <div class="vocabulary-item interactive" data-index="${index}">
                        <span class="word clickable">${item.word}</span>
                        <span class="click-hint">Click to reveal definition</span>
                        <span class="definition hidden">${item.definition}</span>
                    </div>
                `).join('')}
            </div>
            <div class="vocabulary-controls">
                <button id="show-all-definitions" class="control-button">Show All Definitions</button>
                <button id="hide-all-definitions" class="control-button">Hide All Definitions</button>
                <button id="test-mode" class="control-button">Test Mode</button>
            </div>
        </section>
    `;
    
    // Initialize interactive vocabulary
    initializeInteractiveVocabulary(data.content.vocabulary);
}

function initializeInteractiveVocabulary(vocabulary) {
    const vocabularyItems = document.querySelectorAll('.vocabulary-item.interactive');
    const showAllBtn = document.getElementById('show-all-definitions');
    const hideAllBtn = document.getElementById('hide-all-definitions');
    const testModeBtn = document.getElementById('test-mode');
    
    let isTestMode = false;
    
    // Add click handlers to each vocabulary item
    vocabularyItems.forEach((item, index) => {
        const word = item.querySelector('.word');
        const definition = item.querySelector('.definition');
        const hint = item.querySelector('.click-hint');
        
        item.addEventListener('click', function() {
            toggleDefinition(item, definition, hint);
        });
        
        // Add keyboard support
        item.addEventListener('keypress', function(e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                toggleDefinition(item, definition, hint);
            }
        });
        
        // Make items focusable for accessibility
        item.setAttribute('tabindex', '0');
    });
    
    // Control buttons
    showAllBtn.addEventListener('click', function() {
        vocabularyItems.forEach(item => {
            const definition = item.querySelector('.definition');
            const hint = item.querySelector('.click-hint');
            showDefinition(item, definition, hint);
        });
    });
    
    hideAllBtn.addEventListener('click', function() {
        vocabularyItems.forEach(item => {
            const definition = item.querySelector('.definition');
            const hint = item.querySelector('.click-hint');
            hideDefinition(item, definition, hint);
        });
    });
    
    testModeBtn.addEventListener('click', function() {
        isTestMode = !isTestMode;
        if (isTestMode) {
            // Hide all definitions and enter test mode
            vocabularyItems.forEach(item => {
                const definition = item.querySelector('.definition');
                const hint = item.querySelector('.click-hint');
                hideDefinition(item, definition, hint);
                item.classList.add('test-mode');
            });
            testModeBtn.textContent = 'Exit Test Mode';
            testModeBtn.classList.add('active');
        } else {
            // Exit test mode
            vocabularyItems.forEach(item => {
                item.classList.remove('test-mode');
            });
            testModeBtn.textContent = 'Test Mode';
            testModeBtn.classList.remove('active');
        }
    });
    
    function toggleDefinition(item, definition, hint) {
        if (definition.classList.contains('hidden')) {
            showDefinition(item, definition, hint);
        } else {
            hideDefinition(item, definition, hint);
        }
    }
    
    function showDefinition(item, definition, hint) {
        definition.classList.remove('hidden');
        definition.classList.add('visible');
        hint.classList.add('hidden');
        item.classList.add('revealed');
    }
    
    function hideDefinition(item, definition, hint) {
        definition.classList.add('hidden');
        definition.classList.remove('visible');
        hint.classList.remove('hidden');
        item.classList.remove('revealed');
    }
}

function renderMatching(container, data) {
    container.innerHTML = `
        <section class="matching-container">
            <h2>${data.subtitle}</h2>
            <p class="instructions">${data.content.instructions}</p>
            
            <div class="multiple-choice-game">
                <div class="word-display">
                    <h3 id="current-word">Loading...</h3>
                </div>
                
                <div class="choices-container">
                    <div class="choice-item" id="choice-0"></div>
                    <div class="choice-item" id="choice-1"></div>
                    <div class="choice-item" id="choice-2"></div>
                </div>
                
                <div class="feedback" id="feedback"></div>
                
                <div class="navigation-buttons">
                    <button id="next-word" class="next-button" style="display: none;">Next Word</button>
                </div>
            </div>
            
            <div class="score-container">
                <div class="progress">Question <span id="current-question">1</span> of ${data.content.words.length}</div>
                <div class="score">Score: <span id="score">0</span>/${data.content.words.length}</div>
                <button id="reset-btn" class="reset-button">Reset Game</button>
            </div>
        </section>
    `;
    
    // Initialize multiple choice matching game
    initializeMultipleChoiceGame(data.content.words);
}

function renderFillBlanks(container, data) {
    container.innerHTML = `
        <section class="fill-blanks-container">
            <h2>${data.subtitle}</h2>
            <p class="instructions">${data.content.instructions}</p>
            
            <div class="sentences-list">
                ${data.content.sentences.map((item, index) => `
                    <div class="sentence-item">
                        <p>"${item.sentence.replace('_______', `<input type="text" class="answer-input" data-answer="${item.answer}">`)}"</p>
                        <div class="feedback"></div>
                    </div>
                `).join('')}
            </div>
            
            <div class="controls">
                <button id="check-answers" class="check-button">Check Answers</button>
                <button id="reset-answers" class="reset-button">Reset</button>
                <div class="score">Score: <span id="score">0</span>/${data.content.sentences.length}</div>
            </div>
        </section>
    `;
    
    // Initialize fill-in-the-blanks game
    initializeFillBlanksGame(data.content.sentences.length);
}

function renderSentenceBuilding(container, data) {
    container.innerHTML = `
        <section class="sentence-building-container">
            <h2>${data.subtitle}</h2>
            <p class="instructions">${data.content.instructions}</p>
            
            <div class="sentence-builder">
                <div class="current-sentence-info">
                    <div class="progress">Sentence <span id="current-sentence">1</span> of ${data.content.sentences.length}</div>
                    <div class="target-word">Focus word: <span id="target-word"></span></div>
                </div>
                
                <div class="sentence-area">
                    <div class="drop-zone" id="drop-zone">
                        <p class="drop-placeholder">Drag words here to build your sentence</p>
                    </div>
                </div>
                
                <div class="word-bank">
                    <h3>Word Bank</h3>
                    <div class="word-bank-items" id="word-bank">
                        <!-- Words will be populated here -->
                    </div>
                </div>
                
                <div class="sentence-controls">
                    <button id="check-sentence" class="check-button">Check Sentence</button>
                    <button id="reset-sentence" class="reset-button">Reset</button>
                    <button id="show-hint" class="hint-button">Show Hint</button>
                </div>
                
                <div class="feedback" id="sentence-feedback"></div>
                
                <div class="navigation-buttons">
                    <button id="next-sentence" class="next-button" style="display: none;">Next Sentence</button>
                </div>
            </div>
            
            <div class="score-container">
                <div class="score">Score: <span id="score">0</span>/${data.content.sentences.length}</div>
                <button id="reset-all" class="reset-button">Reset All</button>
            </div>
        </section>
    `;
    
    // Initialize sentence building game
    initializeSentenceBuildingGame(data.content.sentences);
}

async function loadNavigation(lessonId, exerciseId, lesson) {
    try {
        const currentIndex = lesson.exercises.findIndex(ex => ex.id === exerciseId);
        const navigation = document.getElementById('exercise-navigation');
        
        let navHTML = '';
        
        if (currentIndex > 0) {
            const prevExercise = lesson.exercises[currentIndex - 1];
            navHTML += `<a href="exercise.html?lesson=${lessonId}&exercise=${prevExercise.id}" class="prev-exercise">← Previous: ${prevExercise.title}</a>`;
        }
        
        if (currentIndex < lesson.exercises.length - 1) {
            const nextExercise = lesson.exercises[currentIndex + 1];
            navHTML += `<a href="exercise.html?lesson=${lessonId}&exercise=${nextExercise.id}" class="next-exercise">Next: ${nextExercise.title} →</a>`;
        } else {
            navHTML += `<a href="lesson.html?lesson=${lessonId}" class="lesson-complete">Lesson Complete! Return to ${lesson.title} →</a>`;
        }
        
        navigation.innerHTML = navHTML;
        
    } catch (error) {
        console.error('Error loading navigation:', error);
    }
}

// Multiple choice matching game logic
function initializeMultipleChoiceGame(words) {
    let currentWordIndex = 0;
    let score = 0;
    let answered = false;
    let shuffledWords = [...words].sort(() => Math.random() - 0.5);

    const currentWordElement = document.getElementById('current-word');
    const scoreElement = document.getElementById('score');
    const currentQuestionElement = document.getElementById('current-question');
    const feedbackElement = document.getElementById('feedback');
    const nextButton = document.getElementById('next-word');
    const resetBtn = document.getElementById('reset-btn');

    function displayCurrentWord() {
        if (currentWordIndex >= shuffledWords.length) {
            showFinalResults();
            return;
        }

        const currentWord = shuffledWords[currentWordIndex];
        currentWordElement.textContent = currentWord.word;
        currentQuestionElement.textContent = currentWordIndex + 1;
        
        // Create choices array with correct answer and distractors
        const choices = [currentWord.correct, ...currentWord.distractors];
        // Shuffle the choices
        const shuffledChoices = choices.sort(() => Math.random() - 0.5);
        
        // Display choices
        shuffledChoices.forEach((choice, index) => {
            const choiceElement = document.getElementById(`choice-${index}`);
            choiceElement.textContent = choice;
            choiceElement.className = 'choice-item';
            choiceElement.onclick = () => selectChoice(choice, currentWord.correct);
        });

        // Reset UI state
        feedbackElement.textContent = '';
        feedbackElement.className = 'feedback';
        nextButton.style.display = 'none';
        answered = false;
    }

    function selectChoice(selectedChoice, correctAnswer) {
        if (answered) return;
        
        answered = true;
        const isCorrect = selectedChoice === correctAnswer;
        
        // Update score
        if (isCorrect) {
            score++;
            updateScore();
        }

        // Show feedback
        feedbackElement.textContent = isCorrect ? 
            '✓ Correct!' : 
            `✗ Incorrect. The correct answer is: ${correctAnswer}`;
        feedbackElement.className = `feedback ${isCorrect ? 'correct' : 'incorrect'}`;

        // Highlight choices
        const choices = document.querySelectorAll('.choice-item');
        choices.forEach(choice => {
            if (choice.textContent === selectedChoice) {
                choice.classList.add(isCorrect ? 'correct' : 'incorrect');
            } else if (choice.textContent === correctAnswer) {
                choice.classList.add('correct');
            } else {
                choice.classList.add('disabled');
            }
            choice.onclick = null; // Disable clicking
        });

        // Show next button or finish
        if (currentWordIndex < shuffledWords.length - 1) {
            nextButton.style.display = 'block';
        } else {
            setTimeout(() => {
                showFinalResults();
            }, 2000);
        }
    }

    function nextWord() {
        currentWordIndex++;
        displayCurrentWord();
    }

    function showFinalResults() {
        const percentage = Math.round((score / shuffledWords.length) * 100);
        currentWordElement.textContent = 'Game Complete!';
        
        const choicesContainer = document.querySelector('.choices-container');
        choicesContainer.innerHTML = `
            <div class="final-results">
                <h3>Final Score: ${score}/${shuffledWords.length} (${percentage}%)</h3>
                <p>${percentage >= 80 ? 'Excellent work! 🎉' : 
                     percentage >= 60 ? 'Good job! Keep practicing! 👍' : 
                     'Keep studying and try again! 📚'}</p>
            </div>
        `;
        
        feedbackElement.textContent = '';
        nextButton.style.display = 'none';
    }

    function resetGame() {
        currentWordIndex = 0;
        score = 0;
        answered = false;
        shuffledWords = [...words].sort(() => Math.random() - 0.5);
        updateScore();
        displayCurrentWord();
    }

    function updateScore() {
        scoreElement.textContent = score;
    }

    // Event listeners
    nextButton.addEventListener('click', nextWord);
    resetBtn.addEventListener('click', resetGame);

    // Start the game
    updateScore();
    displayCurrentWord();
}

// Fill-in-the-blanks game logic
function initializeFillBlanksGame(totalQuestions) {
    const answerInputs = document.querySelectorAll('.answer-input');
    const checkButton = document.getElementById('check-answers');
    const resetButton = document.getElementById('reset-answers');
    const scoreElement = document.getElementById('score');
    
    let score = 0;

    function checkAnswers() {
        score = 0;
        
        answerInputs.forEach(input => {
            const userAnswer = input.value.trim().toLowerCase();
            const correctAnswer = input.dataset.answer.toLowerCase();
            const feedback = input.parentElement.querySelector('.feedback');
            
            input.classList.remove('correct', 'incorrect');
            
            if (userAnswer === correctAnswer) {
                input.classList.add('correct');
                feedback.textContent = '✓ Correct!';
                feedback.className = 'feedback correct';
                score++;
            } else {
                input.classList.add('incorrect');
                feedback.textContent = `✗ Incorrect. The answer is: ${input.dataset.answer}`;
                feedback.className = 'feedback incorrect';
            }
        });
        
        updateScore();
        
        if (score === totalQuestions) {
            setTimeout(() => {
                alert('Excellent! You got all answers correct!');
            }, 500);
        }
    }

    function resetAnswers() {
        score = 0;
        
        answerInputs.forEach(input => {
            input.value = '';
            input.classList.remove('correct', 'incorrect');
            const feedback = input.parentElement.querySelector('.feedback');
            feedback.textContent = '';
            feedback.className = 'feedback';
        });
        
        updateScore();
    }

    function updateScore() {
        scoreElement.textContent = score;
    }

    checkButton.addEventListener('click', checkAnswers);
    resetButton.addEventListener('click', resetAnswers);

    answerInputs.forEach(input => {
        input.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                checkAnswers();
            }
        });
    });

    updateScore();
}

// Sentence building game logic
function initializeSentenceBuildingGame(sentences) {
    let currentSentenceIndex = 0;
    let score = 0;
    let currentSentence = null;
    let droppedWords = [];

    const currentSentenceElement = document.getElementById('current-sentence');
    const targetWordElement = document.getElementById('target-word');
    const dropZone = document.getElementById('drop-zone');
    const wordBank = document.getElementById('word-bank');
    const feedbackElement = document.getElementById('sentence-feedback');
    const checkButton = document.getElementById('check-sentence');
    const resetButton = document.getElementById('reset-sentence');
    const hintButton = document.getElementById('show-hint');
    const nextButton = document.getElementById('next-sentence');
    const resetAllButton = document.getElementById('reset-all');
    const scoreElement = document.getElementById('score');

    function loadCurrentSentence() {
        if (currentSentenceIndex >= sentences.length) {
            showFinalResults();
            return;
        }

        currentSentence = sentences[currentSentenceIndex];
        droppedWords = [];
        
        // Update UI
        currentSentenceElement.textContent = currentSentenceIndex + 1;
        targetWordElement.textContent = currentSentence.targetWord.toLowerCase();
        
        // Clear drop zone
        dropZone.innerHTML = '<p class="drop-placeholder">Drag words here to build your sentence</p>';
        
        // Populate word bank
        wordBank.innerHTML = '';
        const shuffledWords = [...currentSentence.wordBank].sort(() => Math.random() - 0.5);
        
        shuffledWords.forEach(word => {
            const wordElement = document.createElement('div');
            wordElement.className = 'word-item draggable';
            wordElement.textContent = word;
            wordElement.draggable = true;
            wordElement.dataset.word = word;
            
            // Highlight target word
            if (word === currentSentence.targetWord) {
                wordElement.classList.add('target-word-highlight');
            }
            
            wordElement.addEventListener('dragstart', handleDragStart);
            wordBank.appendChild(wordElement);
        });
        
        // Reset feedback and buttons
        feedbackElement.textContent = '';
        feedbackElement.className = 'feedback';
        nextButton.style.display = 'none';
        
        setupDropZone();
    }

    function setupDropZone() {
        dropZone.addEventListener('dragover', handleDragOver);
        dropZone.addEventListener('drop', handleDrop);
    }

    function handleDroppedWordDragStart(e) {
        e.dataTransfer.setData('text/plain', JSON.stringify({
            word: e.target.dataset.word,
            originalIndex: parseInt(e.target.dataset.originalIndex),
            source: 'sentence'
        }));
        e.target.classList.add('dragging');
        
        // Show all insert zones
        document.querySelectorAll('.insert-zone').forEach(zone => {
            zone.style.visibility = 'visible';
            zone.style.opacity = '0.7';
        });
    }

    function handleDragEnd(e) {
        e.target.classList.remove('dragging');
        // Remove all drag-over states and hide insert zones
        document.querySelectorAll('.insert-zone').forEach(zone => {
            zone.classList.remove('drag-over');
            zone.style.visibility = 'hidden';
            zone.style.opacity = '0';
        });
    }

    function handleInsertZoneDragOver(e) {
        e.preventDefault();
        e.target.classList.add('drag-over');
    }

    function handleInsertZoneDragLeave(e) {
        e.target.classList.remove('drag-over');
    }

    function handleInsertZoneDrop(e) {
        e.preventDefault();
        e.stopPropagation(); // Prevent event bubbling
        e.target.classList.remove('drag-over');
        
        try {
            const dragData = JSON.parse(e.dataTransfer.getData('text/plain'));
            const insertIndex = parseInt(e.target.dataset.insertIndex);
            
            if (dragData.source === 'sentence') {
                // Rearranging within sentence
                const originalIndex = dragData.originalIndex;
                
                // Only move if it's actually a different position
                if (originalIndex !== insertIndex && originalIndex !== insertIndex - 1) {
                    // Remove word from original position
                    const word = droppedWords.splice(originalIndex, 1)[0];
                    
                    // Calculate new index (adjust for removal if needed)
                    let newIndex = insertIndex;
                    if (originalIndex < insertIndex) {
                        newIndex = insertIndex - 1;
                    }
                    
                    // Insert at new position
                    droppedWords.splice(newIndex, 0, word);
                    updateDropZone();
                }
            } else if (dragData.source === 'wordbank') {
                // Adding new word from word bank
                const word = dragData.word;
                const wordElement = document.querySelector(`[data-word="${word}"].dragging`);
                if (wordElement) {
                    wordElement.remove();
                    droppedWords.splice(insertIndex, 0, word);
                    updateDropZone();
                }
            }
        } catch (error) {
            console.error('Error handling drop:', error);
        }
        
        // Clear all dragging states
        document.querySelectorAll('.dragging').forEach(el => {
            el.classList.remove('dragging');
        });
        
        // Hide insert zones
        document.querySelectorAll('.insert-zone').forEach(zone => {
            zone.style.visibility = 'hidden';
            zone.style.opacity = '0';
        });
    }

    function handleDragStart(e) {
        e.dataTransfer.setData('text/plain', JSON.stringify({
            word: e.target.dataset.word,
            source: 'wordbank'
        }));
        e.target.classList.add('dragging');
    }

    function handleDragOver(e) {
        e.preventDefault();
        dropZone.classList.add('drag-over');
    }

    function handleDrop(e) {
        e.preventDefault();
        dropZone.classList.remove('drag-over');
        
        try {
            const dragData = JSON.parse(e.dataTransfer.getData('text/plain'));
            
            if (dragData.source === 'wordbank') {
                const wordElement = document.querySelector(`[data-word="${dragData.word}"].dragging`);
                
                if (wordElement) {
                    // Remove from word bank
                    wordElement.remove();
                    
                    // Add to sentence
                    addWordToSentence(dragData.word);
                }
            }
        } catch (error) {
            // Fallback for old format
            const word = e.dataTransfer.getData('text/plain');
            const wordElement = document.querySelector(`[data-word="${word}"].dragging`);
            
            if (wordElement) {
                wordElement.remove();
                addWordToSentence(word);
            }
        }
        
        // Clear dragging state
        document.querySelectorAll('.dragging').forEach(el => {
            el.classList.remove('dragging');
        });
    }

    function addWordToSentence(word) {
        droppedWords.push(word);
        updateDropZone();
    }

    function updateDropZone() {
        if (droppedWords.length === 0) {
            dropZone.innerHTML = '<p class="drop-placeholder">Drag words here to build your sentence</p>';
            setupDropZone();
            return;
        }

        dropZone.innerHTML = '';
        
        // Add insert zone at the beginning
        const startInsertZone = createInsertZone(0);
        dropZone.appendChild(startInsertZone);
        
        droppedWords.forEach((word, index) => {
            // Create the word element
            const wordElement = document.createElement('span');
            wordElement.className = 'dropped-word draggable';
            wordElement.textContent = word;
            wordElement.draggable = true;
            wordElement.dataset.word = word;
            wordElement.dataset.originalIndex = index;
            
            // Highlight target word
            if (word === currentSentence.targetWord) {
                wordElement.classList.add('target-word-highlight');
            }
            
            // Add drag handlers for rearranging
            wordElement.addEventListener('dragstart', handleDroppedWordDragStart);
            wordElement.addEventListener('dragend', handleDragEnd);
            
            // Add remove button
            const removeButton = document.createElement('button');
            removeButton.textContent = '×';
            removeButton.className = 'remove-word';
            removeButton.onclick = () => removeWord(index);
            
            wordElement.appendChild(removeButton);
            dropZone.appendChild(wordElement);
            
            // Add insert zone after each word
            const insertZone = createInsertZone(index + 1);
            dropZone.appendChild(insertZone);
        });
    }

    function createInsertZone(insertIndex) {
        const insertZone = document.createElement('div');
        insertZone.className = 'insert-zone';
        insertZone.dataset.insertIndex = insertIndex;
        
        insertZone.addEventListener('dragover', handleInsertZoneDragOver);
        insertZone.addEventListener('drop', handleInsertZoneDrop);
        insertZone.addEventListener('dragleave', handleInsertZoneDragLeave);
        
        return insertZone;
    }

    function removeWord(index) {
        const word = droppedWords[index];
        droppedWords.splice(index, 1);
        
        // Add word back to word bank
        const wordElement = document.createElement('div');
        wordElement.className = 'word-item draggable';
        wordElement.textContent = word;
        wordElement.draggable = true;
        wordElement.dataset.word = word;
        
        if (word === currentSentence.targetWord) {
            wordElement.classList.add('target-word-highlight');
        }
        
        wordElement.addEventListener('dragstart', handleDragStart);
        wordBank.appendChild(wordElement);
        
        updateDropZone();
    }

    function checkSentence() {
        if (droppedWords.length === 0) {
            feedbackElement.textContent = 'Please build a sentence first!';
            feedbackElement.className = 'feedback incorrect';
            return;
        }

        const userSentence = droppedWords.join(' ');
        const correctSentence = currentSentence.correctOrder.join(' ');
        const isCorrect = userSentence === correctSentence;
        
        if (isCorrect) {
            score++;
            updateScore();
            feedbackElement.textContent = '✓ Perfect! You built the sentence correctly!';
            feedbackElement.className = 'feedback correct';
            
            // Show next button or finish
            if (currentSentenceIndex < sentences.length - 1) {
                nextButton.style.display = 'block';
            } else {
                setTimeout(() => {
                    showFinalResults();
                }, 2000);
            }
        } else {
            feedbackElement.textContent = `✗ Not quite right. The correct sentence is: "${correctSentence}"`;
            feedbackElement.className = 'feedback incorrect';
        }
    }

    function showHint() {
        feedbackElement.textContent = `Hint: ${currentSentence.hint}`;
        feedbackElement.className = 'feedback hint';
    }

    function resetCurrentSentence() {
        loadCurrentSentence();
    }

    function nextSentence() {
        currentSentenceIndex++;
        loadCurrentSentence();
    }

    function showFinalResults() {
        const percentage = Math.round((score / sentences.length) * 100);
        
        dropZone.innerHTML = `
            <div class="final-results">
                <h3>All Sentences Complete!</h3>
                <p>Final Score: ${score}/${sentences.length} (${percentage}%)</p>
                <p>${percentage >= 80 ? 'Excellent sentence building! 🎉' : 
                     percentage >= 60 ? 'Good work! Keep practicing! 👍' : 
                     'Keep studying and try again! 📚'}</p>
            </div>
        `;
        
        wordBank.innerHTML = '';
        feedbackElement.textContent = '';
        nextButton.style.display = 'none';
    }

    function resetAll() {
        currentSentenceIndex = 0;
        score = 0;
        updateScore();
        loadCurrentSentence();
    }

    function updateScore() {
        scoreElement.textContent = score;
    }

    // Event listeners
    checkButton.addEventListener('click', checkSentence);
    resetButton.addEventListener('click', resetCurrentSentence);
    hintButton.addEventListener('click', showHint);
    nextButton.addEventListener('click', nextSentence);
    resetAllButton.addEventListener('click', resetAll);

    // Start the game
    updateScore();
    loadCurrentSentence();
}

function renderEmojiQuiz(container, data) {
    container.innerHTML = `
        <section class="emoji-quiz-container">
            <h2>${data.subtitle}</h2>
            <p class="instructions">${data.content.instructions}</p>
            
            <div class="emoji-quiz-game">
                <div class="progress">Question <span id="current-question">1</span> of ${data.content.questions.length}</div>
                
                <div class="emoji-display">
                    <div class="emoji" id="current-emoji">🔍</div>
                </div>
                
                <div class="answer-section">
                    <div class="answer-display" id="answer-display" style="display: none;">
                        <div class="word" id="answer-word"></div>
                        <div class="definition" id="answer-definition"></div>
                    </div>
                    
                    <div class="quiz-controls">
                        <button id="show-answer" class="show-answer-button">Show Answer</button>
                        <button id="show-hint" class="hint-button" style="display: none;">Show Hint</button>
                    </div>
                    
                    <div class="hint-display" id="hint-display" style="display: none;"></div>
                </div>
                
                <div class="navigation-buttons">
                    <button id="prev-question" class="nav-button prev-button" style="display: none;">← Previous</button>
                    <button id="next-question" class="nav-button next-button" style="display: none;">Next →</button>
                </div>
            </div>
            
            <div class="quiz-progress">
                <div class="progress-bar">
                    <div class="progress-fill" id="progress-fill" style="width: 0%"></div>
                </div>
                <button id="reset-quiz" class="reset-button">Reset Quiz</button>
            </div>
        </section>
    `;
    
    // Initialize emoji quiz game
    initializeEmojiQuizGame(data.content.questions);
}

// Emoji quiz game logic
function initializeEmojiQuizGame(questions) {
    let currentQuestionIndex = 0;
    let answerShown = false;
    
    const currentQuestionElement = document.getElementById('current-question');
    const currentEmojiElement = document.getElementById('current-emoji');
    const answerDisplay = document.getElementById('answer-display');
    const answerWordElement = document.getElementById('answer-word');
    const answerDefinitionElement = document.getElementById('answer-definition');
    const showAnswerButton = document.getElementById('show-answer');
    const showHintButton = document.getElementById('show-hint');
    const hintDisplay = document.getElementById('hint-display');
    const prevButton = document.getElementById('prev-question');
    const nextButton = document.getElementById('next-question');
    const resetButton = document.getElementById('reset-quiz');
    const progressFill = document.getElementById('progress-fill');
    
    function loadCurrentQuestion() {
        if (currentQuestionIndex >= questions.length) {
            showCompletionMessage();
            return;
        }
        
        const currentQuestion = questions[currentQuestionIndex];
        
        // Update display
        currentQuestionElement.textContent = currentQuestionIndex + 1;
        currentEmojiElement.textContent = currentQuestion.emoji;
        answerWordElement.textContent = currentQuestion.word;
        answerDefinitionElement.textContent = currentQuestion.definition;
        
        // Reset state
        answerShown = false;
        answerDisplay.style.display = 'none';
        showAnswerButton.style.display = 'block';
        showAnswerButton.textContent = 'Show Answer';
        showHintButton.style.display = 'none';
        hintDisplay.style.display = 'none';
        
        // Update navigation buttons
        updateNavigationButtons();
        
        // Update progress bar
        updateProgressBar();
    }
    
    function showAnswer() {
        if (!answerShown) {
            answerDisplay.style.display = 'block';
            showAnswerButton.textContent = 'Hide Answer';
            showHintButton.style.display = 'block';
            answerShown = true;
        } else {
            answerDisplay.style.display = 'none';
            showAnswerButton.textContent = 'Show Answer';
            showHintButton.style.display = 'none';
            hintDisplay.style.display = 'none';
            answerShown = false;
        }
    }
    
    function showHint() {
        const currentQuestion = questions[currentQuestionIndex];
        if (hintDisplay.style.display === 'none') {
            hintDisplay.textContent = `Hint: ${currentQuestion.hint}`;
            hintDisplay.style.display = 'block';
            showHintButton.textContent = 'Hide Hint';
        } else {
            hintDisplay.style.display = 'none';
            showHintButton.textContent = 'Show Hint';
        }
    }
    
    function goToPreviousQuestion() {
        if (currentQuestionIndex > 0) {
            currentQuestionIndex--;
            loadCurrentQuestion();
        }
    }
    
    function goToNextQuestion() {
        if (currentQuestionIndex < questions.length - 1) {
            currentQuestionIndex++;
            loadCurrentQuestion();
        }
    }
    
    function updateNavigationButtons() {
        // Show/hide previous button
        if (currentQuestionIndex > 0) {
            prevButton.style.display = 'inline-block';
        } else {
            prevButton.style.display = 'none';
        }
        
        // Show/hide next button
        if (currentQuestionIndex < questions.length - 1) {
            nextButton.style.display = 'inline-block';
        } else {
            nextButton.style.display = 'none';
        }
    }
    
    function updateProgressBar() {
        const progress = ((currentQuestionIndex + 1) / questions.length) * 100;
        progressFill.style.width = `${progress}%`;
    }
    
    function showCompletionMessage() {
        currentEmojiElement.textContent = '🎉';
        answerDisplay.innerHTML = `
            <div class="completion-message">
                <h3>Quiz Complete!</h3>
                <p>You've reviewed all ${questions.length} vocabulary words with their emojis!</p>
                <p>Great job practicing! 🌟</p>
            </div>
        `;
        answerDisplay.style.display = 'block';
        showAnswerButton.style.display = 'none';
        showHintButton.style.display = 'none';
        hintDisplay.style.display = 'none';
        prevButton.style.display = 'none';
        nextButton.style.display = 'none';
    }
    
    function resetQuiz() {
        currentQuestionIndex = 0;
        loadCurrentQuestion();
    }
    
    // Event listeners
    showAnswerButton.addEventListener('click', showAnswer);
    showHintButton.addEventListener('click', showHint);
    prevButton.addEventListener('click', goToPreviousQuestion);
    nextButton.addEventListener('click', goToNextQuestion);
    resetButton.addEventListener('click', resetQuiz);
    
    // Add keyboard navigation
    document.addEventListener('keydown', function(e) {
        // Only handle if we're on the emoji quiz page
        if (!document.querySelector('.emoji-quiz-container')) return;
        
        switch(e.key) {
            case 'ArrowLeft':
                if (currentQuestionIndex > 0) {
                    goToPreviousQuestion();
                }
                break;
            case 'ArrowRight':
                if (currentQuestionIndex < questions.length - 1) {
                    goToNextQuestion();
                }
                break;
            case ' ':
            case 'Enter':
                e.preventDefault();
                showAnswer();
                break;
            case 'h':
            case 'H':
                if (answerShown) {
                    showHint();
                }
                break;
        }
    });
    
    // Start the quiz
    loadCurrentQuestion();
}