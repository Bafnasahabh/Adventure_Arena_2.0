import { db } from './firebase-config.js';
import { getAuth } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js";
import { collection, addDoc } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js";

const auth = getAuth();
let uploadedFile = null;
let analysisResults = null;

document.getElementById('fileInput').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
        uploadedFile = file;
        document.getElementById('fileName').textContent = `Selected: ${file.name}`;
        document.getElementById('analyzeBtn').style.display = 'block';
    }
});

window.analyzeResume = async function() {
    if (!uploadedFile) {
        alert('Please select a file first');
        return;
    }

    document.getElementById('loadingOverlay').style.display = 'flex';

    try {
        const text = await extractTextFromFile(uploadedFile);
        
        const analysis = await performAIAnalysis(text);
        
        analysisResults = analysis;
        displayAnalysis(analysis);
        
        const user = auth.currentUser;
        if (user) {
            await saveAnalysisToFirebase(user.uid, analysis);
        }
        
        document.getElementById('uploadSection').style.display = 'none';
        document.getElementById('analysisSection').style.display = 'block';
    } catch (error) {
        console.error('Error analyzing resume:', error);
        alert('Failed to analyze resume. Please try again.');
    } finally {
        document.getElementById('loadingOverlay').style.display = 'none';
    }
};

async function extractTextFromFile(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        
        reader.onload = (e) => {
            const text = e.target.result;
            resolve(text);
        };
        
        reader.onerror = (e) => {
            reject(new Error('Failed to read file'));
        };
        
        if (file.type === 'text/plain') {
            reader.readAsText(file);
        } else {
            reader.readAsText(file);
        }
    });
}

async function performAIAnalysis(text) {
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    const wordCount = text.split(/\s+/).length;
    const hasEmail = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/.test(text);
    const hasPhone = /\b\d{3}[-.]?\d{3}[-.]?\d{4}\b/.test(text);
    const hasExperience = /experience|work history|employment/i.test(text);
    const hasEducation = /education|degree|university|college/i.test(text);
    const hasSkills = /skills|technologies|proficient/i.test(text);
    
    const actionVerbs = ['led', 'managed', 'developed', 'created', 'implemented', 'designed', 'improved', 'increased', 'reduced', 'achieved'];
    const actionVerbCount = actionVerbs.filter(verb => new RegExp(verb, 'i').test(text)).length;
    
    const hasQuantifiableResults = /\d+%|\$\d+|increased by|reduced by|improved by/i.test(text);
    
    let contentScore = 50;
    if (hasExperience) contentScore += 10;
    if (hasEducation) contentScore += 10;
    if (hasSkills) contentScore += 10;
    if (actionVerbCount >= 3) contentScore += 10;
    if (hasQuantifiableResults) contentScore += 10;
    
    let formatScore = 50;
    if (hasEmail) formatScore += 15;
    if (hasPhone) formatScore += 15;
    if (wordCount >= 200 && wordCount <= 800) formatScore += 20;
    
    let atsScore = 50;
    if (hasEmail && hasPhone) atsScore += 15;
    if (hasSkills) atsScore += 15;
    if (!/[^\x00-\x7F]/.test(text)) atsScore += 10;
    if (actionVerbCount >= 3) atsScore += 10;
    
    const overallScore = Math.round((contentScore + formatScore + atsScore) / 3);
    
    const strengths = [];
    const improvements = [];
    
    if (hasEmail && hasPhone) {
        strengths.push('Contact information is clearly provided');
    } else {
        improvements.push('Add complete contact information (email and phone)');
    }
    
    if (hasExperience) {
        strengths.push('Work experience section is present');
    } else {
        improvements.push('Include a detailed work experience section');
    }
    
    if (hasEducation) {
        strengths.push('Education background is included');
    } else {
        improvements.push('Add your educational qualifications');
    }
    
    if (hasSkills) {
        strengths.push('Skills section is present');
    } else {
        improvements.push('Add a comprehensive skills section');
    }
    
    if (actionVerbCount >= 3) {
        strengths.push('Uses strong action verbs to describe achievements');
    } else {
        improvements.push('Use more action verbs (led, managed, developed, etc.)');
    }
    
    if (hasQuantifiableResults) {
        strengths.push('Includes quantifiable achievements and metrics');
    } else {
        improvements.push('Add quantifiable results (percentages, numbers, metrics)');
    }
    
    if (wordCount >= 200 && wordCount <= 800) {
        strengths.push('Resume length is appropriate');
    } else if (wordCount < 200) {
        improvements.push('Resume is too short - add more details');
    } else {
        improvements.push('Resume is too long - be more concise');
    }
    
    return {
        scores: {
            overall: overallScore,
            content: contentScore,
            format: formatScore,
            ats: atsScore
        },
        strengths,
        improvements,
        details: {
            wordCount,
            hasEmail,
            hasPhone,
            hasExperience,
            hasEducation,
            hasSkills,
            actionVerbCount,
            hasQuantifiableResults
        }
    };
}

function displayAnalysis(analysis) {
    document.getElementById('overallScore').textContent = analysis.scores.overall;
    document.getElementById('contentScore').textContent = analysis.scores.content;
    document.getElementById('formatScore').textContent = analysis.scores.format;
    document.getElementById('atsScore').textContent = analysis.scores.ats;
    
    const strengthsList = document.getElementById('strengthsList');
    strengthsList.innerHTML = '';
    analysis.strengths.forEach(strength => {
        const li = document.createElement('li');
        li.textContent = strength;
        strengthsList.appendChild(li);
    });
    
    const improvementsList = document.getElementById('improvementsList');
    improvementsList.innerHTML = '';
    analysis.improvements.forEach(improvement => {
        const li = document.createElement('li');
        li.textContent = improvement;
        improvementsList.appendChild(li);
    });
    
    document.getElementById('contentAnalysis').innerHTML = `
        <p><strong>Word Count:</strong> ${analysis.details.wordCount} words</p>
        <p><strong>Action Verbs Used:</strong> ${analysis.details.actionVerbCount}</p>
        <p><strong>Quantifiable Results:</strong> ${analysis.details.hasQuantifiableResults ? 'Yes' : 'No'}</p>
        <h4>Recommendations:</h4>
        <ul>
            <li>Use strong action verbs to start bullet points (Led, Managed, Developed, Created)</li>
            <li>Include specific metrics and achievements (increased sales by 25%, managed team of 10)</li>
            <li>Focus on results and impact rather than just responsibilities</li>
            <li>Keep descriptions concise and relevant to the target role</li>
        </ul>
    `;
    
    document.getElementById('keywordsAnalysis').innerHTML = `
        <p>Keywords are crucial for passing Applicant Tracking Systems (ATS). Your resume should include:</p>
        <h4>Essential Keywords:</h4>
        <ul>
            <li>Job-specific technical skills and tools</li>
            <li>Industry-standard certifications</li>
            <li>Relevant soft skills (leadership, communication, problem-solving)</li>
            <li>Action verbs that demonstrate impact</li>
        </ul>
        <h4>Tips:</h4>
        <ul>
            <li>Mirror keywords from the job description</li>
            <li>Use both acronyms and full terms (e.g., "AI" and "Artificial Intelligence")</li>
            <li>Include keywords naturally in context</li>
            <li>Avoid keyword stuffing</li>
        </ul>
    `;
    
    document.getElementById('formattingAnalysis').innerHTML = `
        <p><strong>Contact Information:</strong> ${analysis.details.hasEmail && analysis.details.hasPhone ? '✓ Complete' : '✗ Incomplete'}</p>
        <p><strong>Standard Sections:</strong> ${analysis.details.hasExperience && analysis.details.hasEducation && analysis.details.hasSkills ? '✓ Present' : '✗ Missing some sections'}</p>
        <h4>Formatting Best Practices:</h4>
        <ul>
            <li>Use clear section headings (Experience, Education, Skills)</li>
            <li>Maintain consistent formatting throughout</li>
            <li>Use bullet points for easy scanning</li>
            <li>Choose a professional, readable font</li>
            <li>Keep margins between 0.5" and 1"</li>
            <li>Use bold and italics sparingly for emphasis</li>
        </ul>
    `;
    
    document.getElementById('atsAnalysis').innerHTML = `
        <p>Applicant Tracking Systems (ATS) scan and parse resumes before human review. Your ATS score: <strong>${analysis.scores.ats}/100</strong></p>
        <h4>ATS Optimization Tips:</h4>
        <ul>
            <li>Use standard section headings (avoid creative titles)</li>
            <li>Avoid tables, text boxes, and complex formatting</li>
            <li>Use standard fonts (Arial, Calibri, Times New Roman)</li>
            <li>Save as .docx or PDF (check job posting requirements)</li>
            <li>Include relevant keywords from the job description</li>
            <li>Avoid headers and footers for important information</li>
            <li>Use standard bullet points (•, -, or ◦)</li>
            <li>Spell out acronyms at least once</li>
        </ul>
        <h4>Common ATS Mistakes to Avoid:</h4>
        <ul>
            <li>Using images or graphics for text</li>
            <li>Unusual fonts or special characters</li>
            <li>Multiple columns (use single column layout)</li>
            <li>Embedding important info in headers/footers</li>
        </ul>
    `;
}

async function saveAnalysisToFirebase(userId, analysis) {
    try {
        await addDoc(collection(db, 'resume_reviews'), {
            userId,
            fileName: uploadedFile.name,
            analysis,
            createdAt: new Date().toISOString()
        });
    } catch (error) {
        console.error('Error saving analysis:', error);
    }
}

window.showTab = function(tabName) {
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });
    
    event.target.classList.add('active');
    document.getElementById(`${tabName}Tab`).classList.add('active');
};

window.resetReviewer = function() {
    uploadedFile = null;
    analysisResults = null;
    document.getElementById('fileName').textContent = '';
    document.getElementById('analyzeBtn').style.display = 'none';
    document.getElementById('fileInput').value = '';
    document.getElementById('uploadSection').style.display = 'grid';
    document.getElementById('analysisSection').style.display = 'none';
};

window.downloadReport = function() {
    if (!analysisResults) return;
    
    const report = `
RESUME ANALYSIS REPORT
Generated: ${new Date().toLocaleDateString()}
File: ${uploadedFile.name}

SCORES
======
Overall Score: ${analysisResults.scores.overall}/100
Content Quality: ${analysisResults.scores.content}/100
Formatting: ${analysisResults.scores.format}/100
ATS Compatibility: ${analysisResults.scores.ats}/100

STRENGTHS
=========
${analysisResults.strengths.map((s, i) => `${i + 1}. ${s}`).join('\n')}

AREAS FOR IMPROVEMENT
=====================
${analysisResults.improvements.map((i, idx) => `${idx + 1}. ${i}`).join('\n')}

RECOMMENDATIONS
===============
- Use strong action verbs to start bullet points
- Include specific metrics and achievements
- Ensure all standard sections are present
- Optimize for ATS compatibility
- Keep formatting clean and professional
- Mirror keywords from target job descriptions

For more detailed analysis, visit: AI Career Assistant
    `.trim();
    
    const blob = new Blob([report], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `resume_analysis_${new Date().getTime()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
};
