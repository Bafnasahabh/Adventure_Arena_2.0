import { db } from './firebase-config.js';
import { getAuth } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js";
import { collection, addDoc, doc, setDoc, getDoc } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js";

const auth = getAuth();
let currentStep = 1;
let experienceCount = 0;
let educationCount = 0;

const resumeData = {
    personal: {},
    experience: [],
    education: [],
    skills: {}
};

window.nextStep = function() {
    if (validateCurrentStep()) {
        saveCurrentStepData();
        if (currentStep < 5) {
            currentStep++;
            updateStepDisplay();
            if (currentStep === 5) {
                generatePreview();
            }
        }
    }
};

window.prevStep = function() {
    if (currentStep > 1) {
        saveCurrentStepData();
        currentStep--;
        updateStepDisplay();
    }
};

function updateStepDisplay() {
    document.querySelectorAll('.form-section').forEach(section => {
        section.classList.remove('active');
    });
    document.getElementById(`step${currentStep}`).classList.add('active');

    document.querySelectorAll('.step').forEach(step => {
        step.classList.remove('active');
        const stepNum = parseInt(step.dataset.step);
        if (stepNum === currentStep) {
            step.classList.add('active');
        }
        if (stepNum < currentStep) {
            step.classList.add('completed');
        } else {
            step.classList.remove('completed');
        }
    });

    document.querySelectorAll('.step').forEach(step => {
        step.onclick = () => {
            const targetStep = parseInt(step.dataset.step);
            if (targetStep <= currentStep || step.classList.contains('completed')) {
                saveCurrentStepData();
                currentStep = targetStep;
                updateStepDisplay();
                if (currentStep === 5) {
                    generatePreview();
                }
            }
        };
    });
}

function validateCurrentStep() {
    if (currentStep === 1) {
        const fullName = document.getElementById('fullName').value.trim();
        const email = document.getElementById('email').value.trim();
        const phone = document.getElementById('phone').value.trim();

        if (!fullName || !email || !phone) {
            alert('Please fill in all required fields (Name, Email, Phone)');
            return false;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            alert('Please enter a valid email address');
            return false;
        }
    }
    return true;
}

function saveCurrentStepData() {
    if (currentStep === 1) {
        resumeData.personal = {
            fullName: document.getElementById('fullName').value,
            email: document.getElementById('email').value,
            phone: document.getElementById('phone').value,
            location: document.getElementById('location').value,
            linkedin: document.getElementById('linkedin').value,
            portfolio: document.getElementById('portfolio').value,
            github: document.getElementById('github').value,
            summary: document.getElementById('summary').value
        };
    } else if (currentStep === 2) {
        resumeData.experience = [];
        document.querySelectorAll('.experience-item').forEach(item => {
            const id = item.dataset.id;
            resumeData.experience.push({
                title: document.getElementById(`exp-title-${id}`).value,
                company: document.getElementById(`exp-company-${id}`).value,
                location: document.getElementById(`exp-location-${id}`).value,
                startDate: document.getElementById(`exp-start-${id}`).value,
                endDate: document.getElementById(`exp-end-${id}`).value,
                current: document.getElementById(`exp-current-${id}`).checked,
                description: document.getElementById(`exp-desc-${id}`).value
            });
        });
    } else if (currentStep === 3) {
        resumeData.education = [];
        document.querySelectorAll('.education-item').forEach(item => {
            const id = item.dataset.id;
            resumeData.education.push({
                degree: document.getElementById(`edu-degree-${id}`).value,
                institution: document.getElementById(`edu-institution-${id}`).value,
                location: document.getElementById(`edu-location-${id}`).value,
                graduationDate: document.getElementById(`edu-grad-${id}`).value,
                gpa: document.getElementById(`edu-gpa-${id}`).value,
                achievements: document.getElementById(`edu-achievements-${id}`).value
            });
        });
    } else if (currentStep === 4) {
        resumeData.skills = {
            technical: document.getElementById('technicalSkills').value,
            soft: document.getElementById('softSkills').value,
            certifications: document.getElementById('certifications').value,
            languages: document.getElementById('languages').value
        };
    }
}

window.addExperience = function() {
    experienceCount++;
    const id = experienceCount;
    const html = `
        <div class="experience-item" data-id="${id}">
            <div class="item-header">
                <span class="item-title">Experience #${id}</span>
                <button class="btn-remove" onclick="removeExperience(${id})">✕</button>
            </div>
            <div class="form-grid">
                <div class="form-group">
                    <label for="exp-title-${id}">Job Title *</label>
                    <input type="text" id="exp-title-${id}" placeholder="Software Engineer" required>
                </div>
                <div class="form-group">
                    <label for="exp-company-${id}">Company *</label>
                    <input type="text" id="exp-company-${id}" placeholder="Tech Corp" required>
                </div>
                <div class="form-group">
                    <label for="exp-location-${id}">Location</label>
                    <input type="text" id="exp-location-${id}" placeholder="San Francisco, CA">
                </div>
                <div class="form-group">
                    <label for="exp-start-${id}">Start Date</label>
                    <input type="month" id="exp-start-${id}">
                </div>
                <div class="form-group">
                    <label for="exp-end-${id}">End Date</label>
                    <input type="month" id="exp-end-${id}">
                </div>
                <div class="form-group">
                    <label style="display: flex; align-items: center; gap: 0.5rem; cursor: pointer;">
                        <input type="checkbox" id="exp-current-${id}" onchange="toggleEndDate(${id})">
                        Currently working here
                    </label>
                </div>
                <div class="form-group full-width">
                    <label for="exp-desc-${id}">Description & Achievements</label>
                    <textarea id="exp-desc-${id}" rows="4" placeholder="• Led development of...&#10;• Improved performance by...&#10;• Collaborated with..."></textarea>
                </div>
            </div>
        </div>
    `;
    document.getElementById('experienceList').insertAdjacentHTML('beforeend', html);
};

window.removeExperience = function(id) {
    const item = document.querySelector(`.experience-item[data-id="${id}"]`);
    if (item) {
        item.remove();
    }
};

window.toggleEndDate = function(id) {
    const checkbox = document.getElementById(`exp-current-${id}`);
    const endDate = document.getElementById(`exp-end-${id}`);
    endDate.disabled = checkbox.checked;
    if (checkbox.checked) {
        endDate.value = '';
    }
};

window.addEducation = function() {
    educationCount++;
    const id = educationCount;
    const html = `
        <div class="education-item" data-id="${id}">
            <div class="item-header">
                <span class="item-title">Education #${id}</span>
                <button class="btn-remove" onclick="removeEducation(${id})">✕</button>
            </div>
            <div class="form-grid">
                <div class="form-group">
                    <label for="edu-degree-${id}">Degree *</label>
                    <input type="text" id="edu-degree-${id}" placeholder="Bachelor of Science in Computer Science" required>
                </div>
                <div class="form-group">
                    <label for="edu-institution-${id}">Institution *</label>
                    <input type="text" id="edu-institution-${id}" placeholder="University Name" required>
                </div>
                <div class="form-group">
                    <label for="edu-location-${id}">Location</label>
                    <input type="text" id="edu-location-${id}" placeholder="Boston, MA">
                </div>
                <div class="form-group">
                    <label for="edu-grad-${id}">Graduation Date</label>
                    <input type="month" id="edu-grad-${id}">
                </div>
                <div class="form-group">
                    <label for="edu-gpa-${id}">GPA (Optional)</label>
                    <input type="text" id="edu-gpa-${id}" placeholder="3.8/4.0">
                </div>
                <div class="form-group full-width">
                    <label for="edu-achievements-${id}">Achievements & Activities</label>
                    <textarea id="edu-achievements-${id}" rows="3" placeholder="Dean's List, President of Computer Science Club..."></textarea>
                </div>
            </div>
        </div>
    `;
    document.getElementById('educationList').insertAdjacentHTML('beforeend', html);
};

window.removeEducation = function(id) {
    const item = document.querySelector(`.education-item[data-id="${id}"]`);
    if (item) {
        item.remove();
    }
};

function generatePreview() {
    saveCurrentStepData();
    const preview = document.getElementById('resumePreview');
    
    let html = `
        <h1>${resumeData.personal.fullName || 'Your Name'}</h1>
        <div class="contact-info">
            ${resumeData.personal.email ? `<span class="contact-item">📧 ${resumeData.personal.email}</span>` : ''}
            ${resumeData.personal.phone ? `<span class="contact-item">📱 ${resumeData.personal.phone}</span>` : ''}
            ${resumeData.personal.location ? `<span class="contact-item">📍 ${resumeData.personal.location}</span>` : ''}
            ${resumeData.personal.linkedin ? `<span class="contact-item">🔗 LinkedIn</span>` : ''}
            ${resumeData.personal.github ? `<span class="contact-item">💻 GitHub</span>` : ''}
            ${resumeData.personal.portfolio ? `<span class="contact-item">🌐 Portfolio</span>` : ''}
        </div>
    `;

    if (resumeData.personal.summary) {
        html += `
            <div class="section">
                <h2>Professional Summary</h2>
                <p>${resumeData.personal.summary}</p>
            </div>
        `;
    }

    if (resumeData.experience.length > 0) {
        html += `<div class="section"><h2>Work Experience</h2>`;
        resumeData.experience.forEach(exp => {
            const endDate = exp.current ? 'Present' : exp.endDate || '';
            html += `
                <div class="experience-entry">
                    <div class="entry-header">
                        <h3>${exp.title} - ${exp.company}</h3>
                        <span class="entry-date">${exp.startDate || ''} - ${endDate}</span>
                    </div>
                    ${exp.location ? `<div class="entry-location">${exp.location}</div>` : ''}
                    ${exp.description ? `<div>${exp.description.split('\n').map(line => line.trim()).filter(line => line).map(line => `<p>${line}</p>`).join('')}</div>` : ''}
                </div>
            `;
        });
        html += `</div>`;
    }

    if (resumeData.education.length > 0) {
        html += `<div class="section"><h2>Education</h2>`;
        resumeData.education.forEach(edu => {
            html += `
                <div class="education-entry">
                    <div class="entry-header">
                        <h3>${edu.degree}</h3>
                        <span class="entry-date">${edu.graduationDate || ''}</span>
                    </div>
                    <div><strong>${edu.institution}</strong>${edu.location ? ` - ${edu.location}` : ''}</div>
                    ${edu.gpa ? `<div>GPA: ${edu.gpa}</div>` : ''}
                    ${edu.achievements ? `<p>${edu.achievements}</p>` : ''}
                </div>
            `;
        });
        html += `</div>`;
    }

    const skillsArray = [];
    if (resumeData.skills.technical) {
        html += `<div class="section"><h2>Technical Skills</h2>`;
        html += `<div class="skills-grid">`;
        resumeData.skills.technical.split(',').forEach(skill => {
            if (skill.trim()) {
                html += `<div class="skill-tag">${skill.trim()}</div>`;
            }
        });
        html += `</div></div>`;
    }

    if (resumeData.skills.soft) {
        html += `<div class="section"><h2>Soft Skills</h2>`;
        html += `<div class="skills-grid">`;
        resumeData.skills.soft.split(',').forEach(skill => {
            if (skill.trim()) {
                html += `<div class="skill-tag">${skill.trim()}</div>`;
            }
        });
        html += `</div></div>`;
    }

    if (resumeData.skills.certifications) {
        html += `<div class="section"><h2>Certifications</h2><ul>`;
        resumeData.skills.certifications.split(',').forEach(cert => {
            if (cert.trim()) {
                html += `<li>${cert.trim()}</li>`;
            }
        });
        html += `</ul></div>`;
    }

    if (resumeData.skills.languages) {
        html += `<div class="section"><h2>Languages</h2><p>${resumeData.skills.languages}</p></div>`;
    }

    preview.innerHTML = html;
}

window.saveResume = async function() {
    saveCurrentStepData();
    
    const user = auth.currentUser;
    if (!user) {
        alert('Please login to save your resume');
        window.location.href = 'auth.html';
        return;
    }

    try {
        const resumeDoc = {
            userId: user.uid,
            data: resumeData,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        await addDoc(collection(db, 'resumes'), resumeDoc);
        alert('Resume saved successfully!');
    } catch (error) {
        console.error('Error saving resume:', error);
        alert('Failed to save resume. Please try again.');
    }
};

window.downloadPDF = async function() {
    saveCurrentStepData();
    generatePreview();

    const { jsPDF } = window.jspdf;
    const preview = document.getElementById('resumePreview');
    
    try {
        const canvas = await html2canvas(preview, {
            scale: 2,
            useCORS: true,
            backgroundColor: '#ffffff'
        });
        
        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF('p', 'mm', 'a4');
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = pdf.internal.pageSize.getHeight();
        const imgWidth = canvas.width;
        const imgHeight = canvas.height;
        const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
        const imgX = (pdfWidth - imgWidth * ratio) / 2;
        const imgY = 0;

        pdf.addImage(imgData, 'PNG', imgX, imgY, imgWidth * ratio, imgHeight * ratio);
        pdf.save(`${resumeData.personal.fullName || 'resume'}_resume.pdf`);
    } catch (error) {
        console.error('Error generating PDF:', error);
        alert('Failed to generate PDF. Please try again.');
    }
};

document.addEventListener('DOMContentLoaded', () => {
    updateStepDisplay();
    addExperience();
    addEducation();
});
