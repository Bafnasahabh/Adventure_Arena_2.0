import { db } from './firebase-config.js';
import { getAuth } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js";
import { collection, addDoc } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js";

const auth = getAuth();

let interviewConfig = {};
let questions = [];
let currentQuestionIndex = 0;
let answers = [];
let startTime = null;

const questionBank = {
    'software-engineer': {
        behavioral: [
            "Tell me about a time when you had to debug a complex issue in production.",
            "Describe a situation where you had to work with a difficult team member.",
            "How do you handle tight deadlines and multiple priorities?",
            "Tell me about a project you're most proud of and why.",
            "Describe a time when you had to learn a new technology quickly."
        ],
        technical: [
            "Explain the difference between synchronous and asynchronous programming.",
            "What are the key principles of object-oriented programming?",
            "How would you optimize a slow database query?",
            "Explain the concept of RESTful APIs and their best practices.",
            "What is the difference between stack and heap memory?"
        ]
    },
    'data-scientist': {
        behavioral: [
            "Tell me about a time when your analysis led to a significant business decision.",
            "How do you explain complex technical concepts to non-technical stakeholders?",
            "Describe a situation where your initial hypothesis was wrong.",
            "Tell me about a challenging data problem you solved.",
            "How do you stay updated with the latest developments in data science?"
        ],
        technical: [
            "Explain the difference between supervised and unsupervised learning.",
            "What is overfitting and how do you prevent it?",
            "Describe the process of feature engineering.",
            "What evaluation metrics would you use for a classification problem?",
            "Explain the bias-variance tradeoff."
        ]
    },
    'product-manager': {
        behavioral: [
            "Tell me about a time when you had to prioritize features with limited resources.",
            "Describe how you handled conflicting stakeholder requirements.",
            "How do you make decisions when you don't have all the data?",
            "Tell me about a product launch that didn't go as planned.",
            "Describe your approach to gathering user feedback."
        ],
        technical: [
            "How do you prioritize features in a product roadmap?",
            "What metrics would you track for a mobile app?",
            "Explain your process for conducting user research.",
            "How do you define success for a new product feature?",
            "What frameworks do you use for product strategy?"
        ]
    },
    'ux-designer': {
        behavioral: [
            "Tell me about a time when user research changed your design direction.",
            "Describe a situation where you had to defend your design decisions.",
            "How do you handle feedback that you disagree with?",
            "Tell me about a design project that failed and what you learned.",
            "Describe your collaboration process with developers."
        ],
        technical: [
            "Walk me through your design process from research to final design.",
            "How do you ensure accessibility in your designs?",
            "What tools do you use for prototyping and why?",
            "How do you measure the success of your designs?",
            "Explain the difference between UX and UI design."
        ]
    },
    'marketing-manager': {
        behavioral: [
            "Tell me about a successful marketing campaign you led.",
            "Describe how you handled a campaign that underperformed.",
            "How do you manage multiple campaigns simultaneously?",
            "Tell me about a time when you had to pivot your marketing strategy.",
            "Describe your experience with cross-functional collaboration."
        ],
        technical: [
            "How do you measure ROI for marketing campaigns?",
            "What digital marketing channels do you prioritize and why?",
            "Explain your approach to customer segmentation.",
            "How do you optimize conversion rates?",
            "What tools do you use for marketing analytics?"
        ]
    }
};

window.startInterview = function() {
    const jobRole = document.getElementById('jobRole').value;
    const experienceLevel = document.getElementById('experienceLevel').value;
    const interviewType = document.getElementById('interviewType').value;
    const questionCount = parseInt(document.getElementById('questionCount').value);

    if (!jobRole || !experienceLevel || !interviewType) {
        alert('Please fill in all required fields');
        return;
    }

    interviewConfig = {
        jobRole,
        experienceLevel,
        interviewType,
        questionCount
    };

    questions = generateQuestions(jobRole, interviewType, questionCount);
    currentQuestionIndex = 0;
    answers = [];
    startTime = new Date();

    document.getElementById('setupSection').style.display = 'none';
    document.getElementById('interviewSection').style.display = 'block';

    displayQuestion();
};

function generateQuestions(role, type, count) {
    const roleQuestions = questionBank[role] || questionBank['software-engineer'];
    let selectedQuestions = [];

    if (type === 'behavioral') {
        selectedQuestions = [...roleQuestions.behavioral];
    } else if (type === 'technical') {
        selectedQuestions = [...roleQuestions.technical];
    } else {
        selectedQuestions = [
            ...roleQuestions.behavioral.slice(0, Math.ceil(count / 2)),
            ...roleQuestions.technical.slice(0, Math.floor(count / 2))
        ];
    }

    selectedQuestions = selectedQuestions.slice(0, count);
    
    return selectedQuestions.map((q, i) => ({
        id: i + 1,
        text: q,
        type: roleQuestions.behavioral.includes(q) ? 'Behavioral' : 'Technical'
    }));
}

function displayQuestion() {
    const question = questions[currentQuestionIndex];
    
    document.getElementById('roleDisplay').textContent = interviewConfig.jobRole.replace('-', ' ').toUpperCase();
    document.getElementById('progressDisplay').textContent = `${currentQuestionIndex + 1}/${questions.length} Questions`;
    document.getElementById('currentQuestionNum').textContent = currentQuestionIndex + 1;
    document.getElementById('totalQuestions').textContent = questions.length;
    document.getElementById('questionText').textContent = question.text;
    document.getElementById('questionType').textContent = question.type;
    document.getElementById('answerInput').value = '';
    document.getElementById('feedbackSection').style.display = 'none';
}

window.submitAnswer = function() {
    const answer = document.getElementById('answerInput').value.trim();
    
    if (!answer) {
        alert('Please provide an answer before submitting');
        return;
    }

    const question = questions[currentQuestionIndex];
    const feedback = generateFeedback(question, answer);
    
    answers.push({
        questionId: question.id,
        question: question.text,
        type: question.type,
        answer: answer,
        feedback: feedback.text,
        score: feedback.score
    });

    displayFeedback(feedback);
};

window.skipQuestion = function() {
    const question = questions[currentQuestionIndex];
    
    answers.push({
        questionId: question.id,
        question: question.text,
        type: question.type,
        answer: '',
        feedback: 'Question skipped',
        score: 0
    });

    if (currentQuestionIndex < questions.length - 1) {
        currentQuestionIndex++;
        displayQuestion();
    } else {
        showResults();
    }
};

function generateFeedback(question, answer) {
    const wordCount = answer.split(/\s+/).length;
    let score = 5;
    let feedbackText = '';

    if (wordCount < 30) {
        score = 4;
        feedbackText = 'Your answer is quite brief. Try to provide more detail and specific examples to strengthen your response.';
    } else if (wordCount < 50) {
        score = 6;
        feedbackText = 'Good start! Your answer covers the basics. Consider adding more specific examples or quantifiable results to make it stronger.';
    } else if (wordCount < 100) {
        score = 7;
        feedbackText = 'Well-structured answer with good detail. You provided relevant information and examples.';
    } else if (wordCount < 150) {
        score = 8;
        feedbackText = 'Excellent answer! You provided comprehensive details with specific examples. Your response demonstrates strong understanding.';
    } else {
        score = 7;
        feedbackText = 'Very detailed answer, though it might be a bit lengthy. In real interviews, try to be more concise while maintaining key points.';
    }

    const hasExample = /for example|for instance|specifically|in particular/i.test(answer);
    const hasMetrics = /\d+%|\$\d+|increased|decreased|improved|reduced/i.test(answer);
    const hasSTAR = /situation|task|action|result/i.test(answer);

    if (question.type === 'Behavioral') {
        if (hasExample) score += 0.5;
        if (hasMetrics) score += 0.5;
        if (hasSTAR) score += 1;
        
        feedbackText += '\n\nBehavioral Tips:\n';
        if (!hasSTAR) {
            feedbackText += '• Consider using the STAR method (Situation, Task, Action, Result) to structure your answer.\n';
        }
        if (!hasMetrics) {
            feedbackText += '• Include quantifiable results or metrics to demonstrate impact.\n';
        }
        if (!hasExample) {
            feedbackText += '• Provide specific examples from your experience.\n';
        }
    } else {
        const hasClearExplanation = wordCount >= 50;
        const hasStructure = answer.includes('\n') || answer.split('.').length > 3;
        
        if (hasClearExplanation) score += 0.5;
        if (hasStructure) score += 0.5;
        
        feedbackText += '\n\nTechnical Tips:\n';
        if (!hasClearExplanation) {
            feedbackText += '• Provide clearer explanations of technical concepts.\n';
        }
        if (!hasStructure) {
            feedbackText += '• Structure your answer with clear points or steps.\n';
        }
        feedbackText += '• Consider mentioning real-world applications or trade-offs.\n';
    }

    score = Math.min(10, Math.max(1, score));

    return {
        score: Math.round(score * 10) / 10,
        text: feedbackText
    };
}

function displayFeedback(feedback) {
    document.getElementById('feedbackContent').innerHTML = feedback.text.replace(/\n/g, '<br>');
    document.getElementById('scoreFill').style.width = `${(feedback.score / 10) * 100}%`;
    document.getElementById('scoreValue').textContent = `${feedback.score}/10`;
    document.getElementById('feedbackSection').style.display = 'block';
}

window.nextQuestion = function() {
    if (currentQuestionIndex < questions.length - 1) {
        currentQuestionIndex++;
        displayQuestion();
    } else {
        showResults();
    }
};

window.endInterview = function() {
    if (confirm('Are you sure you want to end the interview? Your progress will be saved.')) {
        showResults();
    }
};

async function showResults() {
    const endTime = new Date();
    const totalMinutes = Math.round((endTime - startTime) / 60000);
    
    const answeredQuestions = answers.filter(a => a.answer !== '');
    const totalScore = answeredQuestions.reduce((sum, a) => sum + a.score, 0);
    const avgScore = answeredQuestions.length > 0 ? (totalScore / answeredQuestions.length).toFixed(1) : 0;

    document.getElementById('avgScore').textContent = avgScore;
    document.getElementById('answeredCount').textContent = `${answeredQuestions.length}/${questions.length}`;
    document.getElementById('totalTime').textContent = `${totalMinutes}m`;

    const reviewContainer = document.getElementById('questionReview');
    reviewContainer.innerHTML = '';
    
    answers.forEach((answer, index) => {
        const reviewItem = document.createElement('div');
        reviewItem.className = 'review-item';
        reviewItem.innerHTML = `
            <div class="review-header">
                <div class="review-question">Q${index + 1}: ${answer.question}</div>
                <div class="review-score">${answer.score}/10</div>
            </div>
            <div class="review-answer"><strong>Your Answer:</strong> ${answer.answer || 'Skipped'}</div>
            <div class="review-feedback"><strong>Feedback:</strong> ${answer.feedback}</div>
        `;
        reviewContainer.appendChild(reviewItem);
    });

    const user = auth.currentUser;
    if (user) {
        await saveInterviewToFirebase(user.uid, {
            config: interviewConfig,
            answers,
            avgScore,
            totalTime: totalMinutes,
            completedAt: endTime.toISOString()
        });
    }

    document.getElementById('interviewSection').style.display = 'none';
    document.getElementById('resultsSection').style.display = 'block';
}

async function saveInterviewToFirebase(userId, interviewData) {
    try {
        await addDoc(collection(db, 'interviews'), {
            userId,
            ...interviewData,
            createdAt: new Date().toISOString()
        });
    } catch (error) {
        console.error('Error saving interview:', error);
    }
}

window.resetInterview = function() {
    interviewConfig = {};
    questions = [];
    currentQuestionIndex = 0;
    answers = [];
    startTime = null;

    document.getElementById('resultsSection').style.display = 'none';
    document.getElementById('setupSection').style.display = 'block';
    
    document.getElementById('jobRole').value = '';
    document.getElementById('experienceLevel').value = '';
    document.getElementById('interviewType').value = '';
    document.getElementById('questionCount').value = '10';
};
