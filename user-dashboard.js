import { db } from './firebase-config.js';
import { getAuth, onAuthStateChanged, signOut as firebaseSignOut } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js";
import { collection, query, where, getDocs, orderBy, limit } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js";

const auth = getAuth();

onAuthStateChanged(auth, async (user) => {
    if (user) {
        document.getElementById('authPrompt').style.display = 'none';
        document.getElementById('dashboardContent').style.display = 'block';
        
        document.getElementById('userName').textContent = user.displayName || 'Welcome Back!';
        document.getElementById('userEmail').textContent = user.email;
        
        await loadDashboardData(user.uid);
    } else {
        document.getElementById('authPrompt').style.display = 'flex';
        document.getElementById('dashboardContent').style.display = 'none';
    }
});

async function loadDashboardData(userId) {
    try {
        const [resumes, reviews, interviews] = await Promise.all([
            loadResumes(userId),
            loadReviews(userId),
            loadInterviews(userId)
        ]);

        document.getElementById('resumeCount').textContent = resumes.length;
        document.getElementById('reviewCount').textContent = reviews.length;
        document.getElementById('interviewCount').textContent = interviews.length;

        const avgScore = interviews.length > 0
            ? (interviews.reduce((sum, i) => sum + parseFloat(i.avgScore || 0), 0) / interviews.length).toFixed(1)
            : '0';
        document.getElementById('avgInterviewScore').textContent = avgScore;

        displayResumes(resumes);
        displayReviews(reviews);
        displayInterviews(interviews);
    } catch (error) {
        console.error('Error loading dashboard data:', error);
    }
}

async function loadResumes(userId) {
    try {
        const q = query(
            collection(db, 'resumes'),
            where('userId', '==', userId),
            orderBy('createdAt', 'desc'),
            limit(5)
        );
        const snapshot = await getDocs(q);
        return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
        console.error('Error loading resumes:', error);
        return [];
    }
}

async function loadReviews(userId) {
    try {
        const q = query(
            collection(db, 'resume_reviews'),
            where('userId', '==', userId),
            orderBy('createdAt', 'desc'),
            limit(5)
        );
        const snapshot = await getDocs(q);
        return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
        console.error('Error loading reviews:', error);
        return [];
    }
}

async function loadInterviews(userId) {
    try {
        const q = query(
            collection(db, 'interviews'),
            where('userId', '==', userId),
            orderBy('createdAt', 'desc'),
            limit(10)
        );
        const snapshot = await getDocs(q);
        return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
        console.error('Error loading interviews:', error);
        return [];
    }
}

function displayResumes(resumes) {
    const container = document.getElementById('resumesList');
    
    if (resumes.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">📄</div>
                <p>No resumes yet</p>
                <button class="btn-secondary" onclick="window.location.href='resume-builder.html'">Create Your First Resume</button>
            </div>
        `;
        return;
    }

    container.innerHTML = resumes.map(resume => {
        const date = new Date(resume.createdAt).toLocaleDateString();
        const name = resume.data?.personal?.fullName || 'Untitled Resume';
        
        return `
            <div class="item-card">
                <div class="item-header">
                    <div>
                        <div class="item-title">${name}</div>
                        <div class="item-date">Created: ${date}</div>
                    </div>
                </div>
                <div class="item-meta">
                    <span class="item-badge">Resume</span>
                </div>
            </div>
        `;
    }).join('');
}

function displayReviews(reviews) {
    const container = document.getElementById('reviewsList');
    
    if (reviews.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">🔍</div>
                <p>No reviews yet</p>
                <button class="btn-secondary" onclick="window.location.href='resume-reviewer.html'">Review Your Resume</button>
            </div>
        `;
        return;
    }

    container.innerHTML = reviews.map(review => {
        const date = new Date(review.createdAt).toLocaleDateString();
        const score = review.analysis?.scores?.overall || 0;
        
        return `
            <div class="item-card">
                <div class="item-header">
                    <div>
                        <div class="item-title">${review.fileName}</div>
                        <div class="item-date">Reviewed: ${date}</div>
                    </div>
                    <div class="item-score">${score}/100</div>
                </div>
                <div class="item-meta">
                    <span class="item-badge">Content: ${review.analysis?.scores?.content || 0}</span>
                    <span class="item-badge">Format: ${review.analysis?.scores?.format || 0}</span>
                    <span class="item-badge">ATS: ${review.analysis?.scores?.ats || 0}</span>
                </div>
            </div>
        `;
    }).join('');
}

function displayInterviews(interviews) {
    const container = document.getElementById('interviewsList');
    
    if (interviews.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">🎤</div>
                <p>No interviews yet</p>
                <button class="btn-secondary" onclick="window.location.href='interview.html'">Start Your First Interview</button>
            </div>
        `;
        return;
    }

    container.innerHTML = interviews.map(interview => {
        const date = new Date(interview.createdAt).toLocaleDateString();
        const role = interview.config?.jobRole?.replace('-', ' ') || 'Unknown Role';
        const score = interview.avgScore || 0;
        const answered = interview.answers?.filter(a => a.answer).length || 0;
        const total = interview.answers?.length || 0;
        
        return `
            <div class="item-card">
                <div class="interview-item">
                    <div class="interview-details">
                        <div class="item-title">${role.toUpperCase()}</div>
                        <div class="item-date">${date}</div>
                        <div class="item-meta">
                            <span class="item-badge">${interview.config?.interviewType || 'Mixed'}</span>
                            <span class="item-badge">${interview.config?.experienceLevel || 'N/A'} Level</span>
                        </div>
                    </div>
                    <div class="interview-stats">
                        <div class="interview-stat">
                            <div class="interview-stat-value">${score}</div>
                            <div class="interview-stat-label">Avg Score</div>
                        </div>
                        <div class="interview-stat">
                            <div class="interview-stat-value">${answered}/${total}</div>
                            <div class="interview-stat-label">Answered</div>
                        </div>
                        <div class="interview-stat">
                            <div class="interview-stat-value">${interview.totalTime || 0}m</div>
                            <div class="interview-stat-label">Duration</div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

window.signOut = async function() {
    try {
        await firebaseSignOut(auth);
        window.location.href = 'app.html';
    } catch (error) {
        console.error('Error signing out:', error);
        alert('Failed to sign out. Please try again.');
    }
};
