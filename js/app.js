// Main app for loading lessons on the landing page
document.addEventListener('DOMContentLoaded', async function() {
    // Check authentication first
    if (window.authManager && window.authManager.checkAuthentication()) {
        setupUserInterface();
        await loadLessons();
    }
});

function setupUserInterface() {
    const userInfo = document.getElementById('user-info');
    const usernameSpan = document.getElementById('username');
    const logoutBtn = document.getElementById('logout-btn');
    
    if (window.authManager.currentUser) {
        usernameSpan.textContent = window.authManager.currentUser.username;
        userInfo.style.display = 'block';
        
        logoutBtn.addEventListener('click', () => {
            window.authManager.logout();
        });
    }
}

async function loadLessons() {
    try {
        const response = await fetch('data/lessons.json');
        const data = await response.json();
        const lessonGrid = document.getElementById('lesson-grid');
        
        lessonGrid.innerHTML = '';
        
        // Load each lesson's details from its folder
        for (const lesson of data.lessons) {
            const lessonDetails = await loadLessonDetails(lesson);
            if (lessonDetails) {
                const lessonCard = createLessonCard(lessonDetails);
                lessonGrid.appendChild(lessonCard);
            }
        }
    } catch (error) {
        console.error('Error loading lessons:', error);
        document.getElementById('lesson-grid').innerHTML = '<p>Error loading lessons. Please try again.</p>';
    }
}

async function loadLessonDetails(lesson) {
    try {
        const response = await fetch(`${lesson.folder}/lesson.json`);
        const lessonDetails = await response.json();
        lessonDetails.status = lesson.status;
        lessonDetails.folder = lesson.folder;
        return lessonDetails;
    } catch (error) {
        console.error(`Error loading lesson details for ${lesson.id}:`, error);
        return null;
    }
}

function createLessonCard(lesson) {
    const card = document.createElement('div');
    card.className = `lesson-card ${lesson.status === 'coming-soon' ? 'coming-soon' : ''}`;
    
    // Get user progress for this lesson
    const userProgress = window.authManager ? window.authManager.getUserProgress() : null;
    const lessonProgress = userProgress && userProgress.exercisesCompleted[lesson.id] 
        ? userProgress.exercisesCompleted[lesson.id].length 
        : 0;
    const totalExercises = lesson.exercises ? lesson.exercises.length : 0;
    
    let progressHTML = '';
    if (lessonProgress > 0 && totalExercises > 0) {
        const percentage = Math.round((lessonProgress / totalExercises) * 100);
        progressHTML = `
            <div class="lesson-progress">
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${percentage}%"></div>
                </div>
                <small>${lessonProgress}/${totalExercises} exercises completed (${percentage}%)</small>
            </div>
        `;
    }
    
    card.innerHTML = `
        <h3>${lesson.title}</h3>
        <h4>${lesson.subtitle}</h4>
        <p>${lesson.description}</p>
        ${progressHTML}
        ${lesson.status === 'active' 
            ? `<a href="lesson.html?lesson=${lesson.id}" class="lesson-link">
                ${lessonProgress > 0 ? 'Continue' : 'Start'} ${lesson.title}
               </a>`
            : `<span class="lesson-link disabled">Coming Soon</span>`
        }
    `;
    
    return card;
}