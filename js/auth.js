// Authentication and User Management System
class AuthManager {
    constructor() {
        this.currentUser = null;
        this.users = JSON.parse(localStorage.getItem('english_users') || '{}');
        this.userProgress = JSON.parse(localStorage.getItem('english_progress') || '{}');
        this.init();
    }
    
    init() {
        // Check if user is already logged in
        const loggedInUser = localStorage.getItem('english_current_user');
        if (loggedInUser) {
            this.currentUser = JSON.parse(loggedInUser);
        }
        
        // If on login page, set up form handlers
        if (window.location.pathname.includes('login.html')) {
            this.setupLoginPage();
        } else {
            // Check authentication for other pages
            this.checkAuthentication();
        }
    }
    
    setupLoginPage() {
        const loginForm = document.getElementById('login-form');
        const registerForm = document.getElementById('register-form');
        const showRegister = document.getElementById('show-register');
        const showLogin = document.getElementById('show-login');
        
        // Form switching
        showRegister.addEventListener('click', (e) => {
            e.preventDefault();
            loginForm.style.display = 'none';
            registerForm.style.display = 'block';
            this.clearMessages();
        });
        
        showLogin.addEventListener('click', (e) => {
            e.preventDefault();
            registerForm.style.display = 'none';
            loginForm.style.display = 'block';
            this.clearMessages();
        });
        
        // Form submissions
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleLogin();
        });
        
        registerForm.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleRegister();
        });
    }
    
    handleLogin() {
        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value;
        
        if (!username || !password) {
            this.showError('Please fill in all fields');
            return;
        }
        
        // Check if user exists and password matches
        if (!this.users[username]) {
            this.showError('Username not found');
            return;
        }
        
        if (this.users[username].password !== this.hashPassword(password)) {
            this.showError('Incorrect password');
            return;
        }
        
        // Login successful
        this.currentUser = {
            username: username,
            email: this.users[username].email,
            joinDate: this.users[username].joinDate
        };
        
        localStorage.setItem('english_current_user', JSON.stringify(this.currentUser));
        this.showSuccess('Login successful! Redirecting...');
        
        // Redirect to main page after 1 second
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1000);
    }
    
    handleRegister() {
        const username = document.getElementById('reg-username').value.trim();
        const email = document.getElementById('reg-email').value.trim();
        const password = document.getElementById('reg-password').value;
        const confirmPassword = document.getElementById('reg-confirm').value;
        
        // Validation
        if (!username || !email || !password || !confirmPassword) {
            this.showError('Please fill in all fields');
            return;
        }
        
        if (username.length < 3) {
            this.showError('Username must be at least 3 characters');
            return;
        }
        
        if (password.length < 6) {
            this.showError('Password must be at least 6 characters');
            return;
        }
        
        if (password !== confirmPassword) {
            this.showError('Passwords do not match');
            return;
        }
        
        if (this.users[username]) {
            this.showError('Username already exists');
            return;
        }
        
        // Check if email already exists
        for (let user in this.users) {
            if (this.users[user].email === email) {
                this.showError('Email already registered');
                return;
            }
        }
        
        // Register user
        this.users[username] = {
            email: email,
            password: this.hashPassword(password),
            joinDate: new Date().toISOString()
        };
        
        // Initialize user progress
        this.userProgress[username] = {
            lessonsCompleted: [],
            exercisesCompleted: {},
            scores: {},
            lastActivity: new Date().toISOString()
        };
        
        // Save to localStorage
        localStorage.setItem('english_users', JSON.stringify(this.users));
        localStorage.setItem('english_progress', JSON.stringify(this.userProgress));
        
        this.showSuccess('Account created successfully! You can now login.');
        
        // Switch to login form
        setTimeout(() => {
            document.getElementById('register-form').style.display = 'none';
            document.getElementById('login-form').style.display = 'block';
            document.getElementById('username').value = username;
            this.clearMessages();
        }, 2000);
    }
    
    checkAuthentication() {
        if (!this.currentUser) {
            // Redirect to login if not authenticated
            window.location.href = 'login.html';
            return false;
        }
        return true;
    }
    
    logout() {
        this.currentUser = null;
        localStorage.removeItem('english_current_user');
        window.location.href = 'login.html';
    }
    
    updateUserProgress(lessonId, exerciseId, score = null) {
        if (!this.currentUser) return;
        
        const username = this.currentUser.username;
        if (!this.userProgress[username]) {
            this.userProgress[username] = {
                lessonsCompleted: [],
                exercisesCompleted: {},
                scores: {},
                lastActivity: new Date().toISOString()
            };
        }
        
        const userProgress = this.userProgress[username];
        
        // Update exercise completion
        if (!userProgress.exercisesCompleted[lessonId]) {
            userProgress.exercisesCompleted[lessonId] = [];
        }
        
        if (!userProgress.exercisesCompleted[lessonId].includes(exerciseId)) {
            userProgress.exercisesCompleted[lessonId].push(exerciseId);
        }
        
        // Update score if provided
        if (score !== null) {
            if (!userProgress.scores[lessonId]) {
                userProgress.scores[lessonId] = {};
            }
            userProgress.scores[lessonId][exerciseId] = score;
        }
        
        // Update last activity
        userProgress.lastActivity = new Date().toISOString();
        
        // Save to localStorage
        localStorage.setItem('english_progress', JSON.stringify(this.userProgress));
    }
    
    getUserProgress() {
        if (!this.currentUser) return null;
        return this.userProgress[this.currentUser.username] || null;
    }
    
    hashPassword(password) {
        // Simple hash function (in production, use proper hashing)
        let hash = 0;
        for (let i = 0; i < password.length; i++) {
            const char = password.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash; // Convert to 32-bit integer
        }
        return hash.toString();
    }
    
    showError(message) {
        const errorDiv = document.getElementById('error-message');
        const successDiv = document.getElementById('success-message');
        if (errorDiv) {
            errorDiv.textContent = message;
            errorDiv.style.display = 'block';
        }
        if (successDiv) {
            successDiv.style.display = 'none';
        }
    }
    
    showSuccess(message) {
        const errorDiv = document.getElementById('error-message');
        const successDiv = document.getElementById('success-message');
        if (successDiv) {
            successDiv.textContent = message;
            successDiv.style.display = 'block';
        }
        if (errorDiv) {
            errorDiv.style.display = 'none';
        }
    }
    
    clearMessages() {
        const errorDiv = document.getElementById('error-message');
        const successDiv = document.getElementById('success-message');
        if (errorDiv) errorDiv.style.display = 'none';
        if (successDiv) successDiv.style.display = 'none';
    }
}

// Initialize auth manager
const authManager = new AuthManager();

// Make it globally available
window.authManager = authManager;