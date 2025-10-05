// Lesson page for loading lesson overview and exercises
document.addEventListener('DOMContentLoaded', async function() {
    const urlParams = new URLSearchParams(window.location.search);
    const lessonId = urlParams.get('lesson');
    
    if (!lessonId) {
        document.getElementById('lesson-title').textContent = 'Invalid lesson URL';
        return;
    }
    
    await loadLesson(lessonId);
});

async function loadLesson(lessonId) {
    try {
        // First get the lesson folder from the main lessons config
        const lessonsResponse = await fetch('data/lessons.json');
        const lessonsData = await lessonsResponse.json();
        const lessonConfig = lessonsData.lessons.find(l => l.id === lessonId);
        
        if (!lessonConfig) {
            throw new Error('Lesson not found in configuration');
        }
        
        // Then load the lesson details from its folder
        const lessonResponse = await fetch(`${lessonConfig.folder}/lesson.json`);
        const lesson = await lessonResponse.json();
        lesson.folder = lessonConfig.folder;
        
        // Update page title and content
        document.getElementById('page-title').textContent = `${lesson.title} - ${lesson.subtitle}`;
        document.getElementById('lesson-title').textContent = `${lesson.title}: ${lesson.subtitle}`;
        document.getElementById('lesson-description').textContent = lesson.description;
        
        // Load exercises
        const exerciseGrid = document.getElementById('exercise-grid');
        exerciseGrid.innerHTML = '';
        
        lesson.exercises.forEach(exercise => {
            const exerciseCard = createExerciseCard(exercise, lesson);
            exerciseGrid.appendChild(exerciseCard);
        });
        
    } catch (error) {
        console.error('Error loading lesson:', error);
        document.getElementById('lesson-title').textContent = 'Error loading lesson';
        document.getElementById('lesson-description').textContent = 'Please try again.';
    }
}

function createExerciseCard(exercise, lesson) {
    const card = document.createElement('div');
    card.className = 'exercise-card';
    
    card.innerHTML = `
        <h3>${exercise.title}</h3>
        <p>${exercise.description}</p>
        <a href="exercise.html?lesson=${lesson.id}&exercise=${exercise.id}" class="exercise-link">Start Exercise</a>
    `;
    
    return card;
}